import { EyeIcon } from "lucide-react";

interface TilePagePreviewProps {
  page: {
    id: number;
    name: string;
    emoji: string;
    blocks: any[];
  };
  onClick: () => void;
}

export const TilePagePreview = ({ page, onClick }: TilePagePreviewProps) => {
  return (
    <div
      id="#preview-open-page"
      onClick={onClick}
      className="p-4 md:p-6 rounded-[12px] bg-[--color-card] border border-[--color-border] shadow-[var(--shadow-card)] cursor-pointer hover:shadow-[0_0_0_1px_rgba(99,102,241,0.1)] dark:hover:shadow-[0_0_12px_rgba(99,102,241,0.15)] transition-all duration-300 space-y-4"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <EyeIcon />
          <h2>Recent Activity</h2>
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <span className="text-2xl">{page.emoji}</span>
          <h2>{page.name}</h2>
        </div>

        <div className="space-y-2 pl-2 border-l-2 border-[--color-border]">
          {page.blocks.slice(0, 3).map((block, idx) => (
            <div key={idx} className="pl-3">
              {block.type === "heading" && (
                <p className="text-[--color-text-muted]">{block.content}</p>
              )}
              {block.type === "paragraph" && (
                <p className="caption text-[--color-text-muted] line-clamp-2">
                  {block.content}
                </p>
              )}
              {block.type === "todo" && (
                <div className="flex items-center gap-2 caption text-[--color-text-muted]">
                  <input
                    type="checkbox"
                    checked={block.completed}
                    readOnly
                    className="rounded accent-[--color-accent]"
                  />
                  <span className={block.completed ? "line-through" : ""}>
                    {block.content}
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="pt-3 border-t border-[--color-border]">
          <span className="caption text-[--color-accent] flex items-center gap-1">
            Open page <span>→</span>
          </span>
        </div>
      </div>
    </div>
  );
};
