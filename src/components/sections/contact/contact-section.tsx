import { ArrowUpRight } from "lucide-react";
import { SECTION_IDS } from "@/config/navigation";
import { SocialIcon } from "@/components/icons/social-icon";
import { ButtonLink } from "@/components/ui/button-link";
import { Container } from "@/components/ui/container";
import { Reveal } from "@/components/ui/reveal";
import type { SocialLink } from "@/types/resume";
import { CopyEmailButton } from "./copy-email-button";

interface ContactSectionProps {
  email: string;
  socials: readonly SocialLink[];
}

export function ContactSection({ email, socials }: ContactSectionProps) {
  return (
    <section
      id={SECTION_IDS.contact}
      aria-labelledby="contact-heading"
      className="scroll-mt-24 py-20 sm:py-28"
    >
      <Container>
        <Reveal>
          <div className="relative overflow-hidden rounded-[2.5rem] border border-border bg-card px-6 py-16 text-center backdrop-blur-xl sm:px-12 sm:py-24">
            <div aria-hidden className="border-beam" />
            <div
              aria-hidden
              className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_60%_70%_at_50%_0%,black,transparent_80%)]"
            />
            <div
              aria-hidden
              className="absolute -top-40 left-1/2 size-[30rem] -translate-x-1/2 rounded-full bg-gradient-to-br from-accent/30 via-accent-2/20 to-transparent blur-3xl"
            />
            <div className="relative">
              <p className="font-mono text-xs tracking-[0.2em] text-accent uppercase">06 · Contact</p>
              <h2
                id="contact-heading"
                className="mx-auto mt-5 max-w-3xl text-4xl font-semibold tracking-tight text-balance sm:text-6xl"
              >
                Let&apos;s build something{" "}
                <span className="font-display font-normal italic text-gradient">great together</span>
              </h2>
              <p className="mx-auto mt-6 max-w-xl text-lg text-pretty text-muted">
                Have a project in mind, a role to fill, or just want to say hi? My inbox is always
                open — I&apos;ll get back to you as soon as I can.
              </p>

              <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
                <ButtonLink href={`mailto:${email}`}>
                  Say hello
                  <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </ButtonLink>
                <CopyEmailButton email={email} />
              </div>

              <ul className="mt-10 flex flex-wrap items-center justify-center gap-3">
                {socials.map((social) => (
                  <li key={social.platform}>
                    <a
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm text-muted transition-colors hover:bg-fg/5 hover:text-fg"
                    >
                      <SocialIcon platform={social.platform} className="size-4" />
                      {social.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
