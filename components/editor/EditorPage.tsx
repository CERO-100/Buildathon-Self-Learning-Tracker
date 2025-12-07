"use client";

import type React from "react";
import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { pagesAPI } from "@/lib/api";
import { TiptapEditor } from "@/components/editor/TiptapEditor";
import { convertBlocksToHtml } from "@/lib/editorUtils";
import { toast } from "sonner";

interface Block {
  id: string;
  type: string;
  content: string;
  completed?: boolean;
}

interface EditorPageProps {
  page: {
    id: string;
    name?: string;
    title?: string;
    content?: { html?: string }; // Expecting generic content object now
    content_blocks?: Block[];
    emoji?: string;
    linkedToDashboard?: boolean;
    tags?: string[];
    lastEdited?: string;
  };
}

export default function EditorPage({ page: initialPage }: EditorPageProps) {
  const router = useRouter();
  const [page, setPage] = useState(initialPage);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [addedToDashboard, setAddedToDashboard] = useState(
    initialPage?.linkedToDashboard ?? false
  );
  
  // Tiptap Content State
  const [contentHtml, setContentHtml] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  // Fetch page data on mount
  useEffect(() => {
    const fetchPage = async () => {
      try {
        const response = await pagesAPI.getPage(initialPage.id);
        const pageData = response.data as typeof initialPage;
        setPage(pageData);
        setAddedToDashboard(pageData.linkedToDashboard ?? false);
        
        // 🧠 MIGRATION LOGIC:
        // 1. Prefer existing HTML content if available (Tiptap)
        // 2. Fallback to converting blocks (Legacy/Template)
        let initialContent = "";
        
        if (pageData.content && typeof pageData.content === 'object' && (pageData.content as any).html) {
             initialContent = (pageData.content as any).html;
        } else if (pageData.content_blocks && Array.isArray(pageData.content_blocks) && pageData.content_blocks.length > 0) {
             console.log("Migrating blocks to HTML...");
             initialContent = convertBlocksToHtml(pageData.content_blocks as Block[]);
        }

        setContentHtml(initialContent);

      } catch (err) {
        console.error("Failed to fetch page:", err);
        setError("Failed to load page");
      } finally {
        setLoading(false);
      }
    };

    if (initialPage.id) {
      fetchPage();
    }
  }, [initialPage.id]);

  // Auto-save functionality
  useEffect(() => {
    if (!page?.id || loading) return;

    const savePage = async () => {
      setIsSaving(true);
      try {
        // We save the HTML content into the generic `content` field
        // We also clear content_blocks to indicate migration is done (optional, but cleaner)
        await pagesAPI.updatePage(page.id, {
          content: { html: contentHtml },
          // content_blocks: [] // Optional: keep blocks for backup or clear them? Let's keep them for safety for now or just ignore them.
        });
        console.log("Page auto-saved");
      } catch (error) {
        console.error("Failed to auto-save page:", error);
      } finally {
        setIsSaving(false);
      }
    };

    // Debounce auto-save
    const timeoutId = setTimeout(savePage, 2000); // Save after 2 seconds of inactivity

    return () => clearTimeout(timeoutId);
  }, [contentHtml, page?.id, loading]);

  const pageTitle = page?.name || page?.title || "Untitled Page";

  const handleToggleDashboard = async () => {
      try {
          const newState = !addedToDashboard;
          setAddedToDashboard(newState);
          await pagesAPI.updatePage(page.id, { linkedToDashboard: newState });
          toast.success(newState ? "Added to Dashboard" : "Removed from Dashboard");
      } catch (e) {
          toast.error("Failed to update dashboard status");
          setAddedToDashboard(!addedToDashboard); // Revert
      }
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <div className="h-8 w-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading page...</p>
        </div>
      </div>
    );
  }

  if (error || !page || !page.id) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <p className="text-red-500 mb-4">{error || "Page not found"}</p>
          <Button onClick={() => router.push("/dashboard")}>
            Back to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex h-screen overflow-hidden bg-background">
      {/* Main content area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Editor content */}
        <div className="flex-1 overflow-y-auto">
          <div className="max-w-4xl mx-auto px-4 md:px-8 lg:px-12 py-8 md:py-12">
            {/* Breadcrumb */}
            <button
              onClick={() => router.push("/dashboard")}
              className="text-sm text-muted-foreground hover:text-foreground mb-8 flex items-center gap-1 transition-colors"
            >
              <span>←</span> Back to Dashboard
            </button>

            {/* Page header */}
            <div className="mb-8 flex items-start justify-between">
              <div className="flex items-center gap-3">
                {page.emoji && <span className="text-5xl">{page.emoji}</span>}
                <h1 className="text-4xl sm:text-5xl font-bold text-foreground break-words tracking-tight">
                  {pageTitle}
                </h1>
              </div>
              
              <div className="flex items-center gap-2">
                 {isSaving && <span className="text-xs text-muted-foreground animate-pulse">Saving...</span>}
                 {addedToDashboard && (
                    <span className="inline-block px-3 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary border border-primary/20">
                      Linked
                    </span>
                  )}
              </div>
            </div>

            {/* Tiptap Editor */}
            <div className="prose-container min-h-[500px]">
                <TiptapEditor 
                    content={contentHtml} 
                    onChange={setContentHtml}
                    editable={true}
                    placeholder="Start writing your notes here..."
                />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
