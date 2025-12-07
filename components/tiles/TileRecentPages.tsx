import { ClockIcon, TagIcon } from "lucide-react";

interface TileRecentPagesProps {
  pages: any[];
  onPageClick: (pageId: string) => void;
  className?: string;
}

// ✅ Add formatDate helper function
const formatDate = (dateString: string) => {
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch (error) {
    return "Invalid date";
  }
};

export function TileRecentPages({
  pages = [],
  onPageClick,
}: TileRecentPagesProps) {
  const handlePageClick = (pageId: string) => {
    // ✅ Add validation
    if (!pageId) {
      console.error("Page ID is undefined");
      return;
    }
    onPageClick(pageId);
  };

  return (
    <div className="bg-card border border-border rounded-2xl p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">Recent Pages</h3>
        <span className="text-xs text-muted-foreground">
          {pages.length} pages
        </span>
      </div>

      <div className="space-y-3">
        {pages.length > 0 ? (
          pages.slice(0, 5).map((page) => (
            <div
              key={page.id || `recent-page-${Math.random()}`} // ✅ Fixed: Added unique key
              onClick={() => handlePageClick(page.id)}
              className="flex items-start gap-3 p-3 rounded-lg hover:bg-muted/50 cursor-pointer transition-all group"
            >
              <div className="flex-shrink-0 mt-1">
                <span className="text-lg">📄</span>
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-medium text-sm group-hover:text-primary transition-colors truncate">
                  {page.title || "Untitled"}
                </h4>
                <p className="text-xs text-muted-foreground mt-1">
                  {formatDate(page.last_edited)}
                  {/* ✅ Debug info - remove in production */}
                  <span className="ml-2">ID: {page.id || "No ID"}</span>
                </p>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center text-muted-foreground text-sm py-4">
            No pages yet
          </div>
        )}
      </div>
    </div>
  );
}
