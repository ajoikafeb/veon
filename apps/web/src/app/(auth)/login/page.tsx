"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { useAuth } from "@/contexts/auth-context";
import {
  DollarSign,
  BadgeCheck,
  ArrowRight,
  Sparkles,
} from "lucide-react";

const DEMO_ACCOUNTS = [
  {
    email: "worker@example.com",
    role: "Worker",
    icon: "W",
    desc: "Browse tasks & complete actions",
    color: "from-primary-500 to-accent-500",
  },
  {
    email: "customer@example.com",
    role: "Customer",
    icon: "C",
    desc: "Create campaigns & manage budget",
    color: "from-success-500 to-emerald-500",
  },
  {
    email: "admin@platform.com",
    role: "Admin",
    icon: "A",
    desc: "Manage platform & users",
    color: "from-warning-500 to-orange-500",
  },
];

const VALUE_PROPS = [
  {
    icon: BadgeCheck,
    title: "Verified Workers",
    desc: "Identity-verified professionals you can trust",
  },
  {
    icon: DollarSign,
    title: "Transparent Pricing",
    desc: "Clear costs with no hidden fees",
  },
  {
    icon: Sparkles,
    title: "Instant Payouts",
    desc: "USDC-based settlement in seconds",
  },
];

const EASE_OUT = [0.16, 1, 0.3, 1] as [number, number, number, number];

const stagger = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.2 },
  },
};

const item = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { type: "tween" as const, duration: 0.5, ease: EASE_OUT } },
};

export default function LoginPage() {
  const [loading, setLoading] = useState(false);
  const { devLogin } = useAuth();
  const { addToast } = useToast();
  const router = useRouter();

  const handleGoogleLogin = () => {
    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "";
    const redirectUri = `${window.location.origin}/callback`;
    const scope = "email profile";
    window.location.href = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&redirect_uri=${redirectUri}&response_type=code&scope=${scope}&access_type=offline`;
  };

  const handleDevLogin = async (email: string) => {
    setLoading(true);
    try {
      await devLogin(email);
      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        const user = JSON.parse(storedUser);
        router.push(`/${user.role.toLowerCase()}`);
      }
    } catch {
      addToast({ type: "error", title: "Login failed", message: "Please try again." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Panel - Branding */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-gradient-to-br from-primary-600 via-primary-700 to-accent-800 items-center justify-center p-8 lg:p-12">
        {/* Decorative elements */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-96 h-96 bg-white rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
          <div className="absolute bottom-0 right-0 w-80 h-80 bg-white rounded-full blur-3xl translate-x-1/3 translate-y-1/3" />
          <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-accent-300 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent pointer-events-none" />

        <motion.div
          initial="hidden"
          animate="visible"
          variants={stagger}
          className="relative max-w-lg text-white"
        >
          <motion.div variants={item} className="flex items-center gap-3 mb-10">
            <div className="h-10 w-10 rounded-xl bg-white/15 backdrop-blur-sm flex items-center justify-center ring-1 ring-white/20">
              <span className="text-white font-bold text-lg">V</span>
            </div>
            <span className="font-bold text-2xl tracking-tight">Veon</span>
          </motion.div>

          <motion.h1 variants={item} className="text-4xl font-bold leading-[1.15] mb-4 text-balance">
            The trust-based social engagement marketplace
          </motion.h1>
          <motion.p variants={item} className="text-primary-100/80 text-lg mb-12 max-w-md">
            Connect brands with verified workers for authentic social media
            engagement. Transparent, fast, and reliable.
          </motion.p>

          <motion.div variants={item} className="space-y-6">
            {VALUE_PROPS.map((prop) => {
              const Icon = prop.icon;
              return (
                <div key={prop.title} className="flex items-start gap-4 group">
                  <div className="h-10 w-10 rounded-xl bg-white/10 backdrop-blur-sm flex items-center justify-center shrink-0 ring-1 ring-white/10 group-hover:bg-white/15 transition-all duration-300 group-hover:scale-105">
                    <Icon className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <div className="font-semibold text-base">{prop.title}</div>
                    <div className="text-primary-200/70 text-sm mt-0.5">
                      {prop.desc}
                    </div>
                  </div>
                </div>
              );
            })}
          </motion.div>

          <motion.div variants={item} className="mt-16 pt-8 border-t border-white/10">
            <div className="flex items-center gap-4">
              <div className="flex -space-x-2">
                {[...Array(4)].map((_, i) => (
                  <div
                    key={i}
                    className="h-8 w-8 rounded-full bg-white/20 ring-2 ring-primary-700"
                  />
                ))}
              </div>
              <div>
                <div className="text-sm font-medium text-white/90">
                  Trusted by 10,000+ users
                </div>
                <div className="text-xs text-primary-200/60">
                  Join the growing community
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>

      {/* Right Panel - Form */}
      <div className="flex-1 flex items-center justify-center p-8 lg:p-12">
        <motion.div
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ type: "tween" as const, duration: 0.5, ease: EASE_OUT, delay: 0.1 }}
          className="w-full max-w-sm"
        >
          {/* Mobile Logo */}
          <div className="lg:hidden flex items-center gap-2.5 mb-10">
            <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center shadow-glow/20">
              <span className="text-white font-bold text-sm">V</span>
            </div>
            <span className="font-bold text-xl text-neutral-900 dark:text-white tracking-tight">
              Veon
            </span>
          </div>

          <div className="mb-8">
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-primary-600 dark:text-primary-400 bg-primary-50/80 dark:bg-primary-950/50 rounded-full px-3 py-1 mb-4 border border-primary-200/40 dark:border-primary-800/40 backdrop-blur-sm">
              <div className="h-1.5 w-1.5 rounded-full bg-primary-500 animate-pulse-slow" />
              Sign in to continue
            </div>
            <h2 className="text-2xl font-bold text-neutral-900 dark:text-white tracking-tight">
              Welcome back
            </h2>
          </div>

          {/* Google OAuth */}
          <Button
            onClick={handleGoogleLogin}
            loading={loading}
            variant="outline"
            size="lg"
            className="w-full gap-3"
          >
            <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            Continue with Google
          </Button>

          {/* Divider */}
          <div className="relative my-8">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-neutral-200/60 dark:border-neutral-800/60" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-white dark:bg-neutral-950 px-4 text-neutral-400 dark:text-neutral-500">
                or continue with email — coming soon
              </span>
            </div>
          </div>

          {/* Dev Quick Login */}
          {process.env.NODE_ENV === "development" && (
            <>
              <div className="relative my-8">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-dashed border-neutral-200/60 dark:border-neutral-800/60" />
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className="bg-white dark:bg-neutral-950 px-4 text-neutral-400 dark:text-neutral-500">
                    Dev Quick Login
                  </span>
                </div>
              </div>

              <div className="space-y-2.5">
                {DEMO_ACCOUNTS.map((acc) => (
                  <button
                    key={acc.email}
                    onClick={() => handleDevLogin(acc.email)}
                    disabled={loading}
                    className="w-full flex items-center gap-3 p-3 rounded-xl border border-neutral-200/60 dark:border-neutral-800/60 hover:border-neutral-300/60 dark:hover:border-neutral-700/60 hover:bg-neutral-50/80 dark:hover:bg-neutral-900/50 transition-all duration-200 text-left disabled:opacity-50 group cursor-pointer hover:shadow-premium"
                  >
                    <div
                      className={`h-9 w-9 rounded-xl bg-gradient-to-br ${acc.color} flex items-center justify-center shrink-0 shadow-sm`}
                    >
                      <span className="text-white font-bold text-sm">
                        {acc.icon}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-neutral-900 dark:text-white text-sm">
                        {acc.role}
                      </div>
                      <div className="text-xs text-neutral-400 dark:text-neutral-500 truncate">
                        {acc.desc}
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4 text-neutral-300 dark:text-neutral-600 group-hover:text-neutral-400 dark:group-hover:text-neutral-500 transition-colors duration-200 shrink-0 group-hover:translate-x-0.5 transition-transform" />
                  </button>
                ))}
              </div>
            </>
          )}

          {/* Terms */}
          <p className="mt-8 text-center text-xs text-neutral-400 dark:text-neutral-500 leading-relaxed">
            By signing in, you agree to our{" "}
            <span
              aria-disabled="true"
              className="text-neutral-400 dark:text-neutral-500 cursor-not-allowed"
            >
              Terms
            </span>{" "}
            and{" "}
            <span
              aria-disabled="true"
              className="text-neutral-400 dark:text-neutral-500 cursor-not-allowed"
            >
              Privacy Policy
            </span>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
