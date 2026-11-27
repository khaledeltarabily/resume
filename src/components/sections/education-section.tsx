import { ArrowUpRight, Award, GraduationCap } from "lucide-react";
import { SECTION_IDS } from "@/config/navigation";
import { Reveal } from "@/components/ui/reveal";
import { Section } from "@/components/ui/section";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import type { Certification, Education } from "@/types/resume";

interface EducationSectionProps {
  education: readonly Education[];
  certifications: readonly Certification[];
}

export function EducationSection({ education, certifications }: EducationSectionProps) {
  return (
    <Section id={SECTION_IDS.education} eyebrow="05 · Education" title="Always" accent="learning">
      <div className="grid gap-5 lg:grid-cols-2">
        {education.length > 0 && (
          <Reveal>
            <SpotlightCard className="h-full p-6 sm:p-8">
              <CardTitle icon={<GraduationCap className="size-5" />}>Education</CardTitle>
              <ul className="mt-6 space-y-6">
                {education.map((item) => (
                  <li key={item.institution + item.degree}>
                    <p className="font-mono text-xs text-subtle">
                      {item.start} — {item.end ?? "Present"}
                    </p>
                    <h4 className="mt-1.5 text-lg font-medium">{item.degree}</h4>
                    <p className="text-muted">{item.institution}</p>
                    {item.details && <p className="mt-2 text-sm text-subtle">{item.details}</p>}
                  </li>
                ))}
              </ul>
            </SpotlightCard>
          </Reveal>
        )}

        {certifications.length > 0 && (
          <Reveal delay={0.08}>
            <SpotlightCard className="h-full p-6 sm:p-8">
              <CardTitle icon={<Award className="size-5" />}>Certifications</CardTitle>
              <ul className="mt-6 divide-y divide-border">
                {certifications.map((cert) => (
                  <li key={cert.name} className="flex items-baseline justify-between gap-4 py-4 first:pt-0 last:pb-0">
                    <div>
                      <h4 className="font-medium">
                        {cert.url ? (
                          <a
                            href={cert.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group inline-flex items-center gap-1 transition-colors hover:text-accent"
                          >
                            {cert.name}
                            <ArrowUpRight className="size-3.5" />
                          </a>
                        ) : (
                          cert.name
                        )}
                      </h4>
                      <p className="text-sm text-muted">{cert.issuer}</p>
                    </div>
                    <span className="font-mono text-xs text-subtle">{cert.year}</span>
                  </li>
                ))}
              </ul>
            </SpotlightCard>
          </Reveal>
        )}
      </div>
    </Section>
  );
}

function CardTitle({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <h3 className="flex items-center gap-3 text-lg font-medium">
      <span className="grid size-10 place-items-center rounded-2xl bg-gradient-to-br from-accent/20 to-accent-2/20 text-accent">
        {icon}
      </span>
      {children}
    </h3>
  );
}
