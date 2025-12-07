"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { X, FileText, Tag, Layout, Sparkles } from "lucide-react";

interface ModalCreatePageProps {
  show: boolean;
  onClose: () => void;
  onCreate: (data: {
    name: string;
    template: string;
    tags: string[];
    addToDashboard: boolean;
  }) => void;
  selectedTemplate?: any; // ✅ Add template prop
}

export const ModalCreatePage = ({
  show,
  onClose,
  onCreate,
  selectedTemplate, // ✅ Add prop
}: ModalCreatePageProps) => {
  const [pageName, setPageName] = useState("");
  const [selectedTemplateLocal, setSelectedTemplateLocal] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [newTag, setNewTag] = useState("");
  const [addToDashboard, setAddToDashboard] = useState(false);

  // ✅ Pre-fill form when template is selected
  useEffect(() => {
    if (selectedTemplate && show) {
      setPageName(selectedTemplate.name || "");
      setSelectedTemplateLocal(
        selectedTemplate.id || selectedTemplate.name || ""
      );
      setTags(selectedTemplate.tags || []);
    }
  }, [selectedTemplate, show]);

  // ✅ Clear form when modal closes
  useEffect(() => {
    if (!show) {
      setPageName("");
      setSelectedTemplateLocal("");
      setTags([]);
      setNewTag("");
      setAddToDashboard(false);
    }
  }, [show]);

  const handleAddTag = () => {
    if (newTag.trim() && !tags.includes(newTag.trim())) {
      setTags([...tags, newTag.trim()]);
      setNewTag("");
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((tag) => tag !== tagToRemove));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!pageName.trim()) {
      return;
    }

    onCreate({
      name: pageName.trim(),
      template: selectedTemplateLocal,
      tags,
      addToDashboard,
    });
  };

  const templateOptions = [
    {
      id: "blank",
      name: "Blank Page",
      emoji: "📄",
      description: "Start with a clean slate",
    },
    {
      id: "notes",
      name: "Meeting Notes",
      emoji: "📝",
      description: "Structured note-taking template",
    },
    {
      id: "journal",
      name: "Daily Journal",
      emoji: "📖",
      description: "Reflect on your day",
    },
    {
      id: "goals",
      name: "Goal Planning",
      emoji: "🎯",
      description: "Plan and track your objectives",
    },
    {
      id: "research",
      name: "Research Notes",
      emoji: "🔬",
      description: "Organize your research findings",
    },
    {
      id: "project",
      name: "Project Plan",
      emoji: "📋",
      description: "Structure your project workflow",
    },
  ];

  if (!show) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-card border border-border rounded-2xl w-full max-w-lg shadow-2xl animate-in zoom-in slide-in-from-bottom-4 duration-300">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
                <FileText className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h2 className="text-xl font-semibold">
                  {selectedTemplate
                    ? `Create from "${selectedTemplate.name}"`
                    : "Create New Page"}
                </h2>
                <p className="text-sm text-muted-foreground">
                  Start building your next great idea
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-muted transition-colors"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* ✅ Show template info if using template */}
          {selectedTemplate && (
            <div className="mb-6 p-4 bg-primary/10 rounded-xl border border-primary/20">
              <div className="flex items-center gap-3">
                <span className="text-2xl">
                  {selectedTemplate.emoji || "📄"}
                </span>
                <div>
                  <p className="font-medium text-primary">
                    Using template: {selectedTemplate.name}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {selectedTemplate.description}
                  </p>
                </div>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Page Name */}
            <div className="space-y-2">
              <Label htmlFor="pageName" className="text-sm font-medium">
                Page Name
              </Label>
              <Input
                id="pageName"
                type="text"
                placeholder="Enter page name..."
                value={pageName}
                onChange={(e) => setPageName(e.target.value)}
                className="h-11"
                required
                autoFocus
              />
            </div>

            {/* Template Selection - Only show if no template pre-selected */}
            {!selectedTemplate && (
              <div className="space-y-3">
                <Label className="text-sm font-medium flex items-center gap-2">
                  <Layout className="w-4 h-4" />
                  Choose Template
                </Label>
                <div className="grid grid-cols-2 gap-3 max-h-48 overflow-y-auto">
                  {templateOptions.map((template) => (
                    <button
                      key={template.id}
                      type="button"
                      onClick={() => setSelectedTemplateLocal(template.id)}
                      className={`p-3 rounded-lg border-2 text-left transition-all ${
                        selectedTemplateLocal === template.id
                          ? "border-primary bg-primary/5"
                          : "border-border hover:border-primary/50 hover:bg-muted/50"
                      }`}
                    >
                      <div className="flex items-start gap-2">
                        <span className="text-lg">{template.emoji}</span>
                        <div className="min-w-0 flex-1">
                          <div className="font-medium text-sm">
                            {template.name}
                          </div>
                          <div className="text-xs text-muted-foreground line-clamp-2">
                            {template.description}
                          </div>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Tags */}
            <div className="space-y-3">
              <Label className="text-sm font-medium flex items-center gap-2">
                <Tag className="w-4 h-4" />
                Tags (Optional)
              </Label>

              <div className="flex gap-2">
                <Input
                  type="text"
                  placeholder="Add a tag..."
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddTag();
                    }
                  }}
                  className="flex-1"
                />
                <Button
                  type="button"
                  onClick={handleAddTag}
                  variant="outline"
                  size="sm"
                  disabled={!newTag.trim()}
                >
                  Add
                </Button>
              </div>

              {tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 px-3 py-1 bg-primary/10 text-primary rounded-full text-sm"
                    >
                      {tag}
                      <button
                        type="button"
                        onClick={() => handleRemoveTag(tag)}
                        className="hover:bg-primary/20 rounded-full p-0.5 transition-colors"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Options */}
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-primary" />
                  <div>
                    <div className="font-medium text-sm">Add to Dashboard</div>
                    <div className="text-xs text-muted-foreground">
                      Pin this page to your dashboard for quick access
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setAddToDashboard(!addToDashboard)}
                  className={`w-11 h-6 rounded-full transition-colors relative ${
                    addToDashboard ? "bg-primary" : "bg-border"
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white absolute top-0.5 transition-transform ${
                      addToDashboard ? "translate-x-5" : "translate-x-0.5"
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="flex-1"
                disabled={!pageName.trim()}
              >
                Create Page
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
