"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  Activity,
  Building2,
  ChartNoAxesCombined,
  ChevronDown,
  FilePlus2,
  ListChecks,
  LogIn,
  LogOut,
  Menu,
  Pencil,
  UserRound,
  X
} from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const links = [
  { href: "/", label: "Home", icon: Activity },
  { href: "/report", label: "Report", icon: FilePlus2 },
  { href: "/issues", label: "Issues", icon: ListChecks },
  { href: "/authority", label: "Authority", icon: Building2 },
  { href: "/impact", label: "Impact", icon: ChartNoAxesCombined }
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const lastScrollY = useRef(0);
  const profileMenuRef = useRef<HTMLDivElement>(null);
  const { user, loading, configured, signOutUser } = useAuth();

  const displayName = user?.displayName || user?.email?.split("@")[0] || "User";
  const initials = displayName
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  useEffect(() => {
    links.forEach((link) => router.prefetch(link.href));
    router.prefetch("/auth");
  }, [router]);

  useEffect(() => {
    function handleScroll() {
      const currentScrollY = window.scrollY;
      const scrollingDown = currentScrollY > lastScrollY.current;

      if (currentScrollY < 24 || open) {
        setHidden(false);
      } else if (scrollingDown && currentScrollY > 96) {
        setHidden(true);
      } else if (!scrollingDown) {
        setHidden(false);
      }

      lastScrollY.current = currentScrollY;
    }

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [open]);

  useEffect(() => {
    function handlePointerDown(event: PointerEvent) {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target as Node)) {
        setProfileOpen(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 border-b border-border/80 bg-background/90 shadow-sm backdrop-blur-xl transition-transform duration-300 ease-out",
        hidden && "-translate-y-full"
      )}
    >
      <nav className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="focus-ring group flex items-center gap-3 rounded-md">
          <span className="relative flex size-12 items-center justify-center overflow-hidden rounded-lg bg-primary text-primary-foreground shadow-panel transition group-hover:scale-[1.02]">
            <span className="absolute inset-x-0 top-0 h-px bg-white/40" />
            <Activity className="size-6" aria-hidden="true" />
          </span>
          <span>
            <span className="block text-base font-bold leading-5 tracking-normal">CivicPulse AI</span>
            <span className="block text-xs font-medium text-muted-foreground">Civic operations console</span>
          </span>
        </Link>

        <div className="hidden items-center rounded-lg border border-border bg-card/80 p-1 shadow-sm md:flex">
          {links.map((link) => {
            const active = pathname === link.href;

            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "focus-ring inline-flex h-10 items-center gap-2 rounded-md px-3 text-sm font-semibold text-muted-foreground transition hover:bg-muted hover:text-foreground",
                  active && "bg-primary text-primary-foreground shadow-sm hover:bg-primary hover:text-primary-foreground"
                )}
              >
                <link.icon className="size-4" aria-hidden="true" />
                {link.label}
              </Link>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          {user ? (
            <div className="relative hidden lg:block" ref={profileMenuRef}>
              <button
                type="button"
                className="focus-ring flex items-center gap-3 rounded-lg border border-border bg-card px-3 py-2 text-sm shadow-sm transition hover:bg-muted"
                aria-haspopup="menu"
                aria-expanded={profileOpen}
                onClick={() => setProfileOpen((value) => !value)}
              >
                {user.photoURL ? (
                  <Image
                    src={user.photoURL}
                    alt=""
                    width={40}
                    height={40}
                    className="size-10 rounded-md border border-border object-cover"
                    referrerPolicy="no-referrer"
                    unoptimized
                  />
                ) : (
                  <span className="flex size-10 items-center justify-center rounded-md bg-secondary text-sm font-bold text-secondary-foreground">
                    {initials || <UserRound className="size-4" aria-hidden="true" />}
                  </span>
                )}
                <span className="max-w-36 truncate text-left font-semibold text-foreground">{displayName}</span>
                <ChevronDown className={cn("size-4 text-muted-foreground transition", profileOpen && "rotate-180")} aria-hidden="true" />
              </button>

              {profileOpen ? (
                <div
                  role="menu"
                  className="absolute right-0 mt-3 w-64 overflow-hidden rounded-lg border border-border bg-card shadow-panel"
                >
                  <div className="border-b border-border p-4">
                    <p className="truncate text-sm font-semibold">{displayName}</p>
                    <p className="mt-1 truncate text-xs text-muted-foreground">{user.email}</p>
                  </div>
                  <Link
                    href="/auth"
                    role="menuitem"
                    className="flex min-h-11 items-center gap-3 px-4 text-sm font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground"
                    onClick={() => setProfileOpen(false)}
                  >
                    <Pencil className="size-4 text-primary" aria-hidden="true" />
                    Edit Profile
                  </Link>
                  <button
                    type="button"
                    role="menuitem"
                    className="flex min-h-11 w-full items-center gap-3 px-4 text-left text-sm font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground"
                    onClick={() => {
                      setProfileOpen(false);
                      void signOutUser();
                    }}
                  >
                    <LogOut className="size-4 text-primary" aria-hidden="true" />
                    Sign Out
                  </button>
                </div>
              ) : null}
            </div>
          ) : (
            <Button asChild className="hidden rounded-lg shadow-panel sm:inline-flex" variant="primary" size="sm">
              <Link href="/auth">
                <LogIn className="size-4" aria-hidden="true" />
                {loading ? "Checking" : configured ? "Sign In" : "Set Up Auth"}
              </Link>
            </Button>
          )}
          <Button
            variant="outline"
            size="icon"
            className="md:hidden"
            aria-label={open ? "Close navigation" : "Open navigation"}
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
          </Button>
        </div>
      </nav>
      {open ? (
        <div className="border-t border-border bg-background/95 px-4 py-4 shadow-sm backdrop-blur-xl md:hidden">
          <div className="mx-auto grid max-w-7xl gap-2">
            {links.map((link) => {
              const active = pathname === link.href;

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "focus-ring flex min-h-11 items-center gap-3 rounded-md px-3 text-sm font-semibold text-muted-foreground transition hover:bg-muted hover:text-foreground",
                    active && "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground"
                  )}
                >
                  <link.icon className="size-4" aria-hidden="true" />
                  {link.label}
                </Link>
              );
            })}
            {user ? (
              <>
                <Link
                  href="/auth"
                  onClick={() => setOpen(false)}
                  className="focus-ring flex min-h-11 items-center gap-3 rounded-md px-3 text-sm font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground"
                >
                  {user.photoURL ? (
                    <Image
                      src={user.photoURL}
                      alt=""
                      width={28}
                      height={28}
                      className="size-7 rounded-md object-cover"
                      referrerPolicy="no-referrer"
                      unoptimized
                    />
                  ) : (
                    <UserRound className="size-4" aria-hidden="true" />
                  )}
                  Edit Profile
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    void signOutUser();
                  }}
                  className="focus-ring flex min-h-11 items-center gap-3 rounded-md px-3 text-left text-sm font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground"
                >
                  <LogOut className="size-4" aria-hidden="true" />
                  Sign Out
                </button>
              </>
            ) : (
              <Link
                href="/auth"
                onClick={() => setOpen(false)}
                className="focus-ring flex min-h-11 items-center gap-3 rounded-md bg-primary px-3 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
              >
                <LogIn className="size-4" aria-hidden="true" />
                {configured ? "Sign In" : "Set Up Auth"}
              </Link>
            )}
          </div>
        </div>
      ) : null}
    </header>
  );
}
