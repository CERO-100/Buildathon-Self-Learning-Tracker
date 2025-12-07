"use client";

import { useState, useRef, useEffect } from "react";

interface TextBlockProps {
  block: {
    id: string;
    type: string;
    text: string;
    created_at: string;
    updated_at: string;
  };
  onChange: (blockId: string, updates: any) => void;
  onDelete: (blockId: string) => void;
  onFocus: () => void;
  isActive: boolean;
  onSlashCommand?: (
    blockId: string,
    position: { x: number; y: number }
  ) => void;
}

export function TextBlock({
  block,
  onChange,
  onDelete,
  onFocus,
  isActive,
  onSlashCommand,
}: TextBlockProps) {
  const [text, setText] = useState(block.text || "");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setText(block.text || "");
  }, [block.text]);

  const handleTextChange = (newText: string) => {
    setText(newText);
    onChange(block.id, {
      text: newText,
      updated_at: new Date().toISOString(),
    });

    // Handle slash command
    if (newText === "/" && onSlashCommand && textareaRef.current) {
      const rect = textareaRef.current.getBoundingClientRect();
      onSlashCommand(block.id, {
        x: rect.left,
        y: rect.bottom + window.scrollY,
      });
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && text === "") {
      e.preventDefault();
      onDelete(block.id);
    }
  };

  return (
    <div
      className={`group relative py-2 ${
        isActive ? "ring-2 ring-primary/20 rounded-lg" : ""
      }`}
    >
      <textarea
        ref={textareaRef}
        value={text}
        onChange={(e) => handleTextChange(e.target.value)}
        onFocus={onFocus}
        onKeyDown={handleKeyDown}
        placeholder="Type '/' for commands, or start writing..."
        className="w-full bg-transparent border-none outline-none resize-none placeholder:text-muted-foreground"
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
  );
}
