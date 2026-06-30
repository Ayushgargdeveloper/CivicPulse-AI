"use client";

import { CheckCircle2, UsersRound } from "lucide-react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth/auth-provider";
import { Button } from "@/components/ui/button";
import { confirmCommunityIssue, hasConfirmedIssue } from "@/lib/firebase/issues";

export function CommunityConfirmButton({ issueId, initialConfirmations }: { issueId: string; initialConfirmations: number }) {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [confirmed, setConfirmed] = useState(false);
  const [confirmations, setConfirmations] = useState(initialConfirmations);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadConfirmation() {
      if (!user) {
        setConfirmed(false);
        return;
      }

      try {
        const exists = await hasConfirmedIssue(issueId, user.uid);
        if (!cancelled) {
          setConfirmed(exists);
        }
      } catch {
        if (!cancelled) {
          setConfirmed(false);
        }
      }
    }

    loadConfirmation();

    return () => {
      cancelled = true;
    };
  }, [issueId, user]);

  async function handleConfirm() {
    if (!user) {
      setMessage("Sign in to confirm this issue.");
      return;
    }

    setSubmitting(true);
    setMessage(null);

    try {
      await confirmCommunityIssue(issueId, {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName
      });
      setConfirmed(true);
      setConfirmations((current) => current + 1);
      router.refresh();
    } catch (confirmError) {
      setMessage(confirmError instanceof Error ? confirmError.message : "Could not confirm this issue.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="rounded-lg border border-border bg-card p-5 shadow-sm">
      <div className="flex items-start gap-3">
        <div className="flex size-11 items-center justify-center rounded-md bg-secondary text-primary">
          <UsersRound className="size-5" aria-hidden="true" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-semibold">Community verification</p>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">
            {confirmations} resident confirmation{confirmations === 1 ? "" : "s"} recorded.
          </p>
        </div>
      </div>

      <Button className="mt-4 w-full" onClick={handleConfirm} disabled={loading || submitting || confirmed}>
        <CheckCircle2 className="size-4" aria-hidden="true" />
        {confirmed ? "Confirmed" : submitting ? "Confirming" : "Confirm this issue"}
      </Button>

      {message ? <p className="mt-3 text-sm text-muted-foreground">{message}</p> : null}
    </div>
  );
}
