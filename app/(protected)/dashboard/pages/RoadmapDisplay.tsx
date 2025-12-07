"use client";

import { useState } from "react";
import { userAPI } from "@/lib/api";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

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

interface RoadmapProps {
  goalTitle: string;
  targets: Target[];
}

export default function RoadmapDisplay({
  goalTitle,
  targets: initialTargets,
}: RoadmapProps) {
  const [targets, setTargets] = useState(initialTargets);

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
      // Revert on error
      setTargets((prev) =>
        prev.map((target) => ({
          ...target,
          tasks: target.tasks.map((task) =>
            task.id === taskId ? { ...task, is_completed: currentStatus } : task
          ),
        }))
      );
      toast.error("Failed to update task");
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-primary">Roadmap: {goalTitle}</h2>

      <div className="grid gap-6">
        {targets.map((target, index) => (
          <Card key={target.id} className="border-l-4 border-l-primary">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                <span className="bg-primary/10 text-primary w-8 h-8 rounded-full flex items-center justify-center text-sm">
                  {index + 1}
                </span>
                {target.title}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {target.tasks.map((task) => (
                  <div
                    key={task.id}
                    className="flex items-start space-x-3 p-2 hover:bg-muted/50 rounded-md transition-colors"
                  >
                    <Checkbox
                      id={`task-${task.id}`}
                      checked={task.is_completed}
                      onCheckedChange={() =>
                        handleTaskToggle(task.id, task.is_completed)
                      }
                    />
                    <label
                      htmlFor={`task-${task.id}`}
                      className={cn(
                        "text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer",
                        task.is_completed &&
                          "line-through text-muted-foreground"
                      )}
                    >
                      {task.title}
                    </label>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
