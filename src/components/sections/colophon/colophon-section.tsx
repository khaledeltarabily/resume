import { Reveal } from "@/components/ui/reveal";
import { Section } from "@/components/ui/section";
import { SECTION_IDS } from "@/config/navigation";
import { LiveStats } from "./live-stats";

/** How the site itself is built, with a few numbers measured live. */
export function ColophonSection({ number, builtOn }: { number: string; builtOn: string }) {
  return (
    <Section id={SECTION_IDS.colophon} number={number} title="How this page" accent="is made" meta="Measured live">
      <div className="grid gap-12 lg:grid-cols-12">
        <Reveal className="space-y-5 text-lg text-pretty text-muted lg:col-span-5">
          <p>
            <strong className="font-semibold text-fg">Built like an app.</strong> Next.js, React and Tailwind CSS,
            exported as plain static files, so it loads from any CDN with no server behind it. Motion handles the
            springs; everything else is CSS.
          </p>
          <p>
            <strong className="font-semibold text-fg">Deep Navy × Liquid Glass.</strong> One teal action color and a
            gradient that runs iOS blue → Flutter cyan → Android green. Switch the theme and the numbers on the right
            follow.
          </p>
          <p>
            <strong className="font-semibold text-fg">Nothing watching.</strong> No trackers, no cookies, and every
            animation respects your &ldquo;reduce motion&rdquo; setting.
          </p>
        </Reveal>
        <Reveal delay={0.08} className="lg:col-span-7">
          <LiveStats builtOn={builtOn} />
        </Reveal>
      </div>
    </Section>
  );
}
