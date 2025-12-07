import { Button } from "../atoms/Button";

interface TileTemplatesProps {
  templates: {
    id: number;
    name: string;
    description: string;
    icon: string;
    emoji?: string;
    category?: string;
  }[];
  onUseTemplate: (templateData?: any) => void; // ✅ Updated to accept template data
  className?: string;
}

export function TileTemplates({
  templates = [],
  onUseTemplate,
  className = "",
}: TileTemplatesProps) {
  const handleUseTemplate = (template: any) => {
    // ✅ Pass template data instead of just calling onNewPage
    onUseTemplate(template);
  };

  return (
    <div
      className={`bg-card border border-border rounded-2xl p-6 ${className}`}
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">Quick Templates</h3>
        <span className="text-xs text-muted-foreground">
          {templates.length} available
        </span>
      </div>

      <div className="space-y-3">
        {templates.length > 0 ? (
          templates.slice(0, 4).map((template) => (
            <button
              key={template.id || `template-${Math.random()}`} // ✅ Added unique key
              onClick={() => handleUseTemplate(template)}
              className="w-full text-left p-3 rounded-lg bg-muted/50 hover:bg-muted/70 transition-all group border border-transparent hover:border-primary/20"
            >
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 mt-1">
                  <span className="text-lg">{template.emoji || "📄"}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-sm group-hover:text-primary transition-colors truncate">
                    {template.name || "Untitled Template"}
                  </h4>
                  <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                    {template.description || "No description available"}
                  </p>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                      {template.category || "General"}
                    </span>
                  </div>
                </div>
              </div>
            </button>
          ))
        ) : (
          <div className="text-center text-muted-foreground text-sm py-4">
            No templates available
          </div>
        )}
      </div>

      {templates.length > 4 && (
        <button
          onClick={() => onUseTemplate()} // Show all templates
          className="w-full mt-3 text-xs text-primary hover:underline"
        >
          View all templates
        </button>
      )}
    </div>
  );
}
