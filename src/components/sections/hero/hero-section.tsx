import { ArrowUpRight, Download, MapPin } from "lucide-react";
import { SECTION_IDS } from "@/config/navigation";
import { SocialIcon } from "@/components/icons/social-icon";
import { ButtonLink } from "@/components/ui/button-link";
import { Container } from "@/components/ui/container";
import { Reveal } from "@/components/ui/reveal";
import { withBasePath } from "@/lib/paths";
import type { Profile, SocialLink, Stat } from "@/types/resume";
import { AnimatedName } from "./animated-name";
import { CountUp } from "./count-up";
import { RoleRotator } from "./role-rotator";

interface HeroSectionProps {
  profile: Profile;
  socials: readonly SocialLink[];
  stats: readonly Stat[];
}

export function HeroSection({ profile, socials, stats }: HeroSectionProps) {
  const { name, headline, roles, location, availability, cvPath } = profile;

  return (
    <section
      id={SECTION_IDS.home}
      aria-label="Introduction"
      className="relative flex min-h-svh items-center pt-28 pb-20"
    >
      <Container>
        {availability && (
          <Reveal>
            <p className="mb-8 inline-flex items-center gap-2.5 rounded-full border border-border bg-card px-4 py-1.5 text-sm text-muted backdrop-blur-md">
              <span className="relative flex size-2">
                {availability.isAvailable && (
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                )}
                <span
                  className={
                    availability.isAvailable
                      ? "relative inline-flex size-2 rounded-full bg-emerald-400"
                      : "relative inline-flex size-2 rounded-full bg-subtle"
                  }
                />
              </span>
              {availability.label}
            </p>
          </Reveal>
        )}

        <Reveal delay={0.05}>
          <p className="mb-3 font-mono text-sm text-subtle">Hello, I&apos;m</p>
        </Reveal>
        <AnimatedName
          name={name}
          className="text-[clamp(3rem,11vw,7.5rem)] leading-[0.95] font-semibold tracking-[-0.04em]"
        />

        <Reveal delay={0.2}>
          <p className="mt-4 text-[clamp(1.75rem,5vw,3.5rem)] leading-tight tracking-tight text-muted">
            <RoleRotator roles={roles} />
          </p>
        </Reveal>

        <Reveal delay={0.3}>
          <p className="mt-8 max-w-xl text-lg text-pretty text-muted sm:text-xl">
            {headline}
          </p>
        </Reveal>

        <Reveal delay={0.4} className="mt-10 flex flex-wrap items-center gap-3">
          <ButtonLink href={`#${SECTION_IDS.projects}`}>
            View my work
            <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </ButtonLink>
          <ButtonLink href={`#${SECTION_IDS.contact}`} variant="secondary">
            Get in touch
          </ButtonLink>
          {cvPath && (
            <ButtonLink href={withBasePath(cvPath)} variant="ghost" download>
              <Download className="size-4" />
              Download CV
            </ButtonLink>
          )}
        </Reveal>

        <Reveal
          delay={0.5}
          className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4 text-sm text-subtle"
        >
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="size-4" aria-hidden />
            {location}
          </span>
          <ul className="flex items-center gap-1">
            {socials.map((social) => (
              <li key={social.platform}>
                <a
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  className="grid size-9 place-items-center rounded-full transition-colors hover:bg-fg/5 hover:text-fg"
                >
                  <SocialIcon platform={social.platform} className="size-4" />
                </a>
              </li>
            ))}
          </ul>
        </Reveal>

        {stats.length > 0 && (
          <Reveal delay={0.6}>
            <dl className="mt-16 grid max-w-2xl grid-cols-3 divide-x divide-border rounded-3xl border border-border bg-card backdrop-blur-xl">
              {stats.map((stat, index) => (
                <div key={stat.label} className="flex flex-col gap-1 p-4 sm:p-6">
                  <dt className="text-xs text-subtle sm:text-sm">{stat.label}</dt>
                  <dd className="order-first text-2xl font-semibold tracking-tight sm:text-4xl">
                    <CountUp value={stat.value} delay={0.7 + index * 0.08} />
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>
        )}
      </Container>

      <a
        href={`#${SECTION_IDS.about}`}
        aria-label="Scroll to about section"
        className="group absolute bottom-8 left-1/2 hidden -translate-x-1/2 sm:block"
      >
        {/* A tiny "mouse" whose wheel-dot drifts down: reads as "scroll" without bouncing. */}
        <span className="flex h-9 w-5.5 justify-center rounded-full border border-fg/20 pt-2 transition-colors duration-200 group-hover:border-fg/40">
          <span className="block h-1.5 w-0.5 animate-scroll-hint rounded-full bg-fg/60" />
        </span>
      </a>
    </section>
  );
}
