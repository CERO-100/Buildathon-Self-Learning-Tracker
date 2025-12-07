import { useState, useEffect } from "react";
import { X, FileText, Clock, Plus, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { pagesAPI } from "@/lib/api";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { TemplateSelector } from "./TemplateSelector";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface EditorSidebarProps {
  onClose: () => void;
  currentPageId: string;
}

export function EditorSidebar({ onClose, currentPageId }: EditorSidebarProps) {
  const [pages, setPages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);
  const router = useRouter();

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
  }, [isTemplateModalOpen]); // Reload pages when template modal closes (in case new page created)

  const handlePageClick = (pageId: string) => {
    if (pageId && pageId !== currentPageId) {
      router.push(`/editor/${pageId}`);
    }
  };

  const handleCreatePage = async () => {
    // Immediate blank page creation
    try {
      const response = await pagesAPI.createPage({
        title: "Untitled",
        content: {
          blocks: {},
          meta: { order: [], version: "1.0.0" },
        },
        content_blocks: [],
      });

      if (response.data) {
        toast.success("New page created!");
        router.push(`/editor/${response.data.id}`);
        // Add to local list immediately
        setPages((prev: any) => [response.data, ...prev]);
      }
    } catch (error) {
      console.error("Failed to create page:", error);
      toast.error("Failed to create page");
    }
  };

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
    } catch (error) {
      return "Invalid date";
    }
  };

  return (
    <div className="w-80 h-full bg-card border-r border-border flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-border flex items-center justify-between">
        <h2 className="font-semibold">All Pages</h2>
        <div className="flex items-center gap-2">
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button size="sm" variant="outline" className="text-xs gap-1">
                    <Plus className="w-3 h-3" />
                    New
                    <ChevronDown className="w-3 h-3 opacity-50" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={handleCreatePage}>
                        Blank Page
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setIsTemplateModalOpen(true)}>
                        From Template...
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
          
          <button
            onClick={onClose}
            className="p-1 rounded-md hover:bg-muted transition-colors lg:hidden"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Pages List */}
      <div className="flex-1 overflow-y-auto p-2">
        {loading ? (
          <div className="text-center py-8">
            <div className="h-6 w-6 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
            <p className="text-sm text-muted-foreground">Loading pages...</p>
          </div>
        ) : pages.length > 0 ? (
          <div className="space-y-1">
            {pages.map((page: any) => (
              <div
                key={page.id || `sidebar-page-${Math.random()}`}
                onClick={() => handlePageClick(page.id)}
                className={`
                  p-3 rounded-lg cursor-pointer transition-all group
                  ${
                    page.id === currentPageId
                      ? "bg-primary/10 border border-primary/20"
                      : "hover:bg-muted/50"
                  }
                `}
              >
                <div className="flex items-start gap-2">
                  <FileText className="w-4 h-4 mt-0.5 text-muted-foreground" />
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-medium truncate">
                      {page.title || "Untitled"}
                    </h3>
                    <div className="flex items-center gap-1 mt-1">
                      <Clock className="w-3 h-3 text-muted-foreground" />
                      <span className="text-xs text-muted-foreground">
                        {formatDate(page.last_edited)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <FileText className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
            <p className="text-sm text-muted-foreground mb-4">No pages yet</p>
            <Button onClick={handleCreatePage} size="sm" variant="outline">
              <Plus className="w-4 h-4 mr-2" />
              Create Page
            </Button>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-border">
        <Button
          onClick={() => router.push("/dashboard")}
          variant="outline"
          className="w-full"
          size="sm"
        >
          Back to Dashboard
        </Button>
      </div>
      
      <TemplateSelector 
        isOpen={isTemplateModalOpen} 
        onClose={() => setIsTemplateModalOpen(false)} 
      />
    </div>
  );
}
