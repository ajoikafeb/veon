"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Toggle } from "@/components/ui/toggle";
import { Separator } from "@/components/ui/separator";
import { Tooltip } from "@/components/ui/tooltip";
import { get, post } from "@/lib/api";
import { cn, formatNumber } from "@/lib/utils";
import { toast } from "@/components/ui/toast";
import { platformColors } from "@/lib/constants";
import type { PlatformLibrary, PlatformAction } from "@/lib/actions";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  LayoutGrid,
  ListChecks,
  Settings2,
  Users,
  FileText,
  Eye,
  Send,
  AlertCircle,
  CheckCircle2,
  X,
  DollarSign,
  Globe,
  ShieldCheck,
  Link as LinkIcon,
  Monitor,
  Video,
  MessageSquare,
  Clock,
  Save,
  ArrowRight,
  Zap,
  Info,
} from "lucide-react";
import { SocialIconBox } from "@/components/ui/social-icons";

const DRAFT_KEY = "veon-campaign-draft";

const EASE_OUT = [0.16, 1, 0.3, 1] as [number, number, number, number];

const stepTransition = {
  initial: { opacity: 0, x: 20 },
  animate: { opacity: 1, x: 0, transition: { type: "tween" as const, duration: 0.35, ease: EASE_OUT } },
  exit: { opacity: 0, x: -20, transition: { type: "tween" as const, duration: 0.2, ease: EASE_OUT } },
};

const STEPS = [
  { num: 1, label: "Platform", icon: LayoutGrid },
  { num: 2, label: "Actions", icon: ListChecks },
  { num: 3, label: "Configure", icon: Settings2 },
  { num: 4, label: "Requirements", icon: Users },
  { num: 5, label: "Review", icon: Eye },
  { num: 6, label: "Publish", icon: Send },
] as const;

const DIFFICULTY_COLORS: Record<string, "success" | "warning" | "danger"> = {
  easy: "success",
  medium: "warning",
  hard: "danger",
};

interface ActionConfig {
  [actionId: string]: Record<string, string | number | string[]>;
}

interface WorkerRequirements {
  minTier: string;
  minReputation: number;
  countryCode: string;
  languageCode: string;
  trustedOnly: boolean;
}

interface CampaignSettings {
  name: string;
  description: string;
  rewardPerTask: number;
  workerNeeded: number;
  endDate: string;
  visibility: "public" | "private" | "invite_only";
  claimTimeoutHours: number;
  autoClose: boolean;
}

interface ValidationResult {
  valid: boolean;
  errors: { field: string; message: string }[];
}

interface CostBreakdown {
  rewardTotal: number;
  platformFee: number;
  totalRequired: number;
}

interface DraftState {
  selectedPlatformId: string | null;
  selectedActionIds: string[];
  actionConfigs: ActionConfig;
  workerReq: WorkerRequirements;
  settings: CampaignSettings;
  currentStep: number;
}

const defaultWorkerReq: WorkerRequirements = {
  minTier: "none",
  minReputation: 0,
  countryCode: "",
  languageCode: "",
  trustedOnly: false,
};

const defaultSettings: CampaignSettings = {
  name: "",
  description: "",
  rewardPerTask: 0,
  workerNeeded: 1,
  endDate: "",
  visibility: "public",
  claimTimeoutHours: 24,
  autoClose: false,
};

function loadDraft(): Partial<DraftState> | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveDraft(state: Partial<DraftState>) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(state));
  } catch {
    /* silent */
  }
}

function clearDraft() {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(DRAFT_KEY);
  } catch {
    /* silent */
  }
}

export default function NewCampaignPage() {
  const router = useRouter();

  const [platforms, setPlatforms] = useState<PlatformLibrary[]>([]);
  const [selectedPlatform, setSelectedPlatform] = useState<PlatformLibrary | null>(null);
  const [selectedActions, setSelectedActions] = useState<Set<string>>(new Set());
  const [actionConfigs, setActionConfigs] = useState<ActionConfig>({});
  const [expandedActions, setExpandedActions] = useState<Set<string>>(new Set());
  const [workerReq, setWorkerReq] = useState<WorkerRequirements>(defaultWorkerReq);
  const [settings, setSettings] = useState<CampaignSettings>(defaultSettings);
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [validationResult, setValidationResult] = useState<ValidationResult | null>(null);
  const [costBreakdown, setCostBreakdown] = useState<CostBreakdown | null>(null);
  const [recommendedReward, setRecommendedReward] = useState<number | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [draftRestored, setDraftRestored] = useState(false);

  useEffect(() => {
    const fetchPlatforms = async () => {
      try {
        const data = await get<PlatformLibrary[]>("/actions/library");
        setPlatforms(data);
        setLoading(false);
      } catch {
        setLoading(false);
      }
    };
    fetchPlatforms();
  }, []);

  useEffect(() => {
    if (platforms.length === 0 || draftRestored) return;
    const draft = loadDraft();
    if (draft) {
      if (draft.selectedPlatformId) {
        const found = platforms.find((p) => p.id === draft.selectedPlatformId);
        if (found) setSelectedPlatform(found);
      }
      if (draft.selectedActionIds) setSelectedActions(new Set(draft.selectedActionIds));
      if (draft.actionConfigs) setActionConfigs(draft.actionConfigs);
      if (draft.workerReq) setWorkerReq(draft.workerReq);
      if (draft.settings) setSettings(draft.settings);
      if (draft.currentStep) setCurrentStep(draft.currentStep);
      toast({ type: "info", title: "Draft restored", message: "Your previous campaign draft has been loaded." });
    }
    setDraftRestored(true);
  }, [platforms, draftRestored]);

  useEffect(() => {
    if (!draftRestored) return;
    saveDraft({
      selectedPlatformId: selectedPlatform?.id ?? null,
      selectedActionIds: Array.from(selectedActions),
      actionConfigs,
      workerReq,
      settings,
      currentStep,
    });
  }, [selectedPlatform, selectedActions, actionConfigs, workerReq, settings, currentStep, draftRestored]);

  useEffect(() => {
    if (!selectedPlatform) return;
    const fetchPlatformDetails = async () => {
      try {
        const data = await get<PlatformLibrary>(`/actions/library/${selectedPlatform.id}`);
        setPlatforms((prev) => prev.map((p) => (p.id === data.id ? data : p)));
        setSelectedPlatform(data);
      } catch {
        /* ignore */
      }
    };
    fetchPlatformDetails();
  }, [selectedPlatform?.id]);

  const handleSelectPlatform = useCallback((platform: PlatformLibrary) => {
    setSelectedPlatform(platform);
    setSelectedActions(new Set());
    setActionConfigs({});
    setErrors({});
  }, []);

  const handleToggleAction = useCallback((actionId: string) => {
    setSelectedActions((prev) => {
      const next = new Set(prev);
      if (next.has(actionId)) next.delete(actionId);
      else next.add(actionId);
      return next;
    });
  }, []);

  const handleSelectAllActions = useCallback(() => {
    if (!selectedPlatform) return;
    setSelectedActions(new Set(selectedPlatform.actions.map((a) => a.id)));
  }, [selectedPlatform]);

  const handleClearActions = useCallback(() => {
    setSelectedActions(new Set());
  }, []);

  const handleToggleExpand = useCallback((actionId: string) => {
    setExpandedActions((prev) => {
      const next = new Set(prev);
      if (next.has(actionId)) next.delete(actionId);
      else next.add(actionId);
      return next;
    });
  }, []);

  const toggleExpandAll = useCallback(() => {
    if (expandedActions.size === selectedActions.size) {
      setExpandedActions(new Set());
    } else {
      setExpandedActions(new Set(selectedActions));
    }
  }, [expandedActions.size, selectedActions]);

  const updateConfig = useCallback(
    (actionId: string, key: string, value: string | number | string[]) => {
      setActionConfigs((prev) => ({
        ...prev,
        [actionId]: { ...prev[actionId], [key]: value },
      }));
    },
    []
  );

  const updateSettings = useCallback(
    <K extends keyof CampaignSettings>(key: K, value: CampaignSettings[K]) => {
      setSettings((prev) => ({ ...prev, [key]: value }));
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    },
    []
  );

  const updateWorkerReq = useCallback(
    <K extends keyof WorkerRequirements>(key: K, value: WorkerRequirements[K]) => {
      setWorkerReq((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const selectedActionsList = useMemo(
    () =>
      selectedPlatform
        ? selectedPlatform.actions.filter((a) => selectedActions.has(a.id))
        : [],
    [selectedPlatform, selectedActions]
  );

  const calculateCost = useCallback(async () => {
    try {
      const result = await post<CostBreakdown>("/actions/cost", {
        rewardPerWorker: settings.rewardPerTask,
        workersNeeded: settings.workerNeeded,
      });
      setCostBreakdown(result);
    } catch {
      setCostBreakdown({
        rewardTotal: settings.rewardPerTask * settings.workerNeeded,
        platformFee: Math.round(settings.rewardPerTask * settings.workerNeeded * 0.1),
        totalRequired: Math.round(settings.rewardPerTask * settings.workerNeeded * 1.1),
      });
    }
  }, [settings.rewardPerTask, settings.workerNeeded]);

  useEffect(() => {
    if (settings.rewardPerTask > 0 && settings.workerNeeded > 0) {
      calculateCost();
    } else {
      setCostBreakdown(null);
    }
  }, [settings.rewardPerTask, settings.workerNeeded, calculateCost]);

  const fetchRecommendedReward = useCallback(async () => {
    try {
      const result = await post<{ recommendedReward: number }>("/actions/recommend-reward", {
        platform: selectedPlatform?.id,
        actionIds: selectedActionsList.map((a) => a.id),
      });
      setRecommendedReward(result.recommendedReward);
    } catch {
      setRecommendedReward(null);
    }
  }, [selectedActionsList, selectedPlatform]);

  useEffect(() => {
    if (selectedActionsList.length > 0) {
      fetchRecommendedReward();
    }
  }, [fetchRecommendedReward, selectedActionsList.length]);

  const maxRecommendedReward = useMemo(() => {
    if (selectedActionsList.length === 0) return 0;
    return Math.max(...selectedActionsList.map((a) => a.recommendedReward));
  }, [selectedActionsList]);

  const validateStep = useCallback(
    (step: number): boolean => {
      const newErrors: Record<string, string> = {};

      if (step === 1 && !selectedPlatform) {
        newErrors.platform = "Select a platform to continue";
      }
      if (step === 2 && selectedActions.size === 0) {
        newErrors.actions = "Select at least one action";
      }
      if (step === 4) {
        if (!settings.name.trim()) newErrors.name = "Campaign name is required";
        if (settings.rewardPerTask <= 0) newErrors.rewardPerTask = "Set a reward per task";
        if (settings.workerNeeded <= 0) newErrors.workerNeeded = "Need at least 1 worker";
      }

      setErrors(newErrors);
      return Object.keys(newErrors).length === 0;
    },
    [selectedPlatform, selectedActions.size, settings]
  );

  const goToStep = useCallback(
    (step: number) => {
      if (step > currentStep) {
        for (let s = currentStep; s < step; s++) {
          if (!validateStep(s)) return;
        }
      }
      setCurrentStep(step);
      setValidationResult(null);
    },
    [currentStep, validateStep]
  );

  const handleNext = useCallback(() => {
    if (validateStep(currentStep)) {
      setCurrentStep((prev) => Math.min(prev + 1, 6));
      setValidationResult(null);
    }
  }, [currentStep, validateStep]);

  const handleBack = useCallback(() => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
    setValidationResult(null);
  }, []);

  const handleValidate = useCallback(async () => {
    setSubmitting(true);
    try {
      const result = await post<ValidationResult>("/actions/validate", {
        platform: selectedPlatform?.id,
        actions: selectedActionsList.map((a) => ({
          actionId: a.id,
          config: actionConfigs[a.id] || {},
        })),
      });
      setValidationResult(result);
    } catch {
      setValidationResult({
        valid: false,
        errors: [{ field: "general", message: "Validation request failed. Please try again." }],
      });
    } finally {
      setSubmitting(false);
    }
  }, [selectedPlatform, selectedActionsList, actionConfigs]);

  const handlePublish = useCallback(async () => {
    setSubmitting(true);
    try {
      const campaign = await post<{ id: string }>("/campaigns", {
        name: settings.name,
        description: settings.description,
        platform: selectedPlatform?.id,
        actions: selectedActionsList.map((a) => ({
          actionId: a.id,
          config: actionConfigs[a.id] || {},
        })),
        rewardPerTask: settings.rewardPerTask,
        workerNeeded: settings.workerNeeded,
        minTier: workerReq.minTier !== "none" ? workerReq.minTier : undefined,
        visibility: settings.visibility,
        claimTimeoutHours: settings.claimTimeoutHours,
        autoClose: settings.autoClose,
      });
      await post(`/campaigns/${campaign.id}/publish`);
      clearDraft();
      router.push("/customer/campaigns");
    } catch {
      setValidationResult({
        valid: false,
        errors: [{ field: "general", message: "Failed to publish campaign. Please try again." }],
      });
    } finally {
      setSubmitting(false);
    }
  }, [selectedPlatform, selectedActionsList, actionConfigs, workerReq, settings, router]);

  const cost = costBreakdown || {
    rewardTotal: settings.rewardPerTask * settings.workerNeeded,
    platformFee: Math.round(settings.rewardPerTask * settings.workerNeeded * 0.1),
    totalRequired: Math.round(settings.rewardPerTask * settings.workerNeeded * 1.1),
  };

  const stepValidation: Record<number, boolean> = {
    1: !!selectedPlatform,
    2: selectedActions.size > 0,
    3: selectedActionsList.every((a) => {
      const config = actionConfigs[a.id] || {};
      return a.configFields
        .filter((f) => f.required)
        .every((f) => config[f.key] !== undefined && config[f.key] !== "");
    }),
    4: !!settings.name.trim() && settings.rewardPerTask > 0 && settings.workerNeeded > 0,
    5: true,
    6: true,
  };

  return (
    <>
      <PageHeader
        title="Create Campaign"
        description="Build a new engagement campaign step by step"
        breadcrumbs={[
          { label: "Campaigns", href: "/customer/campaigns" },
          { label: "New Campaign" },
        ]}
      />

      <div className="flex flex-col lg:flex-row gap-6">
        <div className="flex-1 min-w-0">
          <StepIndicator
            steps={STEPS}
            currentStep={currentStep}
            validation={stepValidation}
            onStepClick={goToStep}
          />

          <div className="transition-all duration-200">
            <Card padding="none" className="overflow-hidden">
              <div className="p-6 lg:p-8">
                <AnimatePresence mode="wait">
                  <motion.div key={currentStep} {...stepTransition}>
                {currentStep === 1 && (
                  <PlatformStep
                    platforms={platforms}
                    loading={loading}
                    selectedPlatform={selectedPlatform}
                    onSelect={handleSelectPlatform}
                    error={errors.platform}
                  />
                )}
                {currentStep === 2 && (
                  <ActionsStep
                    platform={selectedPlatform}
                    selectedActions={selectedActions}
                    onToggle={handleToggleAction}
                    onSelectAll={handleSelectAllActions}
                    onClear={handleClearActions}
                    onChangePlatform={() => setCurrentStep(1)}
                    error={errors.actions}
                  />
                )}
                {currentStep === 3 && (
                  <ConfigureStep
                    selectedActionsList={selectedActionsList}
                    actionConfigs={actionConfigs}
                    expandedActions={expandedActions}
                    onToggleExpand={handleToggleExpand}
                    onToggleExpandAll={toggleExpandAll}
                    onUpdateConfig={updateConfig}
                    errors={errors}
                  />
                )}
                {currentStep === 4 && (
                  <RequirementsStep
                    workerReq={workerReq}
                    settings={settings}
                    onUpdateWorkerReq={updateWorkerReq}
                    onUpdateSettings={updateSettings}
                    recommendedReward={recommendedReward}
                    maxRecommendedReward={maxRecommendedReward}
                    errors={errors}
                  />
                )}
                {currentStep === 5 && (
                  <ReviewStep
                    selectedPlatform={selectedPlatform}
                    selectedActionsList={selectedActionsList}
                    workerReq={workerReq}
                    settings={settings}
                    cost={cost}
                    actionConfigs={actionConfigs}
                  />
                )}
                {currentStep === 6 && (
                  <PublishStep
                    submitting={submitting}
                    validationResult={validationResult}
                    onValidate={handleValidate}
                    onPublish={handlePublish}
                    selectedPlatform={selectedPlatform}
                    selectedActionsList={selectedActionsList}
                    settings={settings}
                    cost={cost}
                  />
                )}
                  </motion.div>
                </AnimatePresence>
              </div>
            </Card>

            {currentStep < 6 && (
              <div className="flex items-center justify-between mt-6">
                <Button
                  variant="outline"
                  onClick={handleBack}
                  disabled={currentStep === 1}
                  className="gap-2"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Back
                </Button>
                <Button onClick={handleNext} disabled={!stepValidation[currentStep]} className="gap-2">
                  {currentStep === 5 ? "Continue to Publish" : "Continue"}
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            )}
          </div>
        </div>

        <div className="w-full lg:w-[320px] shrink-0">
          <div className="lg:sticky lg:top-6">
            <SummaryPanel
              selectedPlatform={selectedPlatform}
              selectedActionsList={selectedActionsList}
              settings={settings}
              cost={cost}
              currentStep={currentStep}
              totalSteps={STEPS.length}
              stepValidation={stepValidation}
            />
          </div>
        </div>
      </div>
    </>
  );
}

function StepIndicator({
  steps,
  currentStep,
  validation,
  onStepClick,
}: {
  steps: readonly { readonly num: number; readonly label: string; readonly icon: typeof LayoutGrid }[];
  currentStep: number;
  validation: Record<number, boolean>;
  onStepClick: (step: number) => void;
}) {
  return (
    <div className="mb-6 overflow-x-auto pb-2">
      <div className="flex items-center min-w-max">
        {steps.map((step, idx) => {
          const isCompleted = validation[step.num] && currentStep > step.num;
          const isCurrent = currentStep === step.num;
          const isClickable = step.num < currentStep;
          const Icon = step.icon;

          return (
            <div key={step.num} className="flex items-center">
              <motion.button
                onClick={() => isClickable && onStepClick(step.num)}
                disabled={!isClickable}
                whileHover={isClickable ? { scale: 1.02 } : undefined}
                whileTap={isClickable ? { scale: 0.98 } : undefined}
                className={cn(
                  "flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200",
                  isCurrent &&
                    "bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300",
                  isCompleted &&
                    "text-success-600 dark:text-success-400",
                  !isCurrent &&
                    !isCompleted &&
                    "text-neutral-400 dark:text-neutral-500",
                  isClickable && "cursor-pointer hover:bg-neutral-50 dark:hover:bg-neutral-800",
                  isCompleted && isClickable && "hover:bg-success-50 dark:hover:bg-success-900/20"
                )}
              >
                <div className="flex flex-col items-center">
                  <span className="sm:hidden text-[10px] text-neutral-400 mb-1">{step.label.slice(0, 4)}</span>
                  <span
                    className={cn(
                      "flex items-center justify-center h-6 w-6 rounded-full text-xs font-bold transition-all duration-200",
                      isCurrent &&
                        "bg-primary-600 text-white",
                      isCompleted &&
                        "bg-success-600 text-white",
                      !isCurrent &&
                        !isCompleted &&
                        "bg-neutral-200 dark:bg-neutral-700 text-neutral-500 dark:text-neutral-400"
                    )}
                  >
                    {isCompleted ? (
                      <Check className="h-3.5 w-3.5" />
                    ) : (
                      step.num
                    )}
                  </span>
                </div>
                <span className="hidden sm:inline">{step.label}</span>
              </motion.button>
              {idx < steps.length - 1 && (
                <div
                  className={cn(
                    "w-8 h-px mx-1 transition-colors duration-200",
                    currentStep > step.num
                      ? "bg-success-400 dark:bg-success-500"
                      : "bg-neutral-200 dark:bg-neutral-700"
                  )}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function PlatformStep({
  platforms,
  loading,
  selectedPlatform,
  onSelect,
  error,
}: {
  platforms: PlatformLibrary[];
  loading: boolean;
  selectedPlatform: PlatformLibrary | null;
  onSelect: (p: PlatformLibrary) => void;
  error?: string;
}) {
  return (
    <div>
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-neutral-900 dark:text-white">
          Choose a platform
        </h2>
        <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">
          Select where your engagement campaign will run
        </p>
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 gap-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-36 rounded-xl bg-neutral-100 dark:bg-neutral-800 animate-pulse"
            />
          ))}
        </div>
      ) : platforms.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-sm text-neutral-500 dark:text-neutral-400">No platforms available</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {platforms.map((platform, idx) => {
            const isSelected = selectedPlatform?.id === platform.id;
            return (
              <motion.button
                key={platform.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ type: "tween" as const, duration: 0.35, ease: EASE_OUT, delay: idx * 0.05 }}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                onClick={() => onSelect(platform)}
                aria-pressed={isSelected}
                className={cn(
                  "relative text-left rounded-xl border-2 p-5 transition-all duration-200",
                  "hover:shadow-md group",
                  isSelected
                    ? "border-primary-500 bg-primary-50/50 dark:bg-primary-900/10 ring-1 ring-primary-500/20"
                    : "border-neutral-200 dark:border-neutral-700 hover:border-neutral-300 dark:hover:border-neutral-600 bg-white dark:bg-neutral-900"
                )}
              >
                {isSelected && (
                  <div className="absolute top-3 right-3 h-6 w-6 rounded-full bg-primary-600 flex items-center justify-center">
                    <Check className="h-4 w-4 text-white" />
                  </div>
                )}
                <div className="flex items-center gap-4">
                  <SocialIconBox platform={platform.id} size="lg" />
                  <div className="min-w-0">
                    <h3 className="font-semibold text-neutral-900 dark:text-white text-base">
                      {platform.name}
                    </h3>
                    <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-0.5">
                      {platform.actions.length} action{platform.actions.length !== 1 ? "s" : ""} available
                    </p>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {platform.actions.slice(0, 3).map((action) => (
                    <Badge key={action.id} variant="default" size="sm">
                      {action.name}
                    </Badge>
                  ))}
                  {platform.actions.length > 3 && (
                    <Badge variant="default" size="sm">
                      +{platform.actions.length - 3}
                    </Badge>
                  )}
                </div>
              </motion.button>
            );
          })}
        </div>
      )}

      {error && (
        <p className="mt-3 text-sm text-danger-600 dark:text-danger-400 flex items-center gap-1.5">
          <AlertCircle className="h-4 w-4" />
          {error}
        </p>
      )}
    </div>
  );
}

function ActionsStep({
  platform,
  selectedActions,
  onToggle,
  onSelectAll,
  onClear,
  onChangePlatform,
  error,
}: {
  platform: PlatformLibrary | null;
  selectedActions: Set<string>;
  onToggle: (id: string) => void;
  onSelectAll: () => void;
  onClear: () => void;
  onChangePlatform: () => void;
  error?: string;
}) {
  if (!platform) return null;

  return (
    <div>
      <div className="flex items-start justify-between mb-6">
        <div>
          <h2 className="text-lg font-semibold text-neutral-900 dark:text-white">
            Select actions
          </h2>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">
            <span className="inline-flex items-center gap-1.5">
              <SocialIconBox platform={platform.id} size="sm" />
              {platform.name}
            </span>
            {" \u00B7 "} Choose what workers will do
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={onChangePlatform} className="text-neutral-500">
            Change Platform
          </Button>
          <Button variant="ghost" size="sm" onClick={onSelectAll}>
            Select All
          </Button>
          <Button variant="ghost" size="sm" onClick={onClear} className="text-neutral-500">
            Clear
          </Button>
        </div>
      </div>

      <div className="space-y-3">
        {platform.actions.map((action, idx) => {
          const isSelected = selectedActions.has(action.id);
          return (
            <motion.button
              key={action.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: "tween" as const, duration: 0.3, ease: EASE_OUT, delay: idx * 0.04 }}
              whileTap={{ scale: 0.995 }}
              onClick={() => onToggle(action.id)}
              className={cn(
                "w-full text-left rounded-xl border-2 p-5 transition-all duration-200",
                isSelected
                  ? "border-primary-500 bg-primary-50/50 dark:bg-primary-900/10"
                  : "border-neutral-200 dark:border-neutral-700 hover:border-neutral-300 dark:hover:border-neutral-600 bg-white dark:bg-neutral-900"
              )}
            >
              <div className="flex items-start gap-4">
                <div
                  className={cn(
                    "mt-0.5 h-5 w-5 rounded-md border-2 flex items-center justify-center shrink-0 transition-all duration-200",
                    isSelected
                      ? "bg-primary-600 border-primary-600"
                      : "border-neutral-300 dark:border-neutral-600"
                  )}
                >
                  {isSelected && <Check className="h-3.5 w-3.5 text-white" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-semibold text-neutral-900 dark:text-white">
                      {action.name}
                    </h3>
                    <Badge variant={DIFFICULTY_COLORS[action.difficulty] || "default"} size="sm">
                      {action.difficulty}
                    </Badge>
                  </div>
                  <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">
                    {action.description}
                  </p>
                  <div className="flex items-center gap-4 mt-3">
                    <span className="text-sm font-medium text-primary-600 dark:text-primary-400">
                      {formatNumber(action.recommendedReward)} PT recommended
                    </span>
                    <span className="text-xs text-neutral-400 dark:text-neutral-500">
                      {action.configFields.length} config field{action.configFields.length !== 1 ? "s" : ""}
                      {" \u00B7 "}
                      {action.proofRequirements.length} proof{action.proofRequirements.length !== 1 ? "s" : ""}
                    </span>
                  </div>
                </div>
              </div>
              </motion.button>
          );
        })}
      </div>

      {error && (
        <p className="mt-3 text-sm text-danger-600 dark:text-danger-400 flex items-center gap-1.5">
          <AlertCircle className="h-4 w-4" />
          {error}
        </p>
      )}
    </div>
  );
}

function ConfigureStep({
  selectedActionsList,
  actionConfigs,
  expandedActions,
  onToggleExpand,
  onToggleExpandAll,
  onUpdateConfig,
  errors,
}: {
  selectedActionsList: PlatformAction[];
  actionConfigs: ActionConfig;
  expandedActions: Set<string>;
  onToggleExpand: (id: string) => void;
  onToggleExpandAll: () => void;
  onUpdateConfig: (actionId: string, key: string, value: string | number | string[]) => void;
  errors: Record<string, string>;
}) {
  if (selectedActionsList.length === 0) {
    return (
      <div className="text-center py-12">
        <Settings2 className="h-10 w-10 text-neutral-300 dark:text-neutral-600 mx-auto mb-3" />
        <p className="text-sm text-neutral-500 dark:text-neutral-400">No actions to configure</p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-start justify-between mb-6">
        <div>
          <h2 className="text-lg font-semibold text-neutral-900 dark:text-white">
            Configure actions
          </h2>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">
            Set up parameters for each selected action
          </p>
        </div>
        <Button variant="ghost" size="sm" onClick={onToggleExpandAll}>
          {expandedActions.size === selectedActionsList.length ? "Collapse All" : "Expand All"}
        </Button>
      </div>

      <div className="space-y-3">
        {selectedActionsList.map((action) => {
          const isExpanded = expandedActions.has(action.id);
          const config = actionConfigs[action.id] || {};
          const completedFields = action.configFields.filter(
            (f) => config[f.key] !== undefined && config[f.key] !== ""
          ).length;

          return (
            <div
              key={action.id}
              className={cn(
                "rounded-xl border transition-all duration-200",
                isExpanded
                  ? "border-neutral-300 dark:border-neutral-600 bg-white dark:bg-neutral-900"
                  : "border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 hover:border-neutral-300 dark:hover:border-neutral-600"
              )}
            >
              <button
                onClick={() => onToggleExpand(action.id)}
                className="w-full flex items-center justify-between px-5 py-4 text-left cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <h3 className="font-medium text-neutral-900 dark:text-white">{action.name}</h3>
                  <Badge variant={DIFFICULTY_COLORS[action.difficulty] || "default"} size="sm">
                    {action.difficulty}
                  </Badge>
                  <span className="text-xs text-neutral-400 dark:text-neutral-500">
                    {completedFields}/{action.configFields.length}
                  </span>
                </div>
                {isExpanded ? (
                  <ChevronUp className="h-4 w-4 text-neutral-400" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-neutral-400" />
                )}
              </button>

              {isExpanded && (
                <div className="px-5 pb-5 border-t border-neutral-100 dark:border-neutral-800 pt-4 space-y-4">
                  <p className="text-sm text-neutral-500 dark:text-neutral-400">
                    {action.description}
                  </p>

                  {action.configFields.map((field) => {
                    const value = config[field.key] ?? field.defaultValue ?? "";
                    const fieldError = errors[`config.${action.id}.${field.key}`];
                    return (
                      <div key={field.key}>
                        {field.type === "textarea" ? (
                          <Textarea
                            label={field.label}
                            required={field.required}
                            placeholder={field.placeholder}
                            value={value as string}
                            onChange={(e) => onUpdateConfig(action.id, field.key, e.target.value)}
                            error={fieldError}
                          />
                        ) : field.type === "tags" ? (
                          <TagInput
                            label={field.label}
                            required={field.required}
                            value={(value as string[]) || []}
                            onChange={(v) => onUpdateConfig(action.id, field.key, v)}
                            placeholder={field.placeholder}
                          />
                        ) : field.type === "number" ? (
                          <Input
                            label={field.label}
                            type="number"
                            required={field.required}
                            placeholder={field.placeholder}
                            min={field.min}
                            max={field.max}
                            value={value as number}
                            onChange={(e) =>
                              onUpdateConfig(action.id, field.key, parseFloat(e.target.value) || 0)
                            }
                            error={fieldError}
                          />
                        ) : (
                          <Input
                            label={field.label}
                            type={field.type === "url" ? "url" : "text"}
                            required={field.required}
                            placeholder={field.placeholder}
                            value={value as string}
                            onChange={(e) => onUpdateConfig(action.id, field.key, e.target.value)}
                            error={fieldError}
                          />
                        )}
                      </div>
                    );
                  })}

                  {action.proofRequirements.length > 0 && (
                    <div>
                      <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                        Proof Requirements
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {action.proofRequirements.map((proof) => {
                          const proofIcons: Record<string, typeof Monitor> = {
                            screenshot: Monitor,
                            url: LinkIcon,
                            text: MessageSquare,
                            video: Video,
                          };
                          const ProofIcon = proofIcons[proof.type] || Monitor;
                          return (
                            <Badge
                              key={proof.type}
                              variant={proof.required ? "primary" : "default"}
                              size="sm"
                              className="gap-1"
                            >
                              <ProofIcon className="h-3 w-3" />
                              {proof.label}
                              {proof.required && <span className="text-danger-400 ml-0.5">*</span>}
                            </Badge>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function RequirementsStep({
  workerReq,
  settings,
  onUpdateWorkerReq,
  onUpdateSettings,
  recommendedReward,
  maxRecommendedReward,
  errors,
}: {
  workerReq: WorkerRequirements;
  settings: CampaignSettings;
  onUpdateWorkerReq: <K extends keyof WorkerRequirements>(key: K, value: WorkerRequirements[K]) => void;
  onUpdateSettings: <K extends keyof CampaignSettings>(key: K, value: CampaignSettings[K]) => void;
  recommendedReward: number | null;
  maxRecommendedReward: number;
  errors: Record<string, string>;
}) {
  return (
    <div>
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-neutral-900 dark:text-white">
          Requirements &amp; reward
        </h2>
        <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">
          Define worker eligibility and campaign details
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        <div className="space-y-5">
          <h3 className="text-sm font-semibold text-neutral-900 dark:text-white uppercase tracking-wider">
            Worker Requirements
          </h3>

          <div>
            <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">
              Minimum Identity Tier
            </label>
            <select
              value={workerReq.minTier}
              onChange={(e) => onUpdateWorkerReq("minTier", e.target.value)}
              className="block w-full h-9 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 px-3 text-sm text-neutral-900 dark:text-neutral-100 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 transition-colors"
            >
              <option value="none">No minimum</option>
              <option value="basic">Basic</option>
              <option value="verified">Verified</option>
              <option value="premium">Premium</option>
            </select>
          </div>

          <Input
            label="Minimum Reputation"
            type="number"
            min={0}
            max={100}
            value={workerReq.minReputation}
            onChange={(e) => onUpdateWorkerReq("minReputation", parseInt(e.target.value) || 0)}
          />

          <Input
            label="Country Code"
            placeholder="e.g. US"
            maxLength={2}
            value={workerReq.countryCode}
            onChange={(e) => onUpdateWorkerReq("countryCode", e.target.value.toUpperCase())}
          />

          <Input
            label="Language Code"
            placeholder="e.g. en"
            maxLength={2}
            value={workerReq.languageCode}
            onChange={(e) => onUpdateWorkerReq("languageCode", e.target.value.toLowerCase())}
          />

          <Toggle
            checked={workerReq.trustedOnly}
            onChange={(checked) => onUpdateWorkerReq("trustedOnly", checked)}
            label="Trusted Workers Only"
          />
        </div>

        <div className="space-y-5">
          <h3 className="text-sm font-semibold text-neutral-900 dark:text-white uppercase tracking-wider">
            Campaign Settings
          </h3>

          <Input
            label="Campaign Name"
            required
            placeholder="e.g. Summer Promotion"
            value={settings.name}
            onChange={(e) => onUpdateSettings("name", e.target.value)}
            error={errors.name}
          />

          <Textarea
            label="Description"
            placeholder="Describe what workers need to do..."
            value={settings.description}
            onChange={(e) => onUpdateSettings("description", e.target.value)}
          />

          <div>
            <Input
              label="Reward per Task (PT)"
              type="number"
              min={0}
              step={0.1}
              required
              value={settings.rewardPerTask || ""}
              onChange={(e) => onUpdateSettings("rewardPerTask", parseFloat(e.target.value) || 0)}
              error={errors.rewardPerTask}
            />
            {(recommendedReward !== null || maxRecommendedReward > 0) && (
              <div className="mt-1.5 flex items-center gap-1.5">
                <Info className="h-3.5 w-3.5 text-neutral-400" />
                <span className="text-xs text-neutral-500 dark:text-neutral-400">
                  Recommended: {formatNumber(recommendedReward || maxRecommendedReward)} PT
                </span>
                {(recommendedReward || maxRecommendedReward) > 0 && settings.rewardPerTask === 0 && (
                  <button
                    onClick={() =>
                      onUpdateSettings("rewardPerTask", recommendedReward || maxRecommendedReward)
                    }
                    className="text-xs text-primary-600 dark:text-primary-400 hover:underline ml-1"
                  >
                    Apply
                  </button>
                )}
              </div>
            )}
          </div>

          <Input
            label="Workers Needed"
            type="number"
            min={1}
            required
            value={settings.workerNeeded}
            onChange={(e) => onUpdateSettings("workerNeeded", parseInt(e.target.value) || 0)}
            error={errors.workerNeeded}
          />

          <Input
            label="End Date"
            type="date"
            value={settings.endDate}
            onChange={(e) => onUpdateSettings("endDate", e.target.value)}
          />

          <div>
            <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
              Visibility
            </label>
            <div className="flex gap-3">
              {(["public", "private", "invite_only"] as const).map((v) => (
                <button
                  key={v}
                  onClick={() => onUpdateSettings("visibility", v)}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2 rounded-lg border text-sm font-medium transition-all duration-200 cursor-pointer",
                    settings.visibility === v
                      ? "border-primary-500 bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300"
                      : "border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-400 hover:border-neutral-300"
                  )}
                >
                  <div
                    className={cn(
                      "h-4 w-4 rounded-full border-2 flex items-center justify-center transition-colors",
                      settings.visibility === v
                        ? "border-primary-500"
                        : "border-neutral-300 dark:border-neutral-600"
                    )}
                  >
                    {settings.visibility === v && (
                      <div className="h-2 w-2 rounded-full bg-primary-500" />
                    )}
                  </div>
                  {v === "invite_only" ? "Invite Only" : v.charAt(0).toUpperCase() + v.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <Input
            label="Claim Timeout (hours)"
            type="number"
            min={1}
            max={168}
            value={settings.claimTimeoutHours}
            onChange={(e) =>
              onUpdateSettings("claimTimeoutHours", parseInt(e.target.value) || 24)
            }
          />

          <Toggle
            checked={settings.autoClose}
            onChange={(checked) => onUpdateSettings("autoClose", checked)}
            label="Auto-close when all slots filled"
          />
        </div>
      </div>
    </div>
  );
}

function ReviewStep({
  selectedPlatform,
  selectedActionsList,
  workerReq,
  settings,
  cost,
  actionConfigs,
}: {
  selectedPlatform: PlatformLibrary | null;
  selectedActionsList: PlatformAction[];
  workerReq: WorkerRequirements;
  settings: CampaignSettings;
  cost: CostBreakdown;
  actionConfigs: ActionConfig;
}) {
  return (
    <div>
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-neutral-900 dark:text-white">
          Review campaign
        </h2>
        <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">
          Preview what workers will see
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card className="overflow-hidden">
            <div className="px-6 py-4 border-b border-neutral-100 dark:border-neutral-800">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-semibold text-neutral-900 dark:text-white">
                  {settings.name || "Untitled Campaign"}
                </h3>
                {selectedPlatform && (
                  <Badge variant="primary" size="sm">
                    {selectedPlatform.name}
                  </Badge>
                )}
              </div>
              {settings.description && (
                <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-2">
                  {settings.description}
                </p>
              )}
            </div>

            <div className="px-6 py-4 space-y-3">
              <h4 className="text-xs font-semibold text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">
                Actions
              </h4>
              {selectedActionsList.map((action) => {
                const config = actionConfigs[action.id] || {};
                const filledFields = Object.keys(config).filter(
                  (k) => config[k] !== undefined && config[k] !== ""
                ).length;
                return (
                  <div key={action.id} className="flex items-center gap-3 py-1">
                    <div className="h-6 w-6 rounded-md bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center shrink-0">
                      <Check className="h-3.5 w-3.5 text-primary-600 dark:text-primary-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-neutral-900 dark:text-white">
                        {action.name}
                      </p>
                      <p className="text-xs text-neutral-500 dark:text-neutral-400">
                        {filledFields} config{filledFields !== 1 ? "s" : ""} set
                      </p>
                    </div>
                    <Badge variant={DIFFICULTY_COLORS[action.difficulty] || "default"} size="sm">
                      {action.difficulty}
                    </Badge>
                  </div>
                );
              })}
            </div>

            <div className="px-6 py-4 border-t border-neutral-100 dark:border-neutral-800">
              <div className="flex items-center justify-between">
                <span className="text-sm text-neutral-500 dark:text-neutral-400">
                  Reward per task
                </span>
                <span className="text-lg font-bold text-primary-600 dark:text-primary-400">
                  {formatNumber(settings.rewardPerTask)} PT
                </span>
              </div>
            </div>

            <div className="px-6 py-4 bg-neutral-50 dark:bg-neutral-800/50 border-t border-neutral-100 dark:border-neutral-800">
              <h4 className="text-xs font-semibold text-neutral-500 dark:text-neutral-400 uppercase tracking-wider mb-2">
                Requirements
              </h4>
              <div className="grid grid-cols-2 gap-2 text-sm text-neutral-500 dark:text-neutral-400">
                {workerReq.minTier !== "none" && (
                  <span className="flex items-center gap-1.5">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Min tier: {workerReq.minTier}
                  </span>
                )}
                {workerReq.minReputation > 0 && (
                  <span className="flex items-center gap-1.5">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Min rep: {workerReq.minReputation}
                  </span>
                )}
                {workerReq.countryCode && (
                  <span className="flex items-center gap-1.5">
                    <Globe className="h-3.5 w-3.5" />
                    Country: {workerReq.countryCode}
                  </span>
                )}
                {workerReq.languageCode && (
                  <span className="flex items-center gap-1.5">
                    <Globe className="h-3.5 w-3.5" />
                    Language: {workerReq.languageCode}
                  </span>
                )}
                {workerReq.trustedOnly && (
                  <span className="flex items-center gap-1.5">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Trusted only
                  </span>
                )}
                <span className="flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5" />
                  {settings.claimTimeoutHours}h claim window
                </span>
                <span className="flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5" />
                  {formatNumber(settings.workerNeeded)} workers
                </span>
              </div>
            </div>
          </Card>
        </div>

        <div className="lg:col-span-1">
          <div className="lg:sticky lg:top-6">
            <CostBreakdownCard cost={cost} settings={settings} />
          </div>
        </div>
      </div>
    </div>
  );
}

function PublishStep({
  submitting,
  validationResult,
  onValidate,
  onPublish,
  selectedPlatform,
  selectedActionsList,
  settings,
  cost,
}: {
  submitting: boolean;
  validationResult: ValidationResult | null;
  onValidate: () => void;
  onPublish: () => void;
  selectedPlatform: PlatformLibrary | null;
  selectedActionsList: PlatformAction[];
  settings: CampaignSettings;
  cost: CostBreakdown;
}) {
  return (
    <div>
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-neutral-900 dark:text-white">
          Publish campaign
        </h2>
        <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">
          Validate your setup and publish
        </p>
      </div>

      {!validationResult && (
        <div className="text-center py-12">
          <div className="h-16 w-16 rounded-2xl bg-primary-100 dark:bg-primary-900/20 flex items-center justify-center mx-auto mb-4">
            <Send className="h-8 w-8 text-primary-600 dark:text-primary-400" />
          </div>
          <h3 className="text-lg font-semibold text-neutral-900 dark:text-white mb-2">
            Ready to publish?
          </h3>
          <p className="text-neutral-500 dark:text-neutral-400 mb-6 max-w-md mx-auto text-sm">
            We&apos;ll validate your campaign configuration to check for any issues
            before publishing.
          </p>
          <Button onClick={onValidate} loading={submitting} size="lg" className="gap-2">
            <CheckCircle2 className="h-4 w-4" />
            Validate &amp; Publish
          </Button>
        </div>
      )}

      {validationResult && (
        <div className="space-y-6">
          {validationResult.valid ? (
            <div className="bg-success-50 dark:bg-success-900/20 border border-success-200 dark:border-success-800 rounded-xl p-5">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="h-6 w-6 text-success-600 dark:text-success-400" />
                <div>
                  <h3 className="font-semibold text-success-800 dark:text-success-300">
                    Validation Passed
                  </h3>
                  <p className="text-sm text-success-600 dark:text-success-400">
                    All checks passed. Your campaign is ready to publish.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-danger-50 dark:bg-danger-900/20 border border-danger-200 dark:border-danger-800 rounded-xl p-5">
              <div className="flex items-center gap-3 mb-4">
                <AlertCircle className="h-6 w-6 text-danger-600 dark:text-danger-400" />
                <div>
                  <h3 className="font-semibold text-danger-800 dark:text-danger-300">
                    Validation Failed
                  </h3>
                  <p className="text-sm text-danger-600 dark:text-danger-400">
                    {validationResult.errors.length} issue{validationResult.errors.length !== 1 ? "s" : ""} found
                  </p>
                </div>
              </div>
              <div className="space-y-2">
                {validationResult.errors.map((err, i) => (
                  <div key={i} className="flex items-start gap-2 text-sm">
                    <AlertCircle className="h-4 w-4 text-danger-500 mt-0.5 shrink-0" />
                    <span className="text-danger-700 dark:text-danger-300">
                      <strong>{err.field}:</strong> {err.message}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <Card className="overflow-hidden">
            <div className="px-6 py-4 border-b border-neutral-100 dark:border-neutral-800">
              <h3 className="text-sm font-semibold text-neutral-900 dark:text-white">
                Campaign Summary
              </h3>
            </div>
            <div className="px-6 py-4 grid sm:grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-neutral-500 dark:text-neutral-400 text-xs">Platform</span>
                <p className="font-medium text-neutral-900 dark:text-white mt-0.5">
                  {selectedPlatform?.name || "\u2014"}
                </p>
              </div>
              <div>
                <span className="text-neutral-500 dark:text-neutral-400 text-xs">Actions</span>
                <p className="font-medium text-neutral-900 dark:text-white mt-0.5">
                  {selectedActionsList.map((a) => a.name).join(", ") || "\u2014"}
                </p>
              </div>
              <div>
                <span className="text-neutral-500 dark:text-neutral-400 text-xs">Reward</span>
                <p className="font-medium text-neutral-900 dark:text-white mt-0.5">
                  {formatNumber(settings.rewardPerTask)} PT / task
                </p>
              </div>
              <div>
                <span className="text-neutral-500 dark:text-neutral-400 text-xs">Workers</span>
                <p className="font-medium text-neutral-900 dark:text-white mt-0.5">
                  {formatNumber(settings.workerNeeded)}
                </p>
              </div>
              <div>
                <span className="text-neutral-500 dark:text-neutral-400 text-xs">Total Cost</span>
                <p className="font-bold text-primary-600 dark:text-primary-400 mt-0.5">
                  {formatNumber(cost.totalRequired)} PT
                </p>
              </div>
            </div>
          </Card>

          <div className="flex items-center justify-end gap-3">
            <Button
              variant="outline"
              onClick={onValidate}
              disabled={submitting}
              className="gap-2"
            >
              Re-validate
            </Button>
            {validationResult.valid && (
              <Button
                onClick={onPublish}
                loading={submitting}
                size="lg"
                className="gap-2"
              >
                <Send className="h-4 w-4" />
                Publish Campaign
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function CostBreakdownCard({
  cost,
  settings,
}: {
  cost: CostBreakdown;
  settings: CampaignSettings;
}) {
  return (
    <Card>
      <h3 className="text-sm font-semibold text-neutral-900 dark:text-white mb-4">
        Cost Breakdown
      </h3>
      <div className="space-y-3">
        <div className="flex justify-between text-sm">
          <span className="text-neutral-500 dark:text-neutral-400">Reward per task</span>
          <span className="text-neutral-900 dark:text-white font-medium">
            {formatNumber(settings.rewardPerTask)} PT
          </span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-neutral-500 dark:text-neutral-400">Workers</span>
          <span className="text-neutral-900 dark:text-white font-medium">
            {formatNumber(settings.workerNeeded)}
          </span>
        </div>
        <Separator />
        <div className="flex justify-between text-sm">
          <span className="text-neutral-700 dark:text-neutral-300">Reward Total</span>
          <span className="text-neutral-900 dark:text-white font-medium">{formatNumber(cost.rewardTotal)} PT</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-neutral-500 dark:text-neutral-400">Platform Fee (10%)</span>
          <span className="text-neutral-900 dark:text-white font-medium">{formatNumber(cost.platformFee)} PT</span>
        </div>
        <Separator />
        <div className="flex justify-between text-base">
          <span className="font-semibold text-neutral-900 dark:text-white">Total</span>
          <span className="font-bold text-primary-600 dark:text-primary-400">
            {formatNumber(cost.totalRequired)} PT
          </span>
        </div>
      </div>
    </Card>
  );
}

function SummaryPanel({
  selectedPlatform,
  selectedActionsList,
  settings,
  cost,
  currentStep,
  totalSteps,
  stepValidation,
}: {
  selectedPlatform: PlatformLibrary | null;
  selectedActionsList: PlatformAction[];
  settings: CampaignSettings;
  cost: CostBreakdown;
  currentStep: number;
  totalSteps: number;
  stepValidation: Record<number, boolean>;
}) {
  const completedSteps = Object.values(stepValidation).filter(Boolean).length;

  return (
    <Card className="overflow-hidden">
      <div className="px-5 py-4 border-b border-neutral-100 dark:border-neutral-800">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-semibold text-neutral-900 dark:text-white">Summary</h3>
          <span className="text-xs text-neutral-500 dark:text-neutral-400">
            Step {currentStep}/{totalSteps}
          </span>
        </div>
        <div className="w-full h-1.5 bg-neutral-100 dark:bg-neutral-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-primary-600 dark:bg-primary-500 rounded-full transition-all duration-300"
            style={{ width: `${(completedSteps / totalSteps) * 100}%` }}
          />
        </div>
      </div>

      <div className="px-5 py-4 space-y-4">
        <div className="flex items-center gap-3">
          {selectedPlatform ? (
            <>
              <div
                className="h-10 w-10 rounded-lg flex items-center justify-center text-lg shrink-0"
                style={{ backgroundColor: selectedPlatform.color + "15" }}
              >
                <span>{selectedPlatform.icon || "\u{1F310}"}</span>
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-neutral-900 dark:text-white truncate">
                  {selectedPlatform.name}
                </p>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">Platform</p>
              </div>
            </>
          ) : (
            <div className="flex items-center gap-3 text-neutral-400 dark:text-neutral-500">
              <div className="h-10 w-10 rounded-lg bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center">
                <LayoutGrid className="h-5 w-5" />
              </div>
              <p className="text-sm">No platform selected</p>
            </div>
          )}
        </div>

        <Separator />

        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-neutral-500 dark:text-neutral-400">Actions</span>
            <span className={cn(
              "font-medium",
              selectedActionsList.length > 0
                ? "text-neutral-900 dark:text-white"
                : "text-neutral-400 dark:text-neutral-500"
            )}>
              {selectedActionsList.length > 0
                ? `${selectedActionsList.length} selected`
                : "None"}
            </span>
          </div>

          <div className="flex items-center justify-between text-sm">
            <span className="text-neutral-500 dark:text-neutral-400">Reward</span>
            <span className={cn(
              "font-medium",
              settings.rewardPerTask > 0
                ? "text-neutral-900 dark:text-white"
                : "text-neutral-400 dark:text-neutral-500"
            )}>
              {settings.rewardPerTask > 0 ? `${formatNumber(settings.rewardPerTask)} PT` : "\u2014"}
            </span>
          </div>

          <div className="flex items-center justify-between text-sm">
            <span className="text-neutral-500 dark:text-neutral-400">Workers</span>
            <span className={cn(
              "font-medium",
              settings.workerNeeded > 0
                ? "text-neutral-900 dark:text-white"
                : "text-neutral-400 dark:text-neutral-500"
            )}>
              {settings.workerNeeded > 0 ? formatNumber(settings.workerNeeded) : "\u2014"}
            </span>
          </div>
        </div>

        <Separator />

        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-neutral-500 dark:text-neutral-400">Platform Fee</span>
            <span className="text-neutral-500 dark:text-neutral-400 text-xs">
              {cost.platformFee > 0 ? `${formatNumber(cost.platformFee)} PT` : "\u2014"}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-neutral-900 dark:text-white">Total</span>
            <span className="text-base font-bold text-primary-600 dark:text-primary-400">
              {cost.totalRequired > 0 ? `${formatNumber(cost.totalRequired)} PT` : "\u2014"}
            </span>
          </div>
        </div>
      </div>

      <div className="px-5 py-3 border-t border-neutral-100 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-800/50">
        <div className="flex items-center gap-1.5 text-xs text-neutral-500 dark:text-neutral-400">
          <Save className="h-3.5 w-3.5" />
          Draft auto-saved
        </div>
      </div>
    </Card>
  );
}

function TagInput({
  label,
  required,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  required?: boolean;
  value: string[];
  onChange: (tags: string[]) => void;
  placeholder?: string;
}) {
  const [input, setInput] = useState("");

  const addTag = () => {
    const tag = input.trim();
    if (tag && !value.includes(tag)) {
      onChange([...value, tag]);
      setInput("");
    }
  };

  const removeTag = (tag: string) => {
    onChange(value.filter((t) => t !== tag));
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addTag();
    }
  };

  return (
    <div>
      <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">
        {label}
        {required && <span className="text-danger-500 ml-1">*</span>}
      </label>
      <div className="flex flex-wrap gap-1.5 mb-2">
        {value.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300"
          >
            {tag}
            <button onClick={() => removeTag(tag)} className="hover:text-danger-500 transition-colors">
              <X className="h-3 w-3" />
            </button>
          </span>
        ))}
      </div>
      <div className="flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder || "Type and press Enter"}
          className="flex-1 h-9 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 px-3 text-sm text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 transition-colors"
        />
        <Button variant="secondary" size="sm" onClick={addTag} type="button">
          Add
        </Button>
      </div>
    </div>
  );
}
