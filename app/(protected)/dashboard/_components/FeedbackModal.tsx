"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import API from "@/lib/api";
import { X } from "lucide-react";

export function FeedbackModal({
  show,
  onClose,
}: {
  show: boolean;
  onClose: () => void;
}) {
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!show) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) {
      toast.error("Feedback cannot be empty.");
      return;
    }
    setSubmitting(true);
    try {
      await API.post("/users/feedback/", { content });
      toast.success("Thank you for your feedback!");
      setContent("");
      onClose();
    } catch (err: any) {
      toast.error("Failed to send feedback. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="bg-card border border-border rounded-2xl shadow-xl w-full max-w-md p-6 relative animate-in fade-in slide-in-from-bottom-4 duration-300">
        <button
          className="absolute top-4 right-4 text-muted-foreground hover:text-primary"
          onClick={onClose}
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>
        <h2 className="text-xl font-bold mb-2 text-center">Send Feedback</h2>
        <p className="text-muted-foreground text-sm mb-4 text-center">
          Help us improve SelfOra. Your feedback goes directly to the admin.
        </p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <textarea
            rows={5}
            placeholder="Type your feedback here..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full resize-none h-28 rounded-[--radius] bg-[--color-surface-01] border border-[--color-border] p-3 text-[--color-text-primary] placeholder:text-[--color-text-muted]"
            required
            maxLength={1000}
          />
          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting ? "Sending..." : "Submit Feedback"}
          </Button>
        </form>
      </div>
    </div>
  );
}
