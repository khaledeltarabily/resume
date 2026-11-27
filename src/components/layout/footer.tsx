import { ArrowUp } from "lucide-react";
import { SECTION_IDS } from "@/config/navigation";
import { Container } from "@/components/ui/container";

export function Footer({ name }: { name: string }) {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border py-10">
      <Container className="flex flex-col items-center justify-between gap-4 text-sm text-subtle sm:flex-row">
        <p>
          © {year} {name}. Crafted with the same care as my apps.
        </p>
        <a
          href={`#${SECTION_IDS.home}`}
          className="group inline-flex items-center gap-2 transition-colors hover:text-fg"
        >
          Back to top
          <ArrowUp className="size-4 transition-transform group-hover:-translate-y-0.5" />
        </a>
      </Container>
    </footer>
  );
}
