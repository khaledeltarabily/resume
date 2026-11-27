import { ArrowUpRight } from "lucide-react";
import { AppStoreIcon, GooglePlayIcon } from "@/components/icons/platform-icon";
import { SocialIcon } from "@/components/icons/social-icon";
import { cn } from "@/lib/utils";
import type { StoreLinks } from "@/types/resume";

const BASE =
  "group inline-flex h-12 items-center gap-3 rounded-2xl px-4 text-left transition-[translate,scale,box-shadow,border-color,background-color] duration-200 ease-out select-none hover:-translate-y-0.5 active:scale-[0.97]";

function StoreButton({
  href,
  icon,
  overline,
  label,
  appName,
  primary,
}: {
  href: string;
  icon: React.ReactNode;
  overline: string;
  label: string;
  appName: string;
  primary?: boolean;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        BASE,
        primary
          ? "bg-fg text-bg shadow-[inset_0_1px_0_rgb(255_255_255/0.2),0_8px_24px_-10px_var(--brand,var(--accent))] hover:shadow-[inset_0_1px_0_rgb(255_255_255/0.2),0_12px_32px_-10px_var(--brand,var(--accent))]"
          : "glass border border-border text-fg hover:border-fg/20",
      )}
    >
      {icon}
      <span className="flex flex-col leading-none">
        <span className="text-[10px] tracking-wide opacity-70">{overline}</span>
        <span className="mt-1 text-sm font-semibold tracking-tight">{label}</span>
      </span>
      <span className="sr-only">: {appName} (opens in a new tab)</span>
    </a>
  );
}

/** App Store / Google Play / website buttons for a project. Renders nothing without links. */
export function StoreButtons({
  links,
  appName,
  className,
}: {
  links: StoreLinks;
  appName: string;
  className?: string;
}) {
  const { appStore, playStore, website, source } = links;
  if (!appStore && !playStore && !website && !source) return null;

  return (
    <div className={cn("flex flex-wrap items-center gap-3", className)}>
      {appStore && (
        <StoreButton
          href={appStore}
          icon={<AppStoreIcon className="size-5" />}
          overline="Download on the"
          label="App Store"
          appName={appName}
          primary
        />
      )}
      {playStore && (
        <StoreButton
          href={playStore}
          icon={<GooglePlayIcon className="size-5" />}
          overline="Get it on"
          label="Google Play"
          appName={appName}
          primary={!appStore}
        />
      )}
      {website && (
        <a
          href={website}
          target="_blank"
          rel="noopener noreferrer"
          className="group inline-flex h-12 items-center gap-1.5 rounded-2xl px-3 text-sm text-muted transition-colors duration-200 hover:text-fg"
        >
          Website
          <ArrowUpRight className="size-4 transition-transform duration-200 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </a>
      )}
      {source && (
        <a
          href={source}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-12 items-center gap-1.5 rounded-2xl px-3 text-sm text-muted transition-colors duration-200 hover:text-fg"
        >
          <SocialIcon platform="github" className="size-4" />
          Source
        </a>
      )}
    </div>
  );
}
