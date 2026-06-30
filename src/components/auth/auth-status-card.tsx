"use client";

import Link from "next/link";
import { ShieldCheck, UserRound } from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function AuthStatusCard() {
  const { user, loading, configured } = useAuth();

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Checking access</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">Loading Firebase Authentication state.</p>
        </CardContent>
      </Card>
    );
  }

  if (user) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Authority access active</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-md bg-emerald-400/15 text-emerald-200">
              <ShieldCheck className="size-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-semibold">{user.displayName || user.email || "Signed in user"}</p>
              <p className="text-xs text-muted-foreground">Firebase session active for authority actions</p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Sign in to manage workflow</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-teal-400/15 text-teal-200">
            <UserRound className="size-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm leading-6 text-muted-foreground">
              The authority queue is visible for review, but validating, assigning, and resolving issues requires a signed-in Firebase session.
            </p>
            <Button asChild className="mt-4" variant={configured ? "primary" : "outline"}>
              <Link href="/auth">{configured ? "Sign In" : "Open Auth Setup"}</Link>
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
