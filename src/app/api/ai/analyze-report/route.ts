import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";
import { normalizeReportAnalysis } from "@/lib/ai/report-analysis";

export const runtime = "nodejs";

const model = "gemini-2.5-flash";
const fallbackModel = "gemini-2.0-flash";

function buildPrompt(fields: Record<string, string>) {
  return `
You are CivicPulse AI, a multi-agent civic issue analysis workflow.

Analyze this citizen report using five logical agents:
1. Vision Agent: classify the civic issue from the image when present.
2. Validation Agent: compare image evidence with the citizen description.
3. Duplicate Detection Agent: provide a short search hint for nearby duplicates.
4. Priority Agent: calculate low, medium, high, or critical priority.
5. Resolution Agent: recommend department, next action, and civic report summary.

Citizen report:
- Title: ${fields.title || "Not provided"}
- Category selected by citizen: ${fields.category || "Not provided"}
- Location: ${fields.location || "Not provided"}
- Ward: ${fields.ward || "Not provided"}
- Description: ${fields.description || "Not provided"}

Return only valid JSON with this exact shape:
{
  "category": "Pothole | Garbage | Water Leakage | Broken Streetlight | Road Damage | Open Manhole",
  "severity": 0-100,
  "urgency": 0-100,
  "confidence": 0-100,
  "priority": "low | medium | high | critical",
  "suggestedDepartment": "string",
  "nextAction": "string",
  "summary": "string",
  "validation": {
    "matchesDescription": true,
    "note": "string"
  },
  "duplicateSearchHint": "string"
}
`.trim();
}

function extractJson(text: string) {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced?.[1] ?? text;
  const start = candidate.indexOf("{");
  const end = candidate.lastIndexOf("}");

  if (start === -1 || end === -1) {
    throw new Error("Gemini did not return JSON.");
  }

  return JSON.parse(candidate.slice(start, end + 1));
}

async function fileToInlineData(file: File) {
  const buffer = Buffer.from(await file.arrayBuffer());
  return {
    inlineData: {
      mimeType: file.type || "image/jpeg",
      data: buffer.toString("base64")
    }
  };
}

export async function POST(request: Request) {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        {
          error: "GEMINI_API_KEY is not configured. Add it to .env.local to enable Gemini analysis."
        },
        { status: 503 }
      );
    }

    const formData = await request.formData();
    const fields = {
      title: String(formData.get("title") || ""),
      category: String(formData.get("category") || ""),
      location: String(formData.get("location") || ""),
      ward: String(formData.get("ward") || ""),
      description: String(formData.get("description") || "")
    };
    const file = formData.get("image");

    const contents: Array<string | Awaited<ReturnType<typeof fileToInlineData>>> = [buildPrompt(fields)];

    if (file instanceof File && file.size > 0) {
      contents.push(await fileToInlineData(file));
    }

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const requestConfig = {
      contents,
      config: {
        responseMimeType: "application/json"
      }
    };

    let response;
    try {
      response = await ai.models.generateContent({
        model,
        ...requestConfig
      });
    } catch (primaryError) {
      const status =
        typeof primaryError === "object" && primaryError && "status" in primaryError
          ? Number(primaryError.status)
          : 500;

      if (status !== 503 && status !== 429) {
        throw primaryError;
      }

      response = await ai.models.generateContent({
        model: fallbackModel,
        ...requestConfig
      });
    }

    const text = response.text;

    if (!text) {
      throw new Error("Gemini returned an empty response.");
    }

    const parsed = extractJson(text);
    const analysis = normalizeReportAnalysis(parsed);

    return NextResponse.json({ analysis });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Gemini analysis failed.";
    const status = typeof error === "object" && error && "status" in error ? Number(error.status) || 500 : 500;

    return NextResponse.json(
      {
        error: message
      },
      { status }
    );
  }
}
