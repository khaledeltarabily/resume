import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost";

const VARIANTS: Record<Variant, string> = {
  primary:
    "bg-fg text-bg shadow-[inset_0_1px_0_rgb(255_255_255/0.2),0_8px_30px_-8px_var(--accent)] hover:shadow-[inset_0_1px_0_rgb(255_255_255/0.2),0_12px_40px_-8px_var(--accent)] hover:-translate-y-0.5",
  secondary:
    "border border-border bg-card backdrop-blur-md hover:border-fg/20 hover:bg-fg/[0.04] hover:-translate-y-0.5",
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
        // Exact properties only; `scale` on press gives instant "I heard you" feedback.
        "group inline-flex h-11 items-center justify-center gap-2 rounded-full px-6 text-sm font-medium transition-[translate,scale,box-shadow,border-color,background-color,color] duration-200 ease-out select-none active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
        VARIANTS[variant],
        className,
      )}
      {...(external && { target: "_blank", rel: "noopener noreferrer" })}
      {...props}
    />
  );
}
