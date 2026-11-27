import { ArrowUpRight, Download, MapPin } from "lucide-react";
import { SECTION_IDS } from "@/config/navigation";
import { SocialIcon } from "@/components/icons/social-icon";
import { ButtonLink } from "@/components/ui/button-link";
import { Container } from "@/components/ui/container";
import { Reveal } from "@/components/ui/reveal";
import { withBasePath } from "@/lib/paths";
import type { MobileProject, Profile, SocialLink, StackCategory, Stat } from "@/types/resume";
import { AnimatedHeading } from "./animated-heading";
import { CountUp } from "./count-up";
import { HeroDevice } from "./hero-device";

interface HeroSectionProps {
  profile: Profile;
  socials: readonly SocialLink[];
  stats: readonly Stat[];
  featured: readonly MobileProject[];
  stack: readonly StackCategory[];
}

export function HeroSection({ profile, socials, stats, featured, stack }: HeroSectionProps) {
  const { name, title, titleHighlight, tagline, headline, location, availability, cvPath } = profile;

  return (
    <section
      id={SECTION_IDS.home}
      aria-label="Introduction"
      className="relative flex min-h-svh items-center pt-28 pb-20 lg:pt-24"
    >
      <Container className="grid grid-cols-1 items-center gap-14 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-10">
        <div>
          {availability && (
            <Reveal>
              <p className="glass mb-8 inline-flex items-center gap-2.5 rounded-full border border-border px-4 py-1.5 text-sm text-muted">
                <span className="relative flex size-2">
                  {availability.isAvailable && (
                    <span className="absolute inline-flex size-full animate-ping rounded-full bg-android opacity-75" />
                  )}
                  <span
                    className={
                      availability.isAvailable
                        ? "relative inline-flex size-2 rounded-full bg-android"
                        : "relative inline-flex size-2 rounded-full bg-subtle"
                    }
                  />
                </span>
                {availability.label}
              </p>
            </Reveal>
          )}

          <Reveal delay={0.05}>
            <p className="mb-4 font-mono text-sm text-subtle">
              Hi, I&apos;m <span className="text-fg">{name}</span>
            </p>
          </Reveal>

          <AnimatedHeading
            text={title}
            highlight={titleHighlight}
            className="text-[clamp(2.9rem,8.5vw,5.75rem)] leading-[0.95] font-semibold tracking-[-0.045em]"
          />

          <Reveal delay={0.35}>
            <p className="mt-6 text-[clamp(1.2rem,2.6vw,1.6rem)] leading-snug font-medium tracking-tight text-balance">
              {tagline}
            </p>
          </Reveal>

          <Reveal delay={0.42}>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-pretty text-muted sm:text-lg">{headline}</p>
          </Reveal>

          <Reveal delay={0.5} className="mt-9 flex flex-wrap items-center gap-3">
            <ButtonLink href={`#${SECTION_IDS.projects}`}>
              View my apps
              <ArrowUpRight className="size-4 transition-transform duration-200 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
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

          <Reveal delay={0.58} className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4 text-sm text-subtle">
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
                    className="grid size-9 place-items-center rounded-full transition-[color,background-color,scale] duration-150 ease-out hover:bg-fg/5 hover:text-fg active:scale-[0.92]"
                  >
                    <SocialIcon platform={social.platform} className="size-4" />
                  </a>
                </li>
              ))}
            </ul>
          </Reveal>

          {stats.length > 0 && (
            <Reveal delay={0.66}>
              <dl className="glass mt-12 grid max-w-xl grid-cols-3 divide-x divide-border rounded-3xl border border-border">
                {stats.map((stat, index) => (
                  <div key={stat.label} className="flex flex-col gap-1 p-4 sm:p-5">
                    <dt className="text-xs text-subtle sm:text-sm">{stat.label}</dt>
                    <dd className="order-first text-2xl font-semibold tracking-tight sm:text-3xl">
                      <CountUp value={stat.value} delay={0.8 + index * 0.08} />
                    </dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          )}
        </div>

        {featured.length > 0 && <HeroDevice projects={featured} stack={stack} />}
      </Container>

      <a
        href={`#${SECTION_IDS.about}`}
        aria-label="Scroll to about section"
        className="group absolute bottom-8 left-1/2 hidden -translate-x-1/2 xl:block"
      >
        {/* A tiny "mouse" whose wheel-dot drifts down: reads as "scroll" without bouncing. */}
        <span className="flex h-9 w-5.5 justify-center rounded-full border border-fg/20 pt-2 transition-colors duration-200 group-hover:border-fg/40">
          <span className="block h-1.5 w-0.5 animate-scroll-hint rounded-full bg-fg/60" />
        </span>
      </a>
    </section>
  );
}
