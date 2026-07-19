export const platformColors: Record<string, string> = {
  INSTAGRAM: "bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-300",
  TWITTER: "bg-sky-100 text-sky-700 dark:bg-sky-900/30 dark:text-sky-300",
  TIKTOK: "bg-neutral-100 text-neutral-700 dark:bg-neutral-700 dark:text-neutral-200",
  YOUTUBE: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300",
  FACEBOOK: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
};

export const statusVariant: Record<string, "success" | "warning" | "danger" | "info" | "default"> = {
  ACTIVE: "success",
  PAUSED: "warning",
  COMPLETED: "info",
  DRAFT: "default",
  CANCELLED: "danger",
  SUBMITTED: "info",
  APPROVED: "success",
  REJECTED: "danger",
  CLAIMED: "warning",
  AVAILABLE: "success",
  TIMEOUT: "danger",
  PENDING: "warning",
  IN_PROGRESS: "info",
  FAILED: "danger",
};

export const tierColors: Record<string, string> = {
  SUS: "bg-neutral-100 text-neutral-700 dark:bg-neutral-700 dark:text-neutral-200",
  BASIC: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
  VERIFIED: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300",
  PREMIUM: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300",
};

export const navigation = {
  main: [
    { label: "Dashboard", href: "/dashboard", icon: "LayoutDashboard" },
    { label: "Campaigns", href: "/campaigns", icon: "Megaphone" },
    { label: "Tasks", href: "/tasks", icon: "CheckSquare" },
    { label: "Analytics", href: "/analytics", icon: "BarChart3" },
  ],
  secondary: [
    { label: "Settings", href: "/settings", icon: "Settings" },
    { label: "Help", href: "/help", icon: "HelpCircle" },
  ],
} as const;

export const campaignStatusFlow: Record<string, string[]> = {
  DRAFT: ["ACTIVE", "CANCELLED"],
  ACTIVE: ["PAUSED", "COMPLETED", "CANCELLED"],
  PAUSED: ["ACTIVE", "CANCELLED"],
  COMPLETED: [],
  CANCELLED: [],
};

export const taskStatusFlow: Record<string, string[]> = {
  AVAILABLE: ["CLAIMED"],
  CLAIMED: ["SUBMITTED", "TIMEOUT"],
  SUBMITTED: ["APPROVED", "REJECTED"],
  APPROVED: [],
  REJECTED: ["AVAILABLE"],
  TIMEOUT: ["AVAILABLE"],
};

export const dateFormats = {
  short: "MMM d, yyyy",
  medium: "MMMM d, yyyy",
  long: "MMMM d, yyyy 'at' h:mm a",
  iso: "yyyy-MM-dd",
  time: "h:mm a",
  timeWithSeconds: "h:mm:ss a",
  relative: "relative",
} as const;

export const routes = {
  home: "/",
  login: "/login",
  dashboard: "/dashboard",
  owner: {
    dashboard: "/owner",
    campaigns: "/owner/campaigns",
    users: "/owner/users",
    withdrawals: "/owner/withdrawals",
  },
  customer: {
    dashboard: "/customer",
    campaigns: "/customer/campaigns",
    newCampaign: "/customer/campaigns/new",
    templates: "/customer/templates",
  },
  worker: {
    dashboard: "/worker",
    tasks: "/worker/tasks",
    myTasks: "/worker/my-tasks",
    wallet: "/worker/wallet",
  },
} as const;

export const currencies = [
  { code: "USD", symbol: "$", name: "US Dollar" },
  { code: "EUR", symbol: "€", name: "Euro" },
  { code: "GBP", symbol: "£", name: "British Pound" },
] as const;

export const platforms = [
  "INSTAGRAM",
  "TWITTER",
  "TIKTOK",
  "YOUTUBE",
  "FACEBOOK",
] as const;

export const emptyStateMessages = {
  noData: "No data found",
  noResults: "No results match your search",
  noCampaigns: "No campaigns yet",
  noTasks: "No tasks available",
  noUsers: "No users found",
} as const;
