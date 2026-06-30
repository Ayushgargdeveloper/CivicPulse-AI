import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Bot, Gauge, MapPinned, ShieldCheck, Sparkles, TimerReset, UsersRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { IssueCard } from "@/components/features/issue-card";
import { mockIssues } from "@/data/mock-issues";

const capabilities = [
  { title: "AI intake", icon: Bot, text: "Vision and validation agents classify reports before they reach the queue." },
  { title: "Duplicate-aware", icon: MapPinned, text: "Nearby reports are merged into stronger community-backed cases." },
  { title: "Priority scoring", icon: Gauge, text: "Severity, age, confirmations, and category drive transparent triage." },
  { title: "Resolution loop", icon: ShieldCheck, text: "Authorities see suggested departments, actions, and civic summaries." }
];

const heroStats = [
  { label: "AI triage", value: "5 agents", icon: Sparkles },
  { label: "Median response", value: "31h", icon: TimerReset },
  { label: "Community signals", value: "8.4k", icon: UsersRound }
];

export default function HomePage() {
  return (
    <main>
      <section className="relative min-h-[calc(100vh-4rem)] overflow-hidden border-b border-border/80">
        <Image
          src="/assets/civic-ops-hero.png"
          alt="Civic operations center with city issue dashboards"
          fill
          priority
          className="object-cover"
        />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(4,14,24,0.94)_0%,rgba(5,18,28,0.78)_43%,rgba(5,18,28,0.24)_100%)]" />
        <div className="absolute inset-0 surface-grid opacity-20" />
        <div className="relative mx-auto grid min-h-[calc(100vh-4rem)] max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_420px] lg:px-8">
          <div className="max-w-2xl text-white">
            <p className="inline-flex min-h-8 items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 text-sm font-semibold text-amber-200 backdrop-blur">
              <Sparkles className="size-4" aria-hidden="true" />
              AI-powered Civic Operations Platform
            </p>
            <h1 className="mt-5 text-4xl font-bold leading-tight tracking-normal sm:text-5xl lg:text-6xl">
              CivicPulse AI
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-slate-100 sm:text-lg">
              A hyperlocal command center where citizens, AI agents, and authorities work from the same live civic
              priority queue.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg" variant="secondary">
                <Link href="/report">
                  Report Issue <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="border-white/40 bg-white/10 text-white hover:bg-white/20">
                <Link href="/authority">View Dashboard</Link>
              </Button>
            </div>
          </div>
          <div className="hidden rounded-lg border border-white/15 bg-white/10 p-5 text-white shadow-panel backdrop-blur-xl lg:block">
            <div className="flex items-center justify-between gap-4 border-b border-white/15 pb-4">
              <div>
                <p className="text-sm font-semibold">Operations pulse</p>
                <p className="mt-1 text-xs text-slate-200">Live-ready workflow summary</p>
              </div>
              <span className="rounded-full bg-emerald-400/20 px-3 py-1 text-xs font-semibold text-emerald-100">Online</span>
            </div>
            <div className="mt-5 space-y-3">
              {heroStats.map((stat) => (
                <div key={stat.label} className="flex items-center justify-between rounded-md border border-white/10 bg-white/10 p-3">
                  <span className="flex items-center gap-3 text-sm text-slate-100">
                    <span className="flex size-9 items-center justify-center rounded-md bg-white/15">
                      <stat.icon className="size-4" aria-hidden="true" />
                    </span>
                    {stat.label}
                  </span>
                  <span className="text-sm font-bold">{stat.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-6 max-w-2xl">
          <p className="text-sm font-semibold text-primary">Platform capabilities</p>
          <h2 className="mt-2 text-2xl font-bold tracking-normal">One workflow from citizen report to resolution</h2>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {capabilities.map((item) => (
            <Card key={item.title} className="group overflow-hidden">
              <CardHeader>
                <span className="flex size-11 items-center justify-center rounded-md bg-teal-100 text-teal-800 transition group-hover:scale-105">
                  <item.icon className="size-5" aria-hidden="true" />
                </span>
                <CardTitle>{item.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-6 text-muted-foreground">{item.text}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-14 sm:px-6 lg:px-8">
        <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-semibold text-primary">Live mock queue</p>
            <h2 className="mt-2 text-2xl font-bold tracking-normal">Highest priority reports</h2>
          </div>
          <Button asChild variant="outline">
            <Link href="/issues">Open Issues</Link>
          </Button>
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          {mockIssues.slice(0, 2).map((issue) => (
            <IssueCard key={issue.id} issue={issue} />
          ))}
        </div>
      </section>
    </main>
  );
}
