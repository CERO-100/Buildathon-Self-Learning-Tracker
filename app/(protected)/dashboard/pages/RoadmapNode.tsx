"use client";

import React, { useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import {
  CheckCircle2,
  Lock,
  ChevronDown,
  ChevronUp,
  PlayCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";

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

export type NodeStatus = "locked" | "in-progress" | "completed";

interface RoadmapNodeProps {
  target: Target;
  index: number;
  status: NodeStatus;
  isLast: boolean;
  onTaskToggle: (taskId: number, currentStatus: boolean) => void;
}

export const RoadmapNode = ({
  target,
  index,
  status,
  isLast,
  onTaskToggle,
}: RoadmapNodeProps) => {
  const [isExpanded, setIsExpanded] = useState(status === "in-progress");

  // Determine styles based on status
  const statusStyles = {
    locked: {
      border: "border-border",
      bg: "bg-muted/30",
      icon: <Lock className="w-5 h-5 text-muted-foreground" />,
      text: "text-muted-foreground",
    },
    "in-progress": {
      border: "border-primary",
      bg: "bg-card",
      icon: <PlayCircle className="w-5 h-5 text-primary animate-pulse" />,
      text: "text-foreground",
    },
    completed: {
      border: "border-green-500/50",
      bg: "bg-green-500/5",
      icon: <CheckCircle2 className="w-5 h-5 text-green-500" />,
      text: "text-foreground",
    },
  };

  const currentStyle = statusStyles[status];
  const isLocked = status === "locked";

  return (
    <div className="relative pl-8 md:pl-0 md:flex md:justify-center w-full">
      {/* Vertical Connector Line */}
      {!isLast && (
        <div
          className={cn(
            "absolute left-8 md:left-1/2 top-10 bottom-[-2.5rem] w-0.5 -ml-px z-0",
            status === "completed" ? "bg-green-500/30" : "bg-border"
          )}
        />
      )}

      <Card
        className={cn(
          "relative z-10 w-full md:w-[600px] transition-all duration-200",
          "border-2",
          currentStyle.border,
          currentStyle.bg,
          !isLocked && "hover:border-primary/40"
        )}
      >
        <CardHeader
          className="p-4 cursor-pointer select-none"
          onClick={() => !isLocked && setIsExpanded(!isExpanded)}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {/* Status Icon */}
              <div
                className={cn(
                  "flex items-center justify-center w-8 h-8 rounded-full border bg-background",
                  status === "completed"
                    ? "border-green-500 text-green-500"
                    : status === "in-progress"
                    ? "border-primary text-primary"
                    : "border-muted text-muted-foreground"
                )}
              >
                {index + 1}
              </div>

              <div className="flex flex-col">
                <CardTitle
                  className={cn("text-lg font-semibold", currentStyle.text)}
                >
                  {target.title}
                </CardTitle>
                <span className="text-xs text-muted-foreground uppercase tracking-wider font-medium">
                  {status.replace("-", " ")}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {currentStyle.icon}
              {!isLocked && (
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  {isExpanded ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </Button>
              )}
            </div>
          </div>
        </CardHeader>

        {/* Expandable Content */}
        {isExpanded && !isLocked && (
          <CardContent className="p-4 pt-0 animate-in slide-in-from-top-2 duration-200">
            <div className="space-y-1 pl-11">
              {target.tasks.map((task) => (
                <div
                  key={task.id}
                  className="flex items-start space-x-3 p-2 hover:bg-muted/50 rounded-md transition-colors group"
                >
                  <Checkbox
                    id={`task-${task.id}`}
                    checked={task.is_completed}
                    onCheckedChange={() =>
                      onTaskToggle(task.id, task.is_completed)
                    }
                    className="mt-1"
                  />
                  <label
                    htmlFor={`task-${task.id}`}
                    className={cn(
                      "text-sm font-medium leading-snug cursor-pointer flex-1",
                      task.is_completed
                        ? "line-through text-muted-foreground"
                        : "text-foreground"
                    )}
                  >
                    {task.title}
                  </label>
                </div>
              ))}
            </div>
          </CardContent>
        )}
      </Card>
    </div>
  );
};
