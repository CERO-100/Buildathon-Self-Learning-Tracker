"use client";

import { useState } from "react";
import { userAPI } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function RoadmapGenerator() {
  const [goal, setGoal] = useState("");
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    if (!goal.trim()) return;

    setLoading(true);
    try {
      const response = await userAPI.generateRoadmap(goal);
      toast.success("Roadmap generated successfully!");
      // Redirect or update UI to show the new roadmap
      // router.push(`/dashboard/roadmap/${response.data.goal_id}`);
    } catch (error) {
      console.error("Failed to generate roadmap:", error);
      toast.error("Failed to generate roadmap. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-md mx-auto mt-10">
      <CardHeader>
        <CardTitle>Generate Learning Roadmap</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">
            What do you want to learn?
          </label>
          <Input
            placeholder="e.g. Full Stack Developer, Data Scientist..."
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
            disabled={loading}
          />
        </div>
        <Button
          className="w-full"
          onClick={handleGenerate}
          disabled={loading || !goal.trim()}
        >
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Generating...
            </>
          ) : (
            "Generate Roadmap"
          )}
        </Button>
      </CardContent>
    </Card>
  );
}
