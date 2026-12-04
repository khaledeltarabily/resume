import { ArrowUpRight } from "lucide-react";
import { Disclosure } from "@/components/ui/disclosure";
import { DotList } from "@/components/ui/dot-list";
import { DraftBadge } from "@/components/ui/draft-badge";
import { Reveal } from "@/components/ui/reveal";
import { Section } from "@/components/ui/section";
import { StoreButtons } from "@/components/ui/store-buttons";
import { SECTION_IDS } from "@/config/navigation";
import { pad2 } from "@/lib/date";
import type { IndexEntry } from "@/types/resume";

/** Smaller projects as an index of rows; each one opens in place. */
export function MoreWorkSection({ number, entries }: { number: string; entries: readonly IndexEntry[] }) {
  return (
    <Section
      id={SECTION_IDS.moreWork}
      number={number}
      title="More"
      accent="work"
      meta={`${pad2(entries.length)} · open a row`}
    >
      <Reveal>
        <ol className="border-t border-dashed border-fg/15">
          {entries.map((entry) => (
            <li key={entry.name} className="border-b border-dashed border-fg/15">
              <Disclosure
                triggerClassName="-mx-3 rounded-xl px-3 py-5 transition-colors duration-200 hover:bg-fg/[0.025] sm:py-6"
                summary={
                  <span className="grid grid-cols-[3.5rem_1fr] items-baseline gap-x-4 gap-y-1 sm:grid-cols-[4rem_9rem_1fr] lg:grid-cols-[4rem_10rem_15rem_1fr]">
                    <span className="font-serif text-lg text-muted italic">{entry.year}</span>
                    <span className="truncate font-mono text-[11px] tracking-[0.16em] text-subtle uppercase">
                      {entry.client}
                    </span>
                    <span className="col-span-2 flex items-center gap-2.5 text-lg font-semibold tracking-tight sm:col-span-1">
                      <span className="truncate">{entry.name}</span>
                      <DraftBadge draft={entry.draft} />
                    </span>
                    <span className="col-span-2 text-sm text-pretty text-muted sm:col-[3/4] lg:col-auto lg:truncate">
                      {entry.tagline}
                    </span>
                  </span>
                }
              >
                <div className="grid gap-6 pt-1 pb-8 sm:grid-cols-[4rem_1fr] sm:gap-x-4 lg:grid-cols-[4rem_10rem_1fr]">
                  <dl className="grid gap-6 sm:col-[2/-1] lg:grid-cols-3">
                    <Detail title="What I did">{entry.whatIDid}</Detail>
                    {entry.result && <Detail title="Result">{entry.result}</Detail>}
                    <Detail title="Stack">
                      <DotList items={entry.stack} className="font-medium text-fg" />
                    </Detail>
                  </dl>
                  {entry.links && (
                    <StoreButtons links={entry.links} appName={entry.name} className="sm:col-[2/-1]" />
                  )}
                  {entry.url && (
                    <a
                      href={entry.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group inline-flex items-center gap-1.5 justify-self-start text-sm text-accent sm:col-[2/-1]"
                    >
                      Visit {entry.name}
                      <ArrowUpRight className="size-4 transition-transform duration-200 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      <span className="sr-only">(opens in a new tab)</span>
                    </a>
                  )}
                </div>
              </Disclosure>
            </li>
          ))}
        </ol>
      </Reveal>
    </Section>
  );
}

function Detail({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="mb-2 font-mono text-[11px] tracking-[0.16em] text-subtle uppercase">{title}</dt>
      <dd className="text-sm text-pretty text-muted">{children}</dd>
    </div>
  );
}
