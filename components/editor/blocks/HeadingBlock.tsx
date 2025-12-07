"use client";

import { useState, useRef, useEffect } from "react";
import { Heading1, Heading2, Heading3, ChevronDown } from "lucide-react";

interface HeadingBlockProps {
  block: {
    id: string;
    type: string;
    text: string;
    level?: 1 | 2 | 3;
    created_at: string;
    updated_at: string;
  };
  onChange: (blockId: string, updates: any) => void;
  onDelete: (blockId: string) => void;
  onFocus: () => void;
  isActive: boolean;
}

export function HeadingBlock({
  block,
  onChange,
  onDelete,
  onFocus,
  isActive,
}: HeadingBlockProps) {
  const [text, setText] = useState(block.text || "");
  const [level, setLevel] = useState<1 | 2 | 3>(block.level || 1);
  const [showLevelMenu, setShowLevelMenu] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setText(block.text || "");
    setLevel(block.level || 1);
  }, [block.text, block.level]);

  const handleTextChange = (newText: string) => {
    setText(newText);
    onChange(block.id, {
      text: newText,
      level,
      updated_at: new Date().toISOString(),
    });
  };

  const handleLevelChange = (newLevel: 1 | 2 | 3) => {
    setLevel(newLevel);
    setShowLevelMenu(false);
    onChange(block.id, {
      text,
      level: newLevel,
      updated_at: new Date().toISOString(),
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && text === "") {
      e.preventDefault();
      onDelete(block.id);
    }
  };

  const getLevelIcon = () => {
    switch (level) {
      case 1:
        return <Heading1 className="w-4 h-4" />;
      case 2:
        return <Heading2 className="w-4 h-4" />;
      case 3:
        return <Heading3 className="w-4 h-4" />;
      default:
        return <Heading1 className="w-4 h-4" />;
    }
  };

  const getHeadingClass = () => {
    switch (level) {
      case 1:
        return "text-3xl font-bold";
      case 2:
        return "text-2xl font-semibold";
      case 3:
        return "text-xl font-medium";
      default:
        return "text-3xl font-bold";
    }
  };

  const HeadingComponent = level === 1 ? "h1" : level === 2 ? "h2" : "h3";

  return (
    <div
      className={`group relative py-2 ${
        isActive ? "ring-2 ring-primary/20 rounded-lg" : ""
      }`}
    >
      <div className="flex items-start gap-2">
        {/* Heading Level Selector */}
        <div className="relative">
          <button
            onClick={() => setShowLevelMenu(!showLevelMenu)}
            className="flex items-center gap-1 px-2 py-1 text-muted-foreground hover:text-foreground hover:bg-muted rounded opacity-0 group-hover:opacity-100 transition-all"
            title={`Heading ${level}`}
          >
            {getLevelIcon()}
            <ChevronDown className="w-3 h-3" />
          </button>

          {showLevelMenu && (
            <div className="absolute top-full left-0 mt-1 bg-popover border border-border rounded-lg shadow-lg z-10 min-w-[120px]">
              {[1, 2, 3].map((h) => (
                <button
                  key={h}
                  onClick={() => handleLevelChange(h as 1 | 2 | 3)}
                  className={`w-full flex items-center gap-2 px-3 py-2 text-left hover:bg-accent hover:text-accent-foreground transition-colors ${
                    level === h ? "bg-accent text-accent-foreground" : ""
                  }`}
                >
                  {h === 1 && <Heading1 className="w-4 h-4" />}
                  {h === 2 && <Heading2 className="w-4 h-4" />}
                  {h === 3 && <Heading3 className="w-4 h-4" />}
                  Heading {h}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Heading Text */}
        <div className="flex-1">
          <textarea
            ref={textareaRef}
            value={text}
            onChange={(e) => handleTextChange(e.target.value)}
            onFocus={onFocus}
            onKeyDown={handleKeyDown}
            placeholder={`Heading ${level}`}
            className={`w-full bg-transparent border-none outline-none resize-none overflow-hidden ${getHeadingClass()} placeholder:text-muted-foreground`}
            rows={1}
            style={{
              minHeight: "auto",
              height: "auto",
            }}
            onInput={(e) => {
              const target = e.target as HTMLTextAreaElement;
              target.style.height = "auto";
              target.style.height = target.scrollHeight + "px";
            }}
          />
        </div>
      </div>

      {/* Click outside to close menu */}
      {showLevelMenu && (
        <div
          className="fixed inset-0 z-5"
          onClick={() => setShowLevelMenu(false)}
        />
      )}
    </div>
  );
}
