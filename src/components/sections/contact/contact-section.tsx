import { ArrowUpRight, Mail } from "lucide-react";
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
    <section id={SECTION_IDS.contact} aria-labelledby="contact-heading" className="scroll-mt-24 py-20 sm:py-28">
      <Container>
        <Reveal>
          <div className="glass relative overflow-hidden rounded-[2.5rem] border border-border px-6 py-16 text-center sm:px-12 sm:py-24">
            <div aria-hidden className="border-beam" />
            <div
              aria-hidden
              className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_60%_70%_at_50%_0%,black,transparent_80%)]"
            />
            <div
              aria-hidden
              className="absolute -top-40 left-1/2 size-[30rem] -translate-x-1/2 rounded-full bg-gradient-to-br from-grad-1/20 via-grad-2/15 to-transparent blur-3xl"
            />
            <div className="relative">
              <p className="font-mono text-xs tracking-[0.2em] text-accent uppercase">06 · Contact</p>
              <h2
                id="contact-heading"
                className="mx-auto mt-5 max-w-3xl text-4xl font-semibold tracking-tight text-balance sm:text-6xl"
              >
                Let&apos;s build your <span className="text-gradient">next app</span>
              </h2>
              <p className="mx-auto mt-6 max-w-xl text-lg text-pretty text-muted">
                Hiring for a senior mobile role, planning an iOS, Android or Flutter app, or just want to talk
                shop? I&apos;ll get back to you within a day or two.
              </p>

              <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
                <CopyEmailButton email={email} />
                <ButtonLink href={`mailto:${email}`} className="h-12">
                  <Mail className="size-4" />
                  Say hello
                  <ArrowUpRight className="size-4 transition-transform duration-200 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </ButtonLink>
              </div>

              <ul className="mt-10 flex flex-wrap items-center justify-center gap-2">
                {socials.map((social) => (
                  <li key={social.platform}>
                    <a
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full border border-transparent px-4 py-2 text-sm text-muted transition-[color,background-color,border-color,translate,scale] duration-200 ease-out hover:-translate-y-0.5 hover:border-border hover:bg-fg/5 hover:text-fg active:scale-[0.97]"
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
