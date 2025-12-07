"use client";

import { useState, useRef, useEffect } from "react";
import { Check } from "lucide-react";

interface TodoBlockProps {
  block: {
    id: string;
    type: string;
    text: string;
    checked?: boolean;
    created_at: string;
    updated_at: string;
  };
  onChange: (blockId: string, updates: any) => void;
  onDelete: (blockId: string) => void;
  onFocus: () => void;
  isActive: boolean;
  onComplete?: () => void;
}

export function TodoBlock({
  block,
  onChange,
  onDelete,
  onFocus,
  isActive,
  onComplete,
}: TodoBlockProps) {
  const [text, setText] = useState(block.text || "");
  const [checked, setChecked] = useState(block.checked || false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setText(block.text || "");
    setChecked(block.checked || false);
  }, [block.text, block.checked]);

  const handleTextChange = (newText: string) => {
    setText(newText);
    onChange(block.id, {
      text: newText,
      updated_at: new Date().toISOString(),
    });
  };

  const handleToggleCheck = () => {
    const newChecked = !checked;
    setChecked(newChecked);
    onChange(block.id, {
      checked: newChecked,
      updated_at: new Date().toISOString(),
    });

    // Call onComplete if todo is being checked
    if (newChecked && onComplete) {
      onComplete();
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
      <div className="flex items-start gap-3">
        <button
          onClick={handleToggleCheck}
          className={`mt-1 w-5 h-5 rounded border-2 transition-all flex items-center justify-center ${
            checked
              ? "bg-primary border-primary text-primary-foreground"
              : "border-muted-foreground hover:border-primary"
          }`}
        >
          {checked && <Check className="w-3 h-3" />}
        </button>

        <div className="flex-1">
          <textarea
            ref={textareaRef}
            value={text}
            onChange={(e) => handleTextChange(e.target.value)}
            onFocus={onFocus}
            onKeyDown={handleKeyDown}
            placeholder="Todo item"
            className={`w-full bg-transparent border-none outline-none resize-none placeholder:text-muted-foreground ${
              checked ? "line-through text-muted-foreground" : ""
            }`}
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
    </div>
  );
}
