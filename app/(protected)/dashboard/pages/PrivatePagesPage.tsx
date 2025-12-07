import { Toolbar } from "@/components/molecules/Toolbar";
import {
  PlusIcon,
  TagIcon,
  ClockIcon,
  TrashIcon,
  MoreVertical,
  Edit,
  Trash2,
  Archive,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { pagesAPI } from "@/lib/api";
import { toast } from "sonner";

interface PrivatePagesPageProps {
  pages: any[];
  user: any;
  onNewPage: () => void;
  onOpenPage: (pageId: string) => void;
}

export const PrivatePagesPage = ({
  pages,
  user,
  onNewPage,
  onOpenPage,
}: PrivatePagesPageProps) => {
  const router = useRouter();
  const [showDeletedPages, setShowDeletedPages] = useState(false);
  const [deletedPages, setDeletedPages] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // ✅ Enhanced page opening with validation
  const handleOpenPage = (pageId: string) => {
    if (!pageId || pageId === "undefined" || pageId === "null") {
      console.error("❌ Page ID is invalid:", pageId);
      toast.error("Cannot open page: Invalid page ID");
      return;
    }

    console.log("✅ Opening page with valid ID:", pageId);
    router.push(`/editor/${pageId}`);
  };

  // ✅ Handle soft delete
  const handleDeletePage = async (pageId: string, pageTitle: string) => {
    if (!confirm(`Are you sure you want to move "${pageTitle}" to trash?`)) {
      return;
    }

    try {
      await pagesAPI.deletePage(pageId);
      toast.success(`"${pageTitle}" moved to trash`);

      // Refresh the page list
      window.location.reload();
    } catch (error) {
      console.error("Failed to delete page:", error);
      toast.error("Failed to delete page");
    }
  };

  // ✅ Load deleted pages
  const loadDeletedPages = async () => {
    setLoading(true);
    try {
      const response = await pagesAPI.getDeletedPages();
      setDeletedPages(Array.isArray(response.data) ? response.data : []);
      setShowDeletedPages(true);
    } catch (error) {
      console.error("Failed to load deleted pages:", error);
      toast.error("Failed to load deleted pages");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Restore page
  const handleRestorePage = async (pageId: string, pageTitle: string) => {
    try {
      await pagesAPI.restorePage(pageId);
      toast.success(`"${pageTitle}" restored successfully`);

      // Refresh deleted pages list
      loadDeletedPages();
    } catch (error) {
      console.error("Failed to restore page:", error);
      toast.error("Failed to restore page");
    }
  };

  // ✅ Permanent delete
  const handlePermanentDelete = async (pageId: string, pageTitle: string) => {
    if (
      !confirm(
        `Are you sure you want to permanently delete "${pageTitle}"? This action cannot be undone.`
      )
    ) {
      return;
    }

    try {
      await pagesAPI.hardDeletePage(pageId);
      toast.success(`"${pageTitle}" permanently deleted`);

      // Refresh deleted pages list
      loadDeletedPages();
    } catch (error) {
      console.error("Failed to permanently delete page:", error);
      toast.error("Failed to delete page permanently");
    }
  };

  return (
    <div className="flex-1 flex flex-col h-screen overflow-hidden">
      <Toolbar
        title={showDeletedPages ? "Deleted Pages" : "Private Pages"}
        showSearch
        userName={user.name}
        userAvatar={user.avatar}
      />

      <div className="flex-1 overflow-y-auto p-4 md:p-6">
        <div className="max-w-4xl mx-auto space-y-4">
          {/* Header actions */}
          <div className="flex justify-between items-center">
            <div className="flex gap-2">
              <Button onClick={onNewPage} className="flex items-center gap-2">
                <PlusIcon className="w-4 h-4" />
                Create New Page
              </Button>
            </div>

            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  if (showDeletedPages) {
                    setShowDeletedPages(false);
                  } else {
                    loadDeletedPages();
                  }
                }}
                disabled={loading}
              >
                <TrashIcon className="w-4 h-4 mr-2" />
                {showDeletedPages ? "Back to Pages" : "View Trash"}
              </Button>
            </div>
          </div>

          {/* Pages list */}
          <div className="space-y-2">
            {showDeletedPages ? (
              // Deleted pages view
              deletedPages.length > 0 ? (
                deletedPages.map((page: any) => (
                  <div
                    key={page.id || `deleted-page-${Math.random()}`}
                    className="p-3 md:p-4 rounded-lg bg-card border border-border hover:bg-muted/50 transition-all group"
                  >
                    <div className="flex items-start gap-3 md:gap-4">
                      <span className="text-2xl md:text-3xl opacity-50">
                        📄
                      </span>
                      <div className="flex-1 min-w-0">
                        <h2 className="mb-2 break-words font-medium opacity-75">
                          {page.title || "Untitled"}
                        </h2>
                        <div className="flex flex-wrap items-center gap-2 md:gap-4">
                          <div className="flex items-center gap-1">
                            <ClockIcon className="w-4 h-4 text-muted-foreground" />
                            <span className="text-sm text-muted-foreground">
                              Deleted:{" "}
                              {new Date(page.deleted_at).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleRestorePage(page.id, page.title)}
                        >
                          Restore
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() =>
                            handlePermanentDelete(page.id, page.title)
                          }
                        >
                          Delete Forever
                        </Button>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-12">
                  <TrashIcon className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground mb-4">No deleted pages</p>
                </div>
              )
            ) : // Active pages view
            pages.length > 0 ? (
              pages.map((page) => (
                <div
                  key={page.id || `page-${Math.random()}`}
                  className="p-3 md:p-4 rounded-lg bg-card border border-border hover:bg-muted/50 transition-all group"
                >
                  <div className="flex items-start gap-3 md:gap-4">
                    <span
                      className="text-2xl md:text-3xl cursor-pointer"
                      onClick={() => handleOpenPage(page.id)}
                    >
                      📄
                    </span>
                    <div
                      className="flex-1 min-w-0 cursor-pointer"
                      onClick={() => handleOpenPage(page.id)}
                    >
                      <h2 className="mb-2 group-hover:text-primary transition-colors break-words font-medium">
                        {page.title || "Untitled"}
                      </h2>
                      <div className="flex flex-wrap items-center gap-2 md:gap-4">
                        <div className="flex items-center gap-1">
                          <ClockIcon className="w-4 h-4 text-muted-foreground" />
                          <span className="text-sm text-muted-foreground">
                            {new Date(page.last_edited).toLocaleDateString()}
                          </span>
                        </div>
                        {page.linked_to_dashboard && (
                          <span className="px-2 py-0.5 rounded text-xs bg-primary/10 text-primary border border-primary/20 whitespace-nowrap">
                            On Dashboard
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenPage(page.id);
                        }}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeletePage(page.id, page.title);
                        }}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-12">
                <p className="text-muted-foreground mb-4">No pages yet</p>
                <Button onClick={onNewPage} variant="outline">
                  Create your first page
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
