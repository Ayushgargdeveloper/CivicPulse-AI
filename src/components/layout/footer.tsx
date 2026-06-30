import Link from "next/link";
import { Activity, Instagram, Linkedin, Mail, Phone } from "lucide-react";

const services = [
  { label: "Citizen Reporting", href: "/report" },
  { label: "Issue Tracking", href: "/issues" },
  { label: "Authority Workflow", href: "/authority" },
  { label: "Impact Analytics", href: "/impact" }
];

const contacts = [
  { label: "LinkedIn", href: "https://www.linkedin.com/in/ayushgarg56/", icon: Linkedin },
  { label: "Instagram", href: "https://www.instagram.com", icon: Instagram },
  { label: "Email", href: "mailto:ayushgarg.official01@gmail.com", icon: Mail },
  { label: "Phone", href: "tel:+918875978050", icon: Phone }
];

export function Footer() {
  return (
    <footer className="border-t border-border/80 bg-card/90 backdrop-blur">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[1.2fr_1fr_1fr] lg:px-8">
        <div>
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
              <Activity className="size-4" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-semibold">CivicPulse AI</p>
              <p className="text-xs text-muted-foreground">AI-powered civic operations platform</p>
            </div>
          </div>
          <p className="mt-4 max-w-sm text-sm leading-6 text-muted-foreground">
            Helping citizens, AI agents, and civic teams move from report to resolution with clarity.
          </p>
        </div>

        <div>
          <p className="text-sm font-semibold">Our Services</p>
          <div className="mt-4 grid gap-3 text-sm text-muted-foreground">
            {services.map((service) => (
              <Link key={service.href} className="transition hover:text-foreground" href={service.href}>
                {service.label}
              </Link>
            ))}
          </div>
        </div>

        <div>
          <p className="text-sm font-semibold">Contact Us</p>
          <div className="mt-4 grid gap-3 text-sm text-muted-foreground">
            {contacts.map((contact) => (
              <Link
                key={contact.label}
                className="inline-flex items-center gap-2 transition hover:text-foreground"
                href={contact.href}
                target={contact.href.startsWith("http") ? "_blank" : undefined}
                rel={contact.href.startsWith("http") ? "noreferrer" : undefined}
              >
                <contact.icon className="size-4 text-primary" aria-hidden="true" />
                {contact.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
      <div className="border-t border-border/80">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-4 text-xs text-muted-foreground sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <p>Copyright (c) 2026 CivicPulse AI. All rights reserved.</p>
          <p>Built for smarter civic operations.</p>
        </div>
      </div>
    </footer>
  );
}
