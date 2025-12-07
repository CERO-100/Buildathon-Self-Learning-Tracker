"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  Loader2,
  Search,
  X,
  Target,
  BookOpen,
  Lightbulb,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/atoms/Input";
import { cn } from "@/lib/utils";
import { userAPI } from "@/lib/api";
import { toast } from "sonner";

// Taxonomy for goals
const GOAL_TAXONOMY = [
  "Frontend Developer",
  "Backend Developer",
  "Full Stack Developer",
  "DevOps Engineer",
  "Data Scientist",
  "Machine Learning Engineer",
  "Mobile App Developer",
  "UI/UX Designer",
  "Product Manager",
  "Cloud Architect",
  "Cybersecurity Analyst",
  "Game Developer",
  "Blockchain Developer",
  "Embedded Systems Engineer",
  "QA Engineer",
];

export type ProficiencyLevel =
  | "Beginner"
  | "Intermediate"
  | "Advanced"
  | "Expert";

export interface GoalData {
  goal_text: string;
  proficiency: ProficiencyLevel;
  notes: string;
}

interface GoalOnboardingModalProps {
  userId?: string;
  initialData?: Partial<GoalData>;
  onFinish: () => void;
  onSkip: () => void;
}

export const GoalOnboardingModal = ({
  userId,
  initialData,
  onFinish,
  onSkip,
}: GoalOnboardingModalProps) => {
  const [step, setStep] = useState(1);
  const [goalText, setGoalText] = useState(initialData?.goal_text || "");
  const [proficiency, setProficiency] = useState<ProficiencyLevel | null>(
    initialData?.proficiency || null
  );
  const [notes, setNotes] = useState(initialData?.notes || "");
  const [isSaving, setIsSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showCustomInput, setShowCustomInput] = useState(false);

  const filteredGoals = GOAL_TAXONOMY.filter((g) =>
    g.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSave = async () => {
    if (!goalText || !proficiency) return;

    setIsSaving(true);
    try {
      await userAPI.createGoal({
        user_id: userId, // Optional if backend uses request.user
        goal_text: goalText,
        proficiency,
        notes,
      });
      toast.success("Goal saved successfully!");
      onFinish();
    } catch (error) {
      console.error("Failed to save goal:", error);
      toast.error("Failed to save goal. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const renderStep1 = () => (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold">
          What is your primary career goal?
        </h2>
        <p className="text-muted-foreground">
          Select a path or define your own to personalize your learning journey.
        </p>
      </div>

      {!showCustomInput ? (
        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search goals..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
          <div className="h-[200px] overflow-y-auto border rounded-md p-2 space-y-1">
            {filteredGoals.map((goal) => (
              <button
                key={goal}
                onClick={() => {
                  setGoalText(goal);
                  setStep(2);
                }}
                className={cn(
                  "w-full text-left px-3 py-2 rounded-md text-sm transition-colors hover:bg-accent",
                  goalText === goal && "bg-accent font-medium"
                )}
              >
                {goal}
              </button>
            ))}
            {filteredGoals.length === 0 && (
              <div className="text-center py-4 text-muted-foreground text-sm">
                No matches found.
              </div>
            )}
          </div>
          <Button
            variant="ghost"
            className="w-full text-primary"
            onClick={() => {
              setShowCustomInput(true);
              setGoalText("");
            }}
          >
            + I have a different goal
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          <Input
            placeholder="e.g. Senior React Developer"
            value={goalText}
            onChange={(e) => setGoalText(e.target.value)}
            autoFocus
          />
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => setShowCustomInput(false)}
              className="flex-1"
            >
              Back to list
            </Button>
            <Button
              onClick={() => {
                if (goalText.trim()) setStep(2);
              }}
              disabled={!goalText.trim()}
              className="flex-1"
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold">
          What is your current proficiency?
        </h2>
        <p className="text-muted-foreground">
          This helps us tailor the difficulty of your roadmap.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3">
        {(
          [
            "Beginner",
            "Intermediate",
            "Advanced",
            "Expert",
          ] as ProficiencyLevel[]
        ).map((level) => (
          <button
            key={level}
            onClick={() => setProficiency(level)}
            className={cn(
              "flex items-center p-4 rounded-lg border-2 transition-all hover:border-primary/50",
              proficiency === level
                ? "border-primary bg-primary/5"
                : "border-transparent bg-secondary/50"
            )}
          >
            <div className="flex-1 text-left">
              <div className="font-medium">{level}</div>
              <div className="text-xs text-muted-foreground mt-0.5">
                {level === "Beginner" && "Starting from scratch"}
                {level === "Intermediate" && "Have some experience"}
                {level === "Advanced" && "Proficient in most areas"}
                {level === "Expert" && "Mastery level knowledge"}
              </div>
            </div>
            {proficiency === level && (
              <CheckCircle2 className="w-5 h-5 text-primary" />
            )}
          </button>
        ))}
      </div>

      <div className="flex justify-between pt-4">
        <Button variant="ghost" onClick={() => setStep(1)}>
          Back
        </Button>
        <Button onClick={() => setStep(3)} disabled={!proficiency}>
          Next
        </Button>
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold">Why this goal? (Optional)</h2>
        <p className="text-muted-foreground">
          Add any specific notes or motivations.
        </p>
      </div>

      <div className="space-y-4">
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="I want to build my own startup..."
          className="w-full min-h-[120px] p-3 rounded-md border bg-background resize-none focus:outline-none focus:ring-2 focus:ring-primary/50"
          maxLength={250}
        />
        <div className="text-right text-xs text-muted-foreground">
          {notes.length}/250
        </div>
      </div>

      <div className="flex justify-between pt-4">
        <Button variant="ghost" onClick={() => setStep(2)}>
          Back
        </Button>
        <Button onClick={handleSave} disabled={isSaving}>
          {isSaving ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Saving...
            </>
          ) : (
            "Save & Continue"
          )}
        </Button>
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-lg bg-card border rounded-xl shadow-lg overflow-hidden"
      >
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <div className="flex gap-1">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className={cn(
                    "h-1.5 w-8 rounded-full transition-colors",
                    step >= i ? "bg-primary" : "bg-secondary"
                  )}
                />
              ))}
            </div>
            <Button variant="ghost" size="sm" onClick={onSkip}>
              Skip for now
            </Button>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
            >
              {step === 1 && renderStep1()}
              {step === 2 && renderStep2()}
              {step === 3 && renderStep3()}
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
};
