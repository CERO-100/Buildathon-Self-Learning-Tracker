"use client";

import { useState, useEffect } from "react";
import {
  Type,
  Heading1,
  Heading2,
  Heading3,
  CheckSquare,
  List,
  ListOrdered,
  Quote,
  Code,
  Minus,
  Image,
  Link,
} from "lucide-react";

interface SlashMenuProps {
  position: { x: number; y: number };
  onSelect: (blockType: string) => void;
  onClose: () => void;
}

const menuItems = [
  {
    id: "paragraph",
    label: "Paragraph",
    description: "Just start writing with plain text.",
    icon: Type,
    keywords: ["paragraph", "text", "p"],
  },
  {
    id: "heading1",
    label: "Heading 1",
    description: "Big section heading.",
    icon: Heading1,
    keywords: ["heading1", "h1", "title"],
  },
  {
    id: "heading2",
    label: "Heading 2",
    description: "Medium section heading.",
    icon: Heading2,
    keywords: ["heading2", "h2", "subtitle"],
  },
  {
    id: "heading3",
    label: "Heading 3",
    description: "Small section heading.",
    icon: Heading3,
    keywords: ["heading3", "h3"],
  },
  {
    id: "todo",
    label: "To-do list",
    description: "Track tasks with a to-do list.",
    icon: CheckSquare,
    keywords: ["todo", "task", "check", "checkbox"],
  },
  {
    id: "bulletList",
    label: "Bulleted list",
    description: "Create a simple bulleted list.",
    icon: List,
    keywords: ["bullet", "list", "ul"],
  },
  {
    id: "numberedList",
    label: "Numbered list",
    description: "Create a list with numbering.",
    icon: ListOrdered,
    keywords: ["numbered", "list", "ol", "ordered"],
  },
  {
    id: "quote",
    label: "Quote",
    description: "Capture a quote.",
    icon: Quote,
    keywords: ["quote", "blockquote", "citation"],
  },
  {
    id: "code",
    label: "Code",
    description: "Capture a code snippet.",
    icon: Code,
    keywords: ["code", "snippet", "pre"],
  },
  {
    id: "divider",
    label: "Divider",
    description: "Visually divide blocks.",
    icon: Minus,
    keywords: ["divider", "separator", "hr", "line"],
  },
];

export function SlashMenu({ position, onSelect, onClose }: SlashMenuProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [searchTerm, setSearchTerm] = useState("");

  const filteredItems = menuItems.filter(
    (item) =>
      item.label.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.keywords.some((keyword) =>
        keyword.includes(searchTerm.toLowerCase())
      )
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case "ArrowDown":
          e.preventDefault();
          setSelectedIndex((prev) =>
            prev < filteredItems.length - 1 ? prev + 1 : 0
          );
          break;
        case "ArrowUp":
          e.preventDefault();
          setSelectedIndex((prev) =>
            prev > 0 ? prev - 1 : filteredItems.length - 1
          );
          break;
        case "Enter":
          e.preventDefault();
          if (filteredItems[selectedIndex]) {
            onSelect(filteredItems[selectedIndex].id);
          }
          break;
        case "Escape":
          e.preventDefault();
          onClose();
          break;
        default:
          // Handle search input
          if (e.key.length === 1) {
            setSearchTerm((prev) => prev + e.key);
            setSelectedIndex(0);
          } else if (e.key === "Backspace") {
            setSearchTerm((prev) => prev.slice(0, -1));
            setSelectedIndex(0);
          }
      }
    };

    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Element;
      if (!target.closest("[data-slash-menu]")) {
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [filteredItems, selectedIndex, onSelect, onClose]);

  // Reset selection when filtered items change
  useEffect(() => {
    if (selectedIndex >= filteredItems.length) {
      setSelectedIndex(0);
    }
  }, [filteredItems, selectedIndex]);

  return (
    <div
      data-slash-menu
      className="fixed z-50 bg-popover border border-border rounded-lg shadow-lg min-w-[280px] max-h-[400px] overflow-y-auto"
      style={{
        left: position.x,
        top: position.y,
      }}
    >
      {/* Search indicator */}
      {searchTerm && (
        <div className="px-3 py-2 text-xs text-muted-foreground border-b border-border">
          Search: "{searchTerm}"
        </div>
      )}

      <div className="py-2">
        {filteredItems.length > 0 ? (
          filteredItems.map((item, index) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => onSelect(item.id)}
                className={`w-full flex items-start gap-3 px-3 py-2 text-left hover:bg-accent transition-colors ${
                  index === selectedIndex ? "bg-accent" : ""
                }`}
              >
                <div className="flex-shrink-0 mt-1">
                  <Icon className="w-4 h-4 text-muted-foreground" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm">{item.label}</div>
                  <div className="text-xs text-muted-foreground line-clamp-1">
                    {item.description}
                  </div>
                </div>
              </button>
            );
          })
        ) : (
          <div className="px-3 py-6 text-center text-sm text-muted-foreground">
            No blocks found for "{searchTerm}"
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="px-3 py-2 border-t border-border text-xs text-muted-foreground">
        <div className="flex items-center justify-between">
          <span>↑↓ to navigate</span>
          <span>↵ to select</span>
          <span>ESC to close</span>
        </div>
      </div>
    </div>
  );
}
