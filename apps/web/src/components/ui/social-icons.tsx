import { type SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

export function InstagramIcon({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...props}>
      <defs>
        <linearGradient id="ig-gradient" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#feda75" />
          <stop offset="25%" stopColor="#fa7e1e" />
          <stop offset="50%" stopColor="#d62976" />
          <stop offset="75%" stopColor="#962fbf" />
          <stop offset="100%" stopColor="#4f5bd5" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="20" height="20" rx="5" fill="url(#ig-gradient)" />
      <circle cx="12" cy="12" r="4.5" fill="none" stroke="white" strokeWidth="1.5" />
      <circle cx="17.5" cy="6.5" r="1.2" fill="white" />
    </svg>
  );
}

export function TwitterIcon({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...props}>
      <path
        d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"
        fill="currentColor"
      />
    </svg>
  );
}

export function TikTokIcon({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...props}>
      <path
        d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1 0-5.78 2.92 2.92 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 3 15.57 6.33 6.33 0 0 0 9.37 22a6.33 6.33 0 0 0 6.38-6.22V9.4a8.16 8.16 0 0 0 3.84.96V7.04a4.85 4.85 0 0 1-3.84-1.63z"
        fill="currentColor"
      />
    </svg>
  );
}

export function YouTubeIcon({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...props}>
      <path
        d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814z"
        fill="#FF0000"
      />
      <path d="M9.545 15.568V8.432L15.818 12z" fill="#FFFFFF" />
    </svg>
  );
}

export function FacebookIcon({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...props}>
      <path
        d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"
        fill="#1877F2"
      />
      <path
        d="M16.671 15.543l.532-3.47h-3.283V9.824c0-.95.466-1.874 1.956-1.874h1.514V5.027s-1.374-.235-2.686-.235c-2.741 0-4.533 1.662-4.533 4.669v2.586H7.078v3.47h3.047v8.385a12.09 12.09 0 0 0 3.75 0v-8.385h2.796z"
        fill="white"
      />
    </svg>
  );
}

const SOCIAL_ICONS: Record<string, React.ComponentType<IconProps>> = {
  INSTAGRAM: InstagramIcon,
  TWITTER: TwitterIcon,
  TIKTOK: TikTokIcon,
  YOUTUBE: YouTubeIcon,
  FACEBOOK: FacebookIcon,
};

const PLATFORM_BG_COLORS: Record<string, string> = {
  INSTAGRAM: "bg-gradient-to-br from-purple-500 via-pink-500 to-orange-400",
  TWITTER: "bg-black dark:bg-white",
  TIKTOK: "bg-black",
  YOUTUBE: "bg-red-600",
  FACEBOOK: "bg-[#1877F2]",
};

export function SocialIcon({
  platform,
  className = "h-6 w-6",
  ...props
}: IconProps & { platform: string }) {
  const Icon = SOCIAL_ICONS[platform];
  if (!Icon) return null;
  return <Icon className={className} {...props} />;
}

export function SocialIconBox({
  platform,
  size = "md",
  className,
}: {
  platform: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const Icon = SOCIAL_ICONS[platform];
  const bgClass = PLATFORM_BG_COLORS[platform] || "bg-neutral-100 dark:bg-neutral-800";
  const sizeClasses = {
    sm: "h-8 w-8",
    md: "h-10 w-10",
    lg: "h-14 w-14",
  };
  const iconSizes = {
    sm: "h-4 w-4",
    md: "h-5 w-5",
    lg: "h-7 w-7",
  };

  if (!Icon) return null;

  return (
    <div
      className={cn(
        "rounded-xl flex items-center justify-center shrink-0",
        bgClass,
        sizeClasses[size],
        className
      )}
    >
      <Icon className={cn(iconSizes[size], size === "lg" ? "text-white" : "text-white")} />
    </div>
  );
}

function cn(...classes: (string | undefined | false | null)[]) {
  return classes.filter(Boolean).join(" ");
}
