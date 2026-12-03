import { ArrowUpRight, Mail } from "lucide-react";
import { SocialIcon } from "@/components/icons/social-icon";
import { ButtonLink } from "@/components/ui/button-link";
import { Reveal } from "@/components/ui/reveal";
import { Section } from "@/components/ui/section";
import { SECTION_IDS } from "@/config/navigation";
import type { SocialLink } from "@/types/resume";
import { CopyEmailButton } from "./copy-email-button";

interface ContactSectionProps {
  number: string;
  email: string;
  socials: readonly SocialLink[];
  /** e.g. "Open to senior mobile roles"; shown at the end of the rule. */
  availability?: string;
}

export function ContactSection({ number, email, socials, availability }: ContactSectionProps) {
  return (
    <Section id={SECTION_IDS.contact} number={number} title="Contact" meta={availability}>
      <Reveal>
        <div className="glass relative overflow-hidden rounded-[2rem] border border-border px-6 py-14 sm:px-12 sm:py-20">
          <div aria-hidden className="border-beam" />
          <div
            aria-hidden
            className="absolute -top-48 -right-24 size-[32rem] rounded-full bg-gradient-to-br from-grad-1/20 via-grad-2/15 to-transparent blur-3xl"
          />

          <div className="relative">
            <p className="max-w-4xl text-4xl leading-[0.98] font-semibold tracking-[-0.045em] text-balance sm:text-6xl lg:text-7xl">
              Let&apos;s build something people{" "}
              <span className="text-gradient pr-[0.08em] font-serif font-normal tracking-[-0.02em] italic">
                open every day.
              </span>
            </p>
            <p className="mt-6 max-w-xl text-lg text-pretty text-muted">
              Hiring for a senior mobile role, planning an iOS, Android or Flutter app, or just want to talk shop?
              I&apos;ll get back to you within a day or two.
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-3">
              <CopyEmailButton email={email} />
              <ButtonLink href={`mailto:${email}`} className="h-12">
                <Mail className="size-4" />
                Say hello
                <ArrowUpRight className="size-4 transition-transform duration-200 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </ButtonLink>
            </div>

            {socials.length > 0 && (
              <ul className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-dashed border-fg/15 pt-6">
                {socials.map((social) => (
                  <li key={social.platform}>
                    <a
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group inline-flex items-center gap-2 py-1 text-sm text-muted transition-colors duration-200 hover:text-fg"
                    >
                      <SocialIcon platform={social.platform} className="size-4" />
                      {social.label}
                      <ArrowUpRight className="size-3.5 opacity-0 transition-[opacity,translate] duration-200 ease-out group-hover:translate-x-0.5 group-hover:opacity-100" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </Reveal>
    </Section>
  );
}
