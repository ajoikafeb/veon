"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/auth-context";
import {
  Zap,
  Shield,
  DollarSign,
  BarChart3,
  CheckCircle,
  Globe,
  ArrowRight,
  ChevronDown,
  Menu,
  X,
  Sparkles,
  TrendingUp,
  Users,
} from "lucide-react";
import {
  InstagramIcon,
  TwitterIcon,
  TikTokIcon,
  YouTubeIcon,
  FacebookIcon,
} from "@/components/ui/social-icons";
import { useState } from "react";

const EASE_OUT = [0.16, 1, 0.3, 1] as [number, number, number, number];

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, type: "tween" as const, duration: 0.5, ease: EASE_OUT },
  }),
};

const stagger = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.1 },
  },
};

const item = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { type: "tween" as const, duration: 0.5, ease: EASE_OUT } },
};

const FEATURES = [
  {
    icon: Zap,
    title: "Action-Based Campaigns",
    desc: "Choose from 30+ social media actions — likes, follows, comments, shares, and more. Pay only for completed actions.",
    color: "text-primary-500",
    bg: "bg-primary-50/80 dark:bg-primary-900/20",
  },
  {
    icon: Shield,
    title: "Trust System",
    desc: "Multi-tier identity verification ensures every worker is real. Build reputation through quality work over time.",
    color: "text-success-500",
    bg: "bg-success-50/80 dark:bg-success-900/20",
  },
  {
    icon: DollarSign,
    title: "Instant Payments",
    desc: "USDC-based settlement with instant payout release. No waiting periods, no hidden processing fees.",
    color: "text-warning-500",
    bg: "bg-warning-50/80 dark:bg-warning-900/20",
  },
  {
    icon: BarChart3,
    title: "Real-Time Analytics",
    desc: "Track campaign performance live. Monitor completion rates, worker quality, and ROI as it happens.",
    color: "text-info-500",
    bg: "bg-info-50/80 dark:bg-info-900/20",
  },
  {
    icon: CheckCircle,
    title: "Quality Assurance",
    desc: "Proof verification and review system. Only approve work that meets your standards, every time.",
    color: "text-accent-500",
    bg: "bg-accent-50/80 dark:bg-accent-900/20",
  },
  {
    icon: Globe,
    title: "Multi-Platform",
    desc: "Instagram, Twitter, TikTok, YouTube, Facebook. One platform to manage all your social engagement.",
    color: "text-pink-500",
    bg: "bg-pink-50/80 dark:bg-pink-900/20",
  },
];

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Create a Campaign",
    desc: "Set your goals, choose target platforms and actions, define your budget, and launch in minutes.",
    icon: Sparkles,
  },
  {
    step: "02",
    title: "Workers Complete Tasks",
    desc: "Verified workers discover your campaign, claim tasks, and perform authentic engagement actions.",
    icon: Users,
  },
  {
    step: "03",
    title: "Review & Pay",
    desc: "Review submitted proofs, approve quality work, and release payment instantly — all from one dashboard.",
    icon: TrendingUp,
  },
];

const PLATFORMS = [
  { name: "Instagram", icon: InstagramIcon },
  { name: "Twitter", icon: TwitterIcon },
  { name: "TikTok", icon: TikTokIcon },
  { name: "YouTube", icon: YouTubeIcon },
  { name: "Facebook", icon: FacebookIcon },
];

const NAV_LINKS = [
  { label: "How It Works", href: "#how-it-works" },
  { label: "Features", href: "#features" },
  { label: "Platforms", href: "#platforms" },
];

const FOOTER_LINKS = {
  Product: ["Campaigns", "Pricing", "Integrations", "API"],
  Company: ["About", "Blog", "Careers", "Press"],
  Legal: ["Cookie Policy"],
  Support: ["Docs", "Contact", "Status", "FAQ"],
};

export default function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-white dark:bg-neutral-950 overflow-x-hidden">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/70 dark:bg-neutral-950/70 backdrop-blur-xl border-b border-neutral-100/60 dark:border-neutral-900/60">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center shadow-glow/20 group-hover:shadow-glow/40 transition-shadow duration-300">
                <span className="text-white font-bold text-sm">V</span>
              </div>
              <span className="font-bold text-lg text-neutral-900 dark:text-white tracking-tight">
                Veon
              </span>
            </Link>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-8">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="text-sm text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white transition-colors duration-200"
                >
                  {link.label}
                </a>
              ))}
            </div>

            <div className="hidden md:flex items-center gap-3">
              {user ? (
                <Link href={`/${user.role.toLowerCase()}`}>
                  <Button variant="primary" size="sm" glow>
                    Dashboard
                  </Button>
                </Link>
              ) : (
                <>
                  <Link href="/login">
                    <Button variant="ghost" size="sm">
                      Log in
                    </Button>
                  </Link>
                  <Link href="/login">
                    <Button size="sm" glow>
                      Get Started
                    </Button>
                  </Link>
                </>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 text-neutral-500 hover:text-neutral-900 dark:hover:text-white cursor-pointer rounded-lg hover:bg-neutral-100/60 dark:hover:bg-neutral-800/40 transition-all duration-200"
              aria-label="Toggle menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>

          {/* Mobile Menu */}
          {mobileMenuOpen && (
            <div className="md:hidden py-4 border-t border-neutral-100/60 dark:border-neutral-900/60 animate-slide-down">
              <div className="flex flex-col gap-2">
                {NAV_LINKS.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="px-3 py-2 text-sm text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-50/80 dark:hover:bg-neutral-900/60 rounded-xl transition-all duration-200"
                  >
                    {link.label}
                  </a>
                ))}
                <div className="pt-2 flex flex-col gap-2">
                  {user ? (
                    <Link href={`/${user.role.toLowerCase()}`}>
                      <Button className="w-full" size="sm" glow>
                        Dashboard
                      </Button>
                    </Link>
                  ) : (
                    <>
                      <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
                        <Button variant="outline" className="w-full" size="sm">
                          Log in
                        </Button>
                      </Link>
                      <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
                        <Button className="w-full" size="sm" glow>
                          Get Started
                        </Button>
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden pt-24 lg:pt-32 pb-20 lg:pb-28 px-6 lg:px-8">
        {/* Gradient Mesh Background */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[800px] opacity-30 dark:opacity-15 pointer-events-none">
            <div className="absolute inset-0 bg-gradient-to-br from-primary-400/30 via-accent-500/15 to-transparent rounded-full blur-3xl" />
            <div className="absolute top-20 right-10 w-96 h-96 bg-accent-400/20 rounded-full blur-3xl" />
            <div className="absolute bottom-10 left-10 w-80 h-80 bg-info-400/15 rounded-full blur-3xl" />
          </div>
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-white dark:to-neutral-950" />
        </div>

        <div className="max-w-7xl mx-auto">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={stagger}
            className="max-w-4xl mx-auto text-center"
          >
            <motion.div variants={item} className="inline-flex items-center gap-1.5 bg-primary-50/80 dark:bg-primary-950/50 text-primary-600 dark:text-primary-400 rounded-full px-4 py-1.5 text-sm font-medium mb-8 border border-primary-200/40 dark:border-primary-800/40 backdrop-blur-sm">
              <Zap className="h-3.5 w-3.5" />
              The trust-based social engagement marketplace
            </motion.div>
            <motion.h1 variants={item} className="text-4xl lg:text-6xl xl:text-7xl font-bold text-neutral-900 dark:text-white leading-[1.08] tracking-tight text-balance">
              The Social Engagement Marketplace{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-500 via-accent-500 to-primary-600">
                Built on Trust
              </span>
            </motion.h1>
            <motion.p variants={item} className="mt-6 text-lg lg:text-xl text-neutral-500 dark:text-neutral-400 max-w-2xl mx-auto leading-relaxed">
              Connect brands with verified workers for authentic social media
              engagement. Transparent, fast, and reliable.
            </motion.p>
            <motion.div variants={item} className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/login">
                <Button size="lg" className="gap-2 shadow-glow/30 hover:shadow-glow-lg/40 transition-shadow duration-300">
                  Get Started
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <a href="#how-it-works">
                <Button size="lg" variant="outline" className="gap-2">
                  How It Works
                  <ChevronDown className="h-4 w-4" />
                </Button>
              </a>
            </motion.div>
            <motion.p variants={item} className="mt-8 text-sm text-neutral-400 dark:text-neutral-500">
              Trusted by 10,000+ users worldwide &middot; No credit card required
            </motion.p>
          </motion.div>
        </div>
      </section>

      {/* How It Works */}
      <section
        id="how-it-works"
        className="py-20 lg:py-28 px-6 lg:px-8 relative"
      >
        <div className="absolute inset-0 bg-neutral-50/80 dark:bg-neutral-900/30 -z-10" />
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={stagger}
            className="text-center mb-16"
          >
            <motion.h2 variants={item} className="text-3xl lg:text-4xl font-bold text-neutral-900 dark:text-white tracking-tight">
              How It Works
            </motion.h2>
            <motion.p variants={item} className="mt-4 text-neutral-500 dark:text-neutral-400 max-w-lg mx-auto">
              Three simple steps to launch your campaign and get results.
            </motion.p>
          </motion.div>
          <div className="grid md:grid-cols-3 gap-8 lg:gap-12">
            {HOW_IT_WORKS.map((stepItem, i) => (
              <motion.div
                key={stepItem.step}
                custom={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-50px" }}
                variants={fadeUp}
                className="relative group"
              >
                <div className="veon-card p-8 h-full">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center shadow-glow/20 group-hover:shadow-glow/40 transition-shadow duration-300">
                      <stepItem.icon className="h-6 w-6 text-white" />
                    </div>
                    <div className="text-4xl font-bold text-primary-200/60 dark:text-primary-900/30 leading-none">
                      {stepItem.step}
                    </div>
                  </div>
                  <h3 className="text-xl font-semibold text-neutral-900 dark:text-white mb-3">
                    {stepItem.title}
                  </h3>
                  <p className="text-neutral-500 dark:text-neutral-400 leading-relaxed">
                    {stepItem.desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 lg:py-28 px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={stagger}
            className="text-center mb-16"
          >
            <motion.h2 variants={item} className="text-3xl lg:text-4xl font-bold text-neutral-900 dark:text-white tracking-tight">
              Everything you need to grow
            </motion.h2>
            <motion.p variants={item} className="mt-4 text-neutral-500 dark:text-neutral-400 max-w-lg mx-auto">
              Powerful features designed for brands and workers alike.
            </motion.p>
          </motion.div>
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            variants={stagger}
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={feature.title}
                  variants={item}
                  className="group veon-card p-6 hover:shadow-glow/10 hover:border-primary-500/20 dark:hover:border-primary-500/15 transition-all duration-300"
                >
                  <div className={cn("h-10 w-10 rounded-xl flex items-center justify-center mb-4 transition-all duration-300 group-hover:scale-110", feature.bg)}>
                    <Icon className={cn("h-5 w-5", feature.color)} />
                  </div>
                  <h3 className="text-base font-semibold text-neutral-900 dark:text-white mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed">
                    {feature.desc}
                  </p>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* Platforms */}
      <section
        id="platforms"
        className="py-20 lg:py-28 px-6 lg:px-8 relative"
      >
        <div className="absolute inset-0 bg-neutral-50/80 dark:bg-neutral-900/30 -z-10" />
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={stagger}
            className="text-center mb-16"
          >
            <motion.h2 variants={item} className="text-3xl lg:text-4xl font-bold text-neutral-900 dark:text-white tracking-tight">
              Support for all major platforms
            </motion.h2>
            <motion.p variants={item} className="mt-4 text-neutral-500 dark:text-neutral-400 max-w-lg mx-auto">
              Run campaigns across every major social network from one place.
            </motion.p>
          </motion.div>
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            variants={stagger}
            className="grid grid-cols-3 md:grid-cols-5 gap-4"
          >
            {PLATFORMS.map((platform) => {
              const Icon = platform.icon;
              return (
                <motion.div
                  key={platform.name}
                  variants={item}
                  whileHover={{ y: -4, transition: { type: "spring" as const, stiffness: 300, damping: 20 } }}
                  className="flex flex-col items-center gap-3 p-8 rounded-2xl bg-white dark:bg-neutral-900/50 border border-neutral-100/60 dark:border-neutral-800/60 hover:border-neutral-200 dark:hover:border-neutral-700/60 hover:shadow-premium-lg transition-all duration-300 cursor-default"
                >
                  <div className="h-12 w-12 rounded-full flex items-center justify-center">
                    <Icon className="h-12 w-12" />
                  </div>
                  <span className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
                    {platform.name}
                  </span>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-20 lg:py-28 px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={stagger}
            className="grid md:grid-cols-3 gap-12 md:gap-8 text-center"
          >
            {[
              { value: "50K+", label: "Campaigns completed" },
              { value: "500K+", label: "Tasks verified" },
              { value: "$2M+", label: "Total paid out" },
            ].map((stat) => (
              <motion.div key={stat.label} variants={item}>
                <p className="text-4xl lg:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-primary-500 to-accent-500 tracking-tight">
                  {stat.value}
                </p>
                <p className="mt-2 text-sm text-neutral-500 dark:text-neutral-400">
                  {stat.label}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 lg:py-28 px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="relative p-10 lg:p-16 rounded-3xl bg-gradient-to-br from-primary-600 via-primary-700 to-accent-800 overflow-hidden shadow-2xl"
          >
            {/* Decorative elements */}
            <div className="absolute inset-0 opacity-10">
              <div className="absolute top-0 left-0 w-96 h-96 bg-white rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
              <div className="absolute bottom-0 right-0 w-80 h-80 bg-white rounded-full blur-3xl translate-x-1/3 translate-y-1/3" />
            </div>
            <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent pointer-events-none" />

            <div className="relative">
              <h2 className="text-3xl lg:text-4xl font-bold text-white tracking-tight mb-4">
                Ready to grow your social presence?
              </h2>
              <p className="text-primary-100/80 max-w-md mx-auto mb-10 text-lg">
                Join thousands of businesses and workers already on Veon.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link href="/login?role=customer">
                  <Button
                    size="lg"
                    className="gap-2 bg-white text-primary-700 hover:bg-primary-50 shadow-lg hover:shadow-xl transition-all duration-300"
                  >
                    Start as Customer
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/login?role=worker">
                  <Button
                    size="lg"
                    variant="outline"
                    className="gap-2 border-white/20 text-white hover:bg-white/10"
                  >
                    Start as Worker
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-neutral-100/60 dark:border-neutral-900/60">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-16">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
            <div className="col-span-2">
              <Link href="/" className="flex items-center gap-2.5 mb-4">
                <div className="h-7 w-7 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
                  <span className="text-white font-bold text-xs">V</span>
                </div>
                <span className="font-bold text-base text-neutral-900 dark:text-white">
                  Veon
                </span>
              </Link>
              <p className="text-sm text-neutral-400 dark:text-neutral-500 max-w-xs leading-relaxed">
                The trust-based social engagement marketplace connecting brands
                with verified workers for authentic social media engagement.
              </p>
            </div>
            {Object.entries(FOOTER_LINKS).map(([category, links]) => (
              <div key={category}>
                <h4 className="text-xs font-semibold text-neutral-500 dark:text-neutral-400 uppercase tracking-wider mb-4">
                  {category}
                </h4>
                <ul className="space-y-3">
                  {links.map((link) => (
                    <li key={link}>
                      <a
                        href="#"
                        aria-disabled="true"
                        className="text-sm text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white transition-colors duration-200"
                      >
                        {link}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="mt-12 pt-8 border-t border-neutral-100/60 dark:border-neutral-900/60 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-xs text-neutral-400 dark:text-neutral-500">
              &copy; 2026 Veon. All rights reserved.
            </p>
            <div className="flex items-center gap-6">
              <a
                href="#"
                aria-disabled="true"
                className="text-xs text-neutral-400 dark:text-neutral-500 hover:text-neutral-600 dark:hover:text-neutral-300 transition-colors duration-200"
              >
                Privacy
              </a>
              <a
                href="#"
                aria-disabled="true"
                className="text-xs text-neutral-400 dark:text-neutral-500 hover:text-neutral-600 dark:hover:text-neutral-300 transition-colors duration-200"
              >
                Terms
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

function cn(...classes: (string | boolean | undefined | null)[]) {
  return classes.filter(Boolean).join(" ");
}
