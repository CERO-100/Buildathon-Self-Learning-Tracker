"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  Sprout,
  Footprints,
  Rocket,
  Sparkles,
  CheckCircle2,
  Loader2,
  Code2,
  Server,
  Layers,
  BrainCircuit,
  Cloud,
  ShieldCheck,
  Smartphone,
  Palette,
  Briefcase,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type ProficiencyLevel = "beginner" | "amateur" | "professional";

export interface OnboardingData {
  goal: string;
  level: ProficiencyLevel;
}

interface RoadmapOnboardingProps {
  onComplete: (data: OnboardingData) => void;
  initialData?: OnboardingData;
}

const PREDEFINED_ROLES = [
  { id: "Frontend Developer", label: "Frontend Developer", icon: <Code2 className="w-6 h-6" />, desc: "Html, CSS, React, UI/UX" },
  { id: "Backend Developer", label: "Backend Developer", icon: <Server className="w-6 h-6" />, desc: "Python, Nodes, DBs, APIs" },
  { id: "Full Stack Developer", label: "Full Stack Developer", icon: <Layers className="w-6 h-6" />, desc: "Frontend + Backend Mastery" },
  { id: "Data Scientist", label: "Data Scientist", icon: <BrainCircuit className="w-6 h-6" />, desc: "AI, ML, Analytics, Python" },
  { id: "DevOps Engineer", label: "DevOps Engineer", icon: <Cloud className="w-6 h-6" />, desc: "Cloud, CI/CD, Docker, K8s" },
  { id: "Cybersecurity Analyst", label: "Cybersecurity", icon: <ShieldCheck className="w-6 h-6" />, desc: "Network Sec, Pen Testing" },
  { id: "Mobile App Developer", label: "Mobile Developer", icon: <Smartphone className="w-6 h-6" />, desc: "iOS, Android, React Native" },
  { id: "UI/UX Designer", label: "UI/UX Designer", icon: <Palette className="w-6 h-6" />, desc: "Figma, User Research" },
  { id: "Cloud Architect", label: "Cloud Architect", icon: <Cloud className="w-6 h-6" />, desc: "AWS, Azure, Solutions" },
  { id: "Product Manager", label: "Product Manager", icon: <Briefcase className="w-6 h-6" />, desc: "Strategy, Agile, Roadmap" },
];

export const RoadmapOnboarding = ({
  onComplete,
  initialData,
}: RoadmapOnboardingProps) => {
  const [step, setStep] = useState(() => {
    if (initialData?.goal) return 0; // 0 = Confirmation
    return 1;
  });
  const [goal, setGoal] = useState(initialData?.goal || "");
  const [level, setLevel] = useState<ProficiencyLevel | null>(
    initialData?.level || null
  );
  const [isGenerating, setIsGenerating] = useState(false);
  const [loadingText, setLoadingText] = useState("Analyzing your goal...");

  // Loading text animation sequence
  useEffect(() => {
    if (isGenerating) {
      const texts = [
        "Analyzing your goal...",
        "Identifying key skills...",
        "Structuring learning path...",
        "Finalizing your roadmap...",
      ];
      let index = 0;
      const interval = setInterval(() => {
        index = (index + 1) % texts.length;
        setLoadingText(texts[index]);
      }, 1500);
      return () => clearInterval(interval);
    }
  }, [isGenerating]);

  const handleNext = () => {
    if (step === 0) {
      handleGenerate();
    } else if (step === 1 && goal.trim()) {
      setStep(2);
    } else if (step === 2 && level) {
      handleGenerate();
    }
  };

  const handleGenerate = async () => {
    setIsGenerating(true);
    setStep(3);

    // Simulate API call delay (shorter now since backend is instant)
    await new Promise((resolve) => setTimeout(resolve, 1500));

    if (level) {
      onComplete({ goal, level });
    } else {
      // Default if level missing
      onComplete({ goal, level: "beginner" });
    }
  };

  const levels: {
    id: ProficiencyLevel;
    label: string;
    desc: string;
    icon: React.ReactNode;
  }[] = [
    {
      id: "beginner",
      label: "Beginner",
      desc: "I'm starting from scratch.",
      icon: <Sprout className="w-6 h-6" />,
    },
    {
      id: "amateur",
      label: "Amateur",
      desc: "I know the basics, but need structure.",
      icon: <Footprints className="w-6 h-6" />,
    },
    {
      id: "professional",
      label: "Professional",
      desc: "I want to master advanced concepts.",
      icon: <Rocket className="w-6 h-6" />,
    },
  ];

  return (
    <div className="min-h-[600px] w-full flex flex-col items-center justify-center p-6 bg-background text-foreground">
      <div className="w-full max-w-4xl">
        <AnimatePresence mode="wait">
          {/* STEP 0: CONFIRMATION (New) */}
          {step === 0 && (
            <motion.div
              key="step0"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex flex-col items-center text-center space-y-8"
            >
              <div className="space-y-2">
                <h2 className="text-3xl md:text-4xl font-bold tracking-tight">
                  Ready to build your roadmap?
                </h2>
                <p className="text-muted-foreground text-lg">
                  We&apos;ll generate a personalized learning path for:
                </p>
                <div className="text-2xl font-semibold text-primary mt-4">
                  {goal}
                </div>
              </div>

              <div className="flex gap-3">
                <Button
                  variant="ghost"
                  size="lg"
                  onClick={() => setStep(1)} // Allow editing
                  className="h-12 px-6 text-base rounded-full"
                >
                  Edit Goal
                </Button>
                <Button
                  size="lg"
                  onClick={handleGenerate}
                  className="h-12 px-8 text-base rounded-full gap-2"
                >
                  Generate Now <Sparkles className="w-4 h-4" />
                </Button>
              </div>
            </motion.div>
          )}

          {/* STEP 1: CAREER GOAL SELECTION */}
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex flex-col items-center text-center space-y-8"
            >
              <div className="space-y-2">
                <h2 className="text-3xl md:text-4xl font-bold tracking-tight">
                  Select your career path
                </h2>
                <p className="text-muted-foreground text-lg">
                  Choose a track to get a verified, expert-curated roadmap.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 w-full">
                {PREDEFINED_ROLES.map((role) => (
                  <div
                    key={role.id}
                    onClick={() => setGoal(role.id)}
                    className={cn(
                      "relative flex flex-col items-center p-6 rounded-xl border-2 cursor-pointer transition-all duration-200 hover:scale-[1.02]",
                      goal === role.id
                        ? "border-primary bg-primary/5 shadow-md"
                        : "border-border bg-card hover:border-primary/50"
                    )}
                  >
                    <div
                      className={cn(
                        "p-3 rounded-full mb-4 transition-colors",
                         goal === role.id
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-muted-foreground"
                      )}
                    >
                      {role.icon}
                    </div>
                    <h3 className="font-semibold text-lg mb-1">{role.label}</h3>
                    <p className="text-sm text-muted-foreground">{role.desc}</p>

                    {goal === role.id && (
                      <div className="absolute top-3 right-3 text-primary">
                        <CheckCircle2 className="w-5 h-5" />
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <Button
                size="lg"
                onClick={handleNext}
                disabled={!goal.trim()}
                className="h-12 px-8 text-base rounded-full gap-2 mt-4"
              >
                Next Step <ArrowRight className="w-4 h-4" />
              </Button>
            </motion.div>
          )}

          {/* STEP 2: PROFICIENCY LEVEL */}
          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex flex-col items-center text-center space-y-8"
            >
              <div className="space-y-2">
                <h2 className="text-3xl md:text-4xl font-bold tracking-tight">
                  What is your current experience level?
                </h2>
                <p className="text-muted-foreground text-lg">
                  This helps us tailor the difficulty of your tasks.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full">
                {levels.map((lvl) => (
                  <div
                    key={lvl.id}
                    onClick={() => setLevel(lvl.id)}
                    className={cn(
                      "relative flex flex-col items-center p-6 rounded-xl border-2 cursor-pointer transition-all duration-200 hover:scale-[1.02]",
                      level === lvl.id
                        ? "border-primary bg-primary/5 shadow-md"
                        : "border-border bg-card hover:border-primary/50"
                    )}
                  >
                    <div
                      className={cn(
                        "p-3 rounded-full mb-4 transition-colors",
                        level === lvl.id
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-muted-foreground"
                      )}
                    >
                      {lvl.icon}
                    </div>
                    <h3 className="font-semibold text-lg mb-1">{lvl.label}</h3>
                    <p className="text-sm text-muted-foreground">{lvl.desc}</p>

                    {level === lvl.id && (
                      <div className="absolute top-3 right-3 text-primary">
                        <CheckCircle2 className="w-5 h-5" />
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="flex gap-3">
                <Button
                  variant="ghost"
                  size="lg"
                  onClick={() => setStep(1)}
                  className="h-12 px-6 text-base rounded-full"
                >
                  Back
                </Button>
                <Button
                  size="lg"
                  onClick={handleNext}
                  disabled={!level}
                  className="h-12 px-8 text-base rounded-full gap-2"
                >
                  Generate Roadmap <Sparkles className="w-4 h-4" />
                </Button>
              </div>
            </motion.div>
          )}

          {/* STEP 3: GENERATING */}
          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center justify-center text-center space-y-8 py-12"
            >
              <div className="relative">
                <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full animate-pulse" />
                <div className="relative bg-card p-6 rounded-full border border-border shadow-lg">
                  <Loader2 className="w-12 h-12 text-primary animate-spin" />
                </div>
              </div>

              <div className="space-y-2">
                <h2 className="text-2xl font-semibold animate-pulse">
                  {loadingText}
                </h2>
                <p className="text-muted-foreground">
                  Crafting a unique path for <strong>{goal}</strong>...
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

