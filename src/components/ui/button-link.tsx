import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost";

const VARIANTS: Record<Variant, string> = {
  primary:
    "bg-fg text-bg shadow-[0_8px_30px_-8px] shadow-accent/50 hover:shadow-accent/70 hover:-translate-y-0.5",
  secondary:
    "border border-border bg-card backdrop-blur-md hover:border-fg/20 hover:-translate-y-0.5",
  ghost: "text-muted hover:text-fg",
};

interface ButtonLinkProps extends React.ComponentProps<"a"> {
  variant?: Variant;
  /** Opens in a new tab with safe `rel` attributes. */
  external?: boolean;
}

export function ButtonLink({
  variant = "primary",
  external = false,
  className,
  ...props
}: ButtonLinkProps) {
  return (
    <a
      className={cn(
        "group inline-flex h-11 items-center justify-center gap-2 rounded-full px-6 text-sm font-medium transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
        VARIANTS[variant],
        className,
      )}
      {...(external && { target: "_blank", rel: "noopener noreferrer" })}
      {...props}
    />
  );
}
