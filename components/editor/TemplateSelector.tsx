
import { useState, useEffect } from "react";
import { X, FileText, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { pagesAPI, getTemplates } from "@/lib/api";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

interface Template {
  id: string;
  name: string;
  description: string;
  category: string;
  content_blocks: any[];
}

interface TemplateSelectorProps {
  isOpen: boolean;
  onClose: () => void;
}

export function TemplateSelector({ isOpen, onClose }: TemplateSelectorProps) {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (isOpen) {
      loadTemplates();
    }
  }, [isOpen]);

  const loadTemplates = async () => {
    try {
        // Fallback for earlier testing if backend isn't ready, but assuming seed ran: 
        // We will try to fetch from API. If API fails, we show empty or error.
        // Assuming there is an endpoint for getting templates.
        // If not, we might need to add one or use a hardcoded list for now as a fallback?
        // Let's try to fetch.
        
        // Note: The `getTemplates` function was seen in api.ts
        const res = await getTemplates();
        setTemplates(res.data || []);
    } catch (error) {
      console.error("Failed to load templates", error);
      // Fallback templates if API fails
       setTemplates([
         {id: '1', name: 'Blank Page', description: 'Start from scratch', category: 'general', content_blocks: []},
       ])
    } finally {
      setLoading(false);
    }
  };

  const handleSelectTemplate = async (template: Template) => {
    setCreating(true);
    try {
      const response = await pagesAPI.createPage({
        title: template.name === "Blank Page" ? "Untitled" : template.name,
        content: {
          blocks: {},
          meta: { order: [], version: "1.0.0" },
        },
        content_blocks: template.content_blocks,
      });

      if (response.data) {
        toast.success("Page created from template!");
        router.push(`/editor/${response.data.id}`);
        onClose();
      }
    } catch (error) {
      console.error("Failed to create page:", error);
      toast.error("Failed to create page");
    } finally {
      setCreating(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl h-[80vh] flex flex-col p-0 overflow-hidden bg-background">
        <DialogHeader className="p-6 pb-2">
          <DialogTitle className="text-2xl font-bold">Choose a Template</DialogTitle>
        </DialogHeader>
        
        <div className="flex-1 overflow-y-auto p-6 pt-0">
            {loading ? (
                <div className="flex items-center justify-center h-40">
                    <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full"></div>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {/* Always show Blank first */}
                    <div 
                        onClick={() => handleSelectTemplate({id: 'blank', name: 'Untitled', description: 'Start with a clean slate.', category: 'general', content_blocks: []})} 
                        className="group border border-border hover:border-primary cursor-pointer rounded-xl p-4 transition-all hover:shadow-md bg-card"
                    >
                         <div className="h-32 bg-muted/30 rounded-lg mb-4 flex items-center justify-center group-hover:bg-primary/5 transition-colors">
                            <FileText className="w-8 h-8 text-muted-foreground group-hover:text-primary" />
                         </div>
                         <h3 className="font-semibold text-lg mb-1">Blank Page</h3>
                         <p className="text-sm text-muted-foreground">Start from scratch</p>
                    </div>

                    {templates.map((tpl) => (
                        <div 
                            key={tpl.id} 
                            onClick={() => handleSelectTemplate(tpl)} 
                            className="group border border-border hover:border-primary cursor-pointer rounded-xl p-4 transition-all hover:shadow-md bg-card"
                        >
                             <div className="h-32 bg-muted/30 rounded-lg mb-4 p-3 overflow-hidden group-hover:bg-primary/5 transition-colors relative">
                                {/* Mini Preview */}
                                <div className="scale-[0.4] origin-top-left w-[250%] text-xs text-muted-foreground select-none pointer-events-none">
                                    {tpl.content_blocks.slice(0, 3).map((b, i) => (
                                        <div key={i} className="mb-2">
                                            {b.type.includes('heading') ? <div className="h-3 w-3/4 bg-current opacity-50 rounded mb-1"/> : <div className="h-2 w-full bg-current opacity-20 rounded"/>}
                                        </div>
                                    ))}
                                </div>
                             </div>
                             <h3 className="font-semibold text-lg mb-1">{tpl.name}</h3>
                             <p className="text-sm text-muted-foreground line-clamp-2">{tpl.description}</p>
                        </div>
                    ))}
                </div>
            )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
