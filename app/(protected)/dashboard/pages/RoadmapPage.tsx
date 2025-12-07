"use client";

import React, { useState, useMemo } from "react";
import { Toolbar } from "@/components/molecules/Toolbar";
import { RoadmapNode, NodeStatus } from "./RoadmapNode";
import { userAPI } from "@/lib/api";
import { toast } from "sonner";
import { Trophy, Target as TargetIcon } from "lucide-react";

interface Task {
  id: number;
  title: string;
  is_completed: boolean;
}

interface Target {
  id: number;
  title: string;
  tasks: Task[];
}

interface RoadmapPageProps {
  goalTitle: string;
  targets: Target[];
  user: {
    name: string;
    avatar: string;
  };
}

export default function RoadmapPage({
  goalTitle,
  targets: initialTargets,
  user,
}: RoadmapPageProps) {
  const [targets, setTargets] = useState(initialTargets);

  // Calculate stats
  const stats = useMemo(() => {
    const allTasks = targets.flatMap((t) => t.tasks);
    const totalTasks = allTasks.length;
    const completedTasks = allTasks.filter((t) => t.is_completed).length;
    const progress = totalTasks === 0 ? 0 : (completedTasks / totalTasks) * 100;

    const completedTargets = targets.filter((t) =>
      t.tasks.every((task) => task.is_completed)
    ).length;

    return { totalTasks, completedTasks, progress, completedTargets };
  }, [targets]);

  const handleTaskToggle = async (taskId: number, currentStatus: boolean) => {
    // Optimistic update
    setTargets((prev) =>
      prev.map((target) => ({
        ...target,
        tasks: target.tasks.map((task) =>
          task.id === taskId ? { ...task, is_completed: !currentStatus } : task
        ),
      }))
    );

    try {
      const res = await userAPI.completeTask(taskId);
      const data = res.data as { is_completed: boolean; points: number };
      if (data.is_completed) {
        toast.success(`Task Completed! +${data.points || 10} XP`);
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to update task");
      // Revert on error
      setTargets((prev) =>
        prev.map((target) => ({
          ...target,
          tasks: target.tasks.map((task) =>
            task.id === taskId ? { ...task, is_completed: currentStatus } : task
          ),
        }))
      );
    }
  };

  // Determine status for each node
  const getNodeStatus = (index: number, target: Target): NodeStatus => {
    const isTargetCompleted = target.tasks.every((t) => t.is_completed);

    if (index === 0) {
      return isTargetCompleted ? "completed" : "in-progress";
    }

    const prevTarget = targets[index - 1];
    const isPrevCompleted = prevTarget.tasks.every((t) => t.is_completed);

    if (!isPrevCompleted) return "locked";
    return isTargetCompleted ? "completed" : "in-progress";
  };

  return (
    <div className="flex flex-col h-full bg-background">
      <Toolbar
        title="Learning Roadmap"
        userAvatar={user.avatar}
        userName={user.name}
      />

      <div className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto p-6 space-y-8">
          {/* Header Section */}
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h1 className="text-3xl font-bold tracking-tight">
                  {goalTitle}
                </h1>
                <p className="text-muted-foreground mt-1">
                  Your personalized learning journey
                </p>
              </div>

              {/* Stats Cards */}
              <div className="flex gap-3">
                <div className="bg-card border rounded-lg p-3 flex items-center gap-3 shadow-sm">
                  <div className="p-2 bg-primary/10 rounded-full">
                    <Trophy className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground font-medium">
                      Progress
                    </p>
                    <p className="text-lg font-bold">
                      {Math.round(stats.progress)}%
                    </p>
                  </div>
                </div>
                <div className="bg-card border rounded-lg p-3 flex items-center gap-3 shadow-sm">
                  <div className="p-2 bg-green-500/10 rounded-full">
                    <TargetIcon className="w-4 h-4 text-green-500" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground font-medium">
                      Targets
                    </p>
                    <p className="text-lg font-bold">
                      {stats.completedTargets}/{targets.length}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="relative h-2 w-full bg-secondary rounded-full overflow-hidden">
              <div
                className="absolute top-0 left-0 h-full bg-primary transition-all duration-500 ease-out"
                // eslint-disable-next-line react-dom/no-unsafe-inline-style
                style={{ width: `${stats.progress}%` }}
              />
            </div>
          </div>

          {/* Timeline */}
          <div className="relative pt-4 pb-12">
            <div className="space-y-0">
              {targets.map((target, index) => (
                <RoadmapNode
                  key={target.id}
                  target={target}
                  index={index}
                  status={getNodeStatus(index, target)}
                  isLast={index === targets.length - 1}
                  onTaskToggle={handleTaskToggle}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
