"use client";

import { Check, AlertCircle, Loader2 } from "lucide-react";

type SaveStatus = "saved" | "saving" | "error";

interface SaveIndicatorProps {
  status: SaveStatus;
}

export function SaveIndicator({ status }: SaveIndicatorProps) {
  return (
    <div className="flex items-center gap-2 text-sm">
      {status === "saving" && (
        <>
          <Loader2 className="w-4 h-4 animate-spin text-blue-500" />
          <span className="text-muted-foreground">Saving...</span>
        </>
      )}

      {status === "saved" && (
        <>
          <Check className="w-4 h-4 text-green-500" />
          <span className="text-muted-foreground">Saved</span>
        </>
      )}

      {status === "error" && (
        <>
          <AlertCircle className="w-4 h-4 text-red-500" />
          <span className="text-red-500">Error saving</span>
        </>
      )}
    </div>
  );
}
