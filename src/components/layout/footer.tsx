import { ArrowUp } from "lucide-react";
import { Container } from "@/components/ui/container";
import { SECTION_IDS } from "@/config/navigation";

export function Footer({ name, location, year }: { name: string; location: string; year: number }) {
  return (
    <footer className="border-t border-dashed border-fg/15 py-10">
      <Container className="flex flex-col gap-4 font-mono text-[11px] tracking-[0.16em] text-subtle uppercase sm:flex-row sm:items-center sm:justify-between">
        <p>
          © {year} {name}
        </p>
        <p>{location} · Designed &amp; built by hand</p>
        <a
          href={`#${SECTION_IDS.top}`}
          className="group inline-flex items-center gap-2 transition-colors duration-200 hover:text-fg"
        >
          Back to top
          <ArrowUp className="size-3.5 transition-transform duration-200 ease-out group-hover:-translate-y-0.5" />
        </a>
      </Container>
    </footer>
  );
}
