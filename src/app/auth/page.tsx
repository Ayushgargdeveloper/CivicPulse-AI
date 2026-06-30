import { ShieldCheck } from "lucide-react";
import { AuthCard } from "@/components/auth/auth-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function AuthPage() {
  return (
    <main className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[1fr_380px] lg:px-8">
      <section>
        <p className="text-sm font-semibold text-primary">Firebase Authentication</p>
        <h1 className="mt-2 text-3xl font-bold tracking-normal">Secure access for citizens and authorities</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
          Sign in to submit reports, verify community issues, and manage authority workflows from a protected Firebase session.
        </p>
        <div className="mt-8">
          <AuthCard />
        </div>
      </section>

      <aside className="space-y-4">
        <Card>
          <CardHeader>
            <span className="flex size-10 items-center justify-center rounded-md bg-teal-100 text-teal-800">
              <ShieldCheck className="size-5" aria-hidden="true" />
            </span>
            <CardTitle>Access model</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-6 text-muted-foreground">
              Citizen and authority actions are connected to Firebase Authentication. Role-based admin claims can be added
              later when the project moves from demo mode to production governance.
            </p>
          </CardContent>
        </Card>
      </aside>
    </main>
  );
}
