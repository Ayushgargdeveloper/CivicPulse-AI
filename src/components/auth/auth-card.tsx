"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { CheckCircle2, Chrome, Loader2, LogIn, Save, UserPlus } from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";
import { defaultUserProfile, getUserProfile, saveUserProfile, type UserProfile } from "@/lib/firebase/profile";
import { cn } from "@/lib/utils";

type AuthMode = "login" | "register";

export function AuthCard() {
  const { user, configured, error, signInWithEmail, registerWithEmail, signInWithGoogle, updateUserDisplayName, clearError } = useAuth();
  const [mode, setMode] = useState<AuthMode>("login");
  const [pending, setPending] = useState(false);
  const [profilePending, setProfilePending] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [profileMessage, setProfileMessage] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [profile, setProfile] = useState<UserProfile>(defaultUserProfile);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadProfile() {
      if (!user || !configured) {
        return;
      }

      setProfileError(null);
      setProfile({
        ...defaultUserProfile,
        displayName: user.displayName ?? "",
        phone: user.phoneNumber ?? ""
      });

      try {
        const storedProfile = await getUserProfile(user.uid);
        if (!cancelled && storedProfile) {
          setProfile({
            ...defaultUserProfile,
            ...storedProfile,
            displayName: storedProfile.displayName || user.displayName || "",
            phone: storedProfile.phone || user.phoneNumber || ""
          });
        }
      } catch {
        if (!cancelled) {
          setProfileError("Profile details will save after Firestore user-profile rules are published.");
        }
      }
    }

    loadProfile();

    return () => {
      cancelled = true;
    };
  }, [configured, user]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!configured) {
      return;
    }

    setPending(true);
    setSuccessMessage(null);
    try {
      if (mode === "login") {
        await signInWithEmail(email, password);
        setSuccessMessage("You have successfully signed in.");
      } else {
        await registerWithEmail(name, email, password);
        setSuccessMessage("Your account was created and you are signed in.");
      }
    } catch {
      // AuthProvider stores the user-facing error; keep Next from showing a runtime overlay.
    } finally {
      setPending(false);
    }
  }

  function switchMode(nextMode: AuthMode) {
    clearError();
    setSuccessMessage(null);
    setMode(nextMode);
  }

  function updateProfileField<K extends keyof UserProfile>(key: K, value: UserProfile[K]) {
    setProfile((current) => ({ ...current, [key]: value }));
  }

  async function handleProfileSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!user) {
      return;
    }

    if (!profile.displayName.trim()) {
      setProfileError("Please enter your full name.");
      return;
    }

    setProfilePending(true);
    setProfileMessage(null);
    setProfileError(null);

    try {
      await updateUserDisplayName(profile.displayName);
      await saveUserProfile(user.uid, profile);
      setProfileMessage("Profile updated successfully.");
    } catch (profileUpdateError) {
      setProfileError(profileUpdateError instanceof Error ? profileUpdateError.message : "Could not update your profile.");
    } finally {
      setProfilePending(false);
    }
  }

  if (user) {
    const completedFields = [
      profile.displayName,
      profile.phone,
      profile.role,
      profile.ward,
      profile.city,
      profile.bio
    ].filter((value) => value.trim().length > 0).length;
    const completion = Math.round((completedFields / 6) * 100);

    return (
      <Card className="mx-auto w-full max-w-2xl">
        <CardHeader>
          <CardTitle>Complete your profile</CardTitle>
          <CardDescription>Keep your civic identity ready for reports, confirmations, and authority workflow actions.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="rounded-lg border border-emerald-300/30 bg-emerald-400/10 p-4 text-sm leading-6 text-emerald-100">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-semibold">{successMessage ?? "You have successfully signed in."}</p>
                <p>{user.email ?? user.displayName ?? "Authenticated user"}</p>
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-border bg-background/40 p-4">
            <div className="flex items-center justify-between gap-3 text-sm">
              <span className="font-semibold">Profile completion</span>
              <span className="text-muted-foreground">{completion}%</span>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
              <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${completion}%` }} />
            </div>
          </div>

          {profileMessage ? (
            <div className="rounded-lg border border-emerald-300/30 bg-emerald-400/10 p-4 text-sm text-emerald-100">
              {profileMessage}
            </div>
          ) : null}

          {profileError ? (
            <div className="rounded-lg border border-amber-300/30 bg-amber-400/10 p-4 text-sm leading-6 text-amber-100">
              {profileError}
            </div>
          ) : null}

          <form className="space-y-4" onSubmit={handleProfileSubmit}>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-sm font-medium">Full name</span>
                <Input
                  className="mt-2"
                  value={profile.displayName}
                  onChange={(event) => updateProfileField("displayName", event.target.value)}
                  placeholder="Your full name"
                  autoComplete="name"
                  required
                />
              </label>
              <label className="block">
                <span className="text-sm font-medium">Phone number</span>
                <Input
                  className="mt-2"
                  value={profile.phone}
                  onChange={(event) => updateProfileField("phone", event.target.value)}
                  placeholder="e.g. 8875978050"
                  autoComplete="tel"
                />
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-sm font-medium">Profile type</span>
                <select
                  className="focus-ring mt-2 flex h-11 w-full rounded-md border border-input bg-card px-3 text-sm text-foreground shadow-sm"
                  value={profile.role}
                  onChange={(event) => updateProfileField("role", event.target.value as UserProfile["role"])}
                >
                  <option value="Citizen">Citizen</option>
                  <option value="Community Volunteer">Community Volunteer</option>
                  <option value="Authority Officer">Authority Officer</option>
                </select>
              </label>
              <label className="block">
                <span className="text-sm font-medium">Ward / area</span>
                <Input
                  className="mt-2"
                  value={profile.ward}
                  onChange={(event) => updateProfileField("ward", event.target.value)}
                  placeholder="e.g. Ward 12"
                />
              </label>
            </div>

            <label className="block">
              <span className="text-sm font-medium">City</span>
              <Input
                className="mt-2"
                value={profile.city}
                onChange={(event) => updateProfileField("city", event.target.value)}
                placeholder="e.g. Jaipur"
                autoComplete="address-level2"
              />
            </label>

            <label className="block">
              <span className="text-sm font-medium">Basic information</span>
              <Textarea
                className="mt-2 min-h-24"
                value={profile.bio}
                onChange={(event) => updateProfileField("bio", event.target.value)}
                placeholder="Add a short note, department, or community responsibility."
              />
            </label>

            <Button type="submit" disabled={profilePending}>
              {profilePending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Save className="size-4" aria-hidden="true" />}
              Save Profile
            </Button>
          </form>

          <div className="grid gap-3 sm:grid-cols-2">
            <Button asChild>
              <Link href="/report">Report Issue</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/authority">Authority Dashboard</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="mx-auto w-full max-w-xl">
      <CardHeader>
        <CardTitle>{mode === "login" ? "Sign in to CivicPulse" : "Create your CivicPulse account"}</CardTitle>
        <CardDescription>
          Use Firebase Authentication for citizen reporting, community verification, and authority access.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="mb-5 grid grid-cols-2 rounded-md border border-border bg-muted p-1">
          <button
            type="button"
            onClick={() => switchMode("login")}
            className={cn(
              "focus-ring rounded-sm px-3 py-2 text-sm font-semibold text-muted-foreground",
              mode === "login" && "bg-card text-foreground shadow-sm"
            )}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => switchMode("register")}
            className={cn(
              "focus-ring rounded-sm px-3 py-2 text-sm font-semibold text-muted-foreground",
              mode === "register" && "bg-card text-foreground shadow-sm"
            )}
          >
            Register
          </button>
        </div>

        {!configured ? (
          <div className="mb-5 rounded-lg border border-amber-300/30 bg-amber-400/10 p-4 text-sm leading-6 text-amber-100">
            Firebase is not configured yet. Add your Firebase web app values to `.env.local` to enable live sign-in.
          </div>
        ) : null}

        {error ? (
          <div className="mb-5 rounded-lg border border-red-300/30 bg-red-400/10 p-4 text-sm leading-6 text-red-100">
            {error}
          </div>
        ) : null}

        {successMessage ? (
          <div className="mb-5 rounded-lg border border-emerald-300/30 bg-emerald-400/10 p-4 text-sm leading-6 text-emerald-100">
            {successMessage}
          </div>
        ) : null}

        <form className="space-y-4" onSubmit={handleSubmit}>
          {mode === "register" ? (
            <label className="block">
              <span className="text-sm font-medium">Full name</span>
              <Input
                className="mt-2"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Citizen or officer name"
                autoComplete="name"
              />
            </label>
          ) : null}

          <label className="block">
            <span className="text-sm font-medium">Email</span>
            <Input
              className="mt-2"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              required
            />
          </label>

          <label className="block">
            <span className="text-sm font-medium">Password</span>
            <Input
              className="mt-2"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Minimum 6 characters"
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              required
            />
          </label>

          <Button type="submit" className="w-full" disabled={!configured || pending}>
            {pending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : mode === "login" ? <LogIn className="size-4" aria-hidden="true" /> : <UserPlus className="size-4" aria-hidden="true" />}
            {mode === "login" ? "Sign In" : "Create Account"}
          </Button>
        </form>

        <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
          <span className="h-px flex-1 bg-border" />
          Or
          <span className="h-px flex-1 bg-border" />
        </div>

        <Button
          type="button"
          variant="outline"
          className="w-full"
          disabled={!configured || pending}
          onClick={async () => {
            setPending(true);
            setSuccessMessage(null);
            try {
              await signInWithGoogle();
              setSuccessMessage("You have successfully signed in with Google.");
            } catch {
              // AuthProvider stores the user-facing error; keep Next from showing a runtime overlay.
            } finally {
              setPending(false);
            }
          }}
        >
          <Chrome className="size-4" aria-hidden="true" />
          Continue with Google
        </Button>
      </CardContent>
    </Card>
  );
}
