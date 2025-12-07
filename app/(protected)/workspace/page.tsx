"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { pagesAPI } from "@/lib/api";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Plus, FileText, Calendar, Search } from "lucide-react";
import { Input } from "@/components/ui/input";

interface PageItem {
  id: string;
  title: string;
  last_edited: string;
  created_at: string;
}

export default function WorkspacePage() {
  const [pages, setPages] = useState<PageItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [creating, setCreating] = useState(false);
  const router = useRouter();

  // Load pages
  useEffect(() => {
    const loadPages = async () => {
      try {
        const response = await pagesAPI.getPages();
        setPages(response.data || []);
      } catch (error) {
        console.error("Failed to load pages:", error);
        toast.error("Failed to load pages");
      } finally {
        setLoading(false);
      }
    };

    loadPages();
  }, []);

  // Create new page
  const handleCreatePage = async () => {
    setCreating(true);
    try {
      const response = await pagesAPI.createPage({
        title: "Untitled",
        content: {
          blocks: {},
          meta: { order: [], version: "8.9.0" },
        },
      });

      if (response.data) {
        router.push(`/editor/${response.data.id}`);
      }
    } catch (error) {
      console.error("Failed to create page:", error);
      toast.error("Failed to create page");
    } finally {
      setCreating(false);
    }
  };

  // Filter pages
  const filteredPages = pages.filter((page) =>
    page.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Format date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

    if (diffInHours < 24) {
      return "Today";
    } else if (diffInHours < 48) {
      return "Yesterday";
    } else {
      return date.toLocaleDateString();
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <div className="h-8 w-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading workspace...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto p-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Workspace</h1>
          <p className="text-muted-foreground">
            Create and manage your pages with the powerful Notion-style editor
          </p>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search pages..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Button onClick={handleCreatePage} disabled={creating}>
            <Plus className="w-4 h-4 mr-2" />
            {creating ? "Creating..." : "New Page"}
          </Button>
        </div>

        {/* Pages Grid */}
        {filteredPages.length === 0 ? (
          <div className="text-center py-12">
            <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">
              {searchQuery ? "No pages found" : "No pages yet"}
            </h3>
            <p className="text-muted-foreground mb-4">
              {searchQuery
                ? "Try adjusting your search terms"
                : "Create your first page to get started"}
            </p>
            {!searchQuery && (
              <Button onClick={handleCreatePage} disabled={creating}>
                <Plus className="w-4 h-4 mr-2" />
                Create your first page
              </Button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredPages.map((page) => (
              <div
                key={page.id}
                onClick={() => router.push(`/editor/${page.id}`)}
                className="p-4 border border-border rounded-lg hover:border-primary/50 hover:bg-muted/50 cursor-pointer transition-all group"
              >
                <div className="flex items-start justify-between mb-3">
                  <FileText className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Calendar className="w-3 h-3" />
                    {formatDate(page.last_edited)}
                  </div>
                </div>

                <h3 className="font-medium mb-2 group-hover:text-primary transition-colors line-clamp-2">
                  {page.title || "Untitled"}
                </h3>

                <p className="text-sm text-muted-foreground">
                  Last edited {formatDate(page.last_edited)}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* Quick Actions */}
        <div className="mt-12 p-6 border border-border rounded-lg bg-muted/20">
          <h3 className="font-semibold mb-4">Quick Actions</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <button
              onClick={handleCreatePage}
              disabled={creating}
              className="p-4 text-left border border-border rounded-lg hover:border-primary/50 hover:bg-background transition-all"
            >
              <Plus className="w-5 h-5 text-primary mb-2" />
              <div className="font-medium">Create Page</div>
              <div className="text-sm text-muted-foreground">
                Start with a blank page
              </div>
            </button>

            <button
              onClick={() => router.push("/dashboard")}
              className="p-4 text-left border border-border rounded-lg hover:border-primary/50 hover:bg-background transition-all"
            >
              <FileText className="w-5 h-5 text-primary mb-2" />
              <div className="font-medium">Dashboard</div>
              <div className="text-sm text-muted-foreground">
                View your overview
              </div>
            </button>

            <button
              onClick={() => router.push("/templates")}
              className="p-4 text-left border border-border rounded-lg hover:border-primary/50 hover:bg-background transition-all"
            >
              <FileText className="w-5 h-5 text-primary mb-2" />
              <div className="font-medium">Templates</div>
              <div className="text-sm text-muted-foreground">
                Browse templates
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
