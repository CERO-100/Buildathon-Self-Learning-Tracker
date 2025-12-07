"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { SlashMenu } from "./SlashMenu";

interface YooptaEditorWrapperProps {
  content: any;
  onChange: (content: any) => void;
  onTodoComplete?: (blockId: string) => void;
  placeholder?: string;
}

export function YooptaEditorWrapper({
  content,
  onChange,
  onTodoComplete,
  placeholder = "Start writing...",
}: YooptaEditorWrapperProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const [showSlashMenu, setShowSlashMenu] = useState(false);
  const [slashMenuPosition, setSlashMenuPosition] = useState({ x: 0, y: 0 });
  const [currentLine, setCurrentLine] = useState<HTMLElement | null>(null);

  // Handle slash command
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === "/") {
      const selection = window.getSelection();
      if (selection && selection.rangeCount > 0) {
        const range = selection.getRangeAt(0);
        const rect = range.getBoundingClientRect();

        setSlashMenuPosition({
          x: rect.left,
          y: rect.bottom + 5,
        });
        setShowSlashMenu(true);
        setCurrentLine(selection.anchorNode?.parentElement || null);
      }
    } else if (e.key === "Escape") {
      setShowSlashMenu(false);
    }
  }, []);

  // Handle slash menu selection
  const handleSlashMenuSelect = useCallback(
    (blockType: string) => {
      if (!currentLine || !editorRef.current) return;

      const blockId = `block-${Date.now()}`;
      let blockElement: HTMLElement;

      switch (blockType) {
        case "heading1":
          blockElement = document.createElement("h1");
          blockElement.className = "text-4xl font-bold mb-4 mt-6";
          blockElement.innerHTML = "Heading 1";
          break;
        case "heading2":
          blockElement = document.createElement("h2");
          blockElement.className = "text-3xl font-bold mb-3 mt-5";
          blockElement.innerHTML = "Heading 2";
          break;
        case "heading3":
          blockElement = document.createElement("h3");
          blockElement.className = "text-2xl font-bold mb-2 mt-4";
          blockElement.innerHTML = "Heading 3";
          break;
        case "paragraph":
          blockElement = document.createElement("p");
          blockElement.className = "mb-2";
          blockElement.innerHTML = "Type something...";
          break;
        case "todo":
          blockElement = document.createElement("div");
          blockElement.className = "flex items-center gap-2 mb-2 group";
          blockElement.innerHTML = `
          <input type="checkbox" class="rounded border-2 border-gray-300 text-primary focus:ring-primary focus:ring-offset-0 focus:ring-2" />
          <span class="flex-1" contenteditable="true">Todo item</span>
        `;
          break;
        case "bulletList":
          blockElement = document.createElement("ul");
          blockElement.className = "list-disc list-inside mb-2";
          blockElement.innerHTML = '<li contenteditable="true">List item</li>';
          break;
        case "numberedList":
          blockElement = document.createElement("ol");
          blockElement.className = "list-decimal list-inside mb-2";
          blockElement.innerHTML = '<li contenteditable="true">List item</li>';
          break;
        case "quote":
          blockElement = document.createElement("blockquote");
          blockElement.className =
            "border-l-4 border-primary pl-4 py-2 mb-4 italic bg-muted/50 rounded-r";
          blockElement.innerHTML = "Quote text...";
          break;
        case "code":
          blockElement = document.createElement("pre");
          blockElement.className =
            "bg-muted p-4 rounded-lg mb-4 font-mono text-sm overflow-x-auto";
          blockElement.innerHTML =
            '<code contenteditable="true">// Your code here</code>';
          break;
        case "divider":
          blockElement = document.createElement("hr");
          blockElement.className = "border-border my-6";
          break;
        default:
          blockElement = document.createElement("p");
          blockElement.className = "mb-2";
          blockElement.innerHTML = "Type something...";
      }

      blockElement.setAttribute("data-block-id", blockId);
      blockElement.setAttribute("contenteditable", "true");

      // Replace current line with new block
      if (currentLine.parentNode) {
        currentLine.parentNode.replaceChild(blockElement, currentLine);

        // Focus the new element
        setTimeout(() => {
          blockElement.focus();

          // Place cursor at the end
          const range = document.createRange();
          const selection = window.getSelection();
          range.selectNodeContents(blockElement);
          range.collapse(false);
          selection?.removeAllRanges();
          selection?.addRange(range);
        }, 0);
      }

      setShowSlashMenu(false);
      handleContentUpdate();
    },
    [currentLine]
  );

  // Update content
  const handleContentUpdate = useCallback(() => {
    if (!editorRef.current) return;

    const blocks: { [key: string]: any } = {};
    const order: string[] = [];

    const elements = editorRef.current.querySelectorAll("[data-block-id]");
    elements.forEach((element, index) => {
      const blockId = element.getAttribute("data-block-id") || `block-${index}`;
      const tagName = element.tagName.toLowerCase();

      let blockType = "paragraph";
      if (tagName === "h1") blockType = "heading1";
      else if (tagName === "h2") blockType = "heading2";
      else if (tagName === "h3") blockType = "heading3";
      else if (tagName === "ul") blockType = "bulletList";
      else if (tagName === "ol") blockType = "numberedList";
      else if (tagName === "blockquote") blockType = "quote";
      else if (tagName === "pre") blockType = "code";
      else if (tagName === "hr") blockType = "divider";
      else if (element.querySelector('input[type="checkbox"]'))
        blockType = "todo";

      blocks[blockId] = {
        id: blockId,
        type: blockType,
        props: {
          nodeType: "block",
          text: element.textContent || "",
          checked:
            blockType === "todo"
              ? element.querySelector("input")?.checked || false
              : undefined,
        },
      };

      order.push(blockId);
    });

    const newContent = {
      blocks,
      meta: { order, version: "1.0.0" },
    };

    onChange(newContent);
  }, [onChange]);

  // Initialize editor content
  useEffect(() => {
    if (!editorRef.current || !content) return;

    const { blocks = {}, meta = { order: [] } } = content;

    if (Object.keys(blocks).length === 0) {
      // Empty editor - add a placeholder paragraph
      editorRef.current.innerHTML = `
        <p data-block-id="initial-block" contenteditable="true" class="mb-2 text-muted-foreground">
          ${placeholder}
        </p>
      `;
    } else {
      // Render existing blocks
      let html = "";
      meta.order.forEach((blockId: string) => {
        const block = blocks[blockId];
        if (!block) return;

        const text = block.props?.text || "";

        switch (block.type) {
          case "heading1":
            html += `<h1 data-block-id="${blockId}" contenteditable="true" class="text-4xl font-bold mb-4 mt-6">${text}</h1>`;
            break;
          case "heading2":
            html += `<h2 data-block-id="${blockId}" contenteditable="true" class="text-3xl font-bold mb-3 mt-5">${text}</h2>`;
            break;
          case "heading3":
            html += `<h3 data-block-id="${blockId}" contenteditable="true" class="text-2xl font-bold mb-2 mt-4">${text}</h3>`;
            break;
          case "todo":
            const checked = block.props?.checked ? "checked" : "";
            html += `
              <div data-block-id="${blockId}" class="flex items-center gap-2 mb-2 group">
                <input type="checkbox" ${checked} class="rounded border-2 border-gray-300 text-primary focus:ring-primary focus:ring-offset-0 focus:ring-2" />
                <span class="flex-1" contenteditable="true">${text}</span>
              </div>`;
            break;
          case "bulletList":
            html += `<ul data-block-id="${blockId}" class="list-disc list-inside mb-2"><li contenteditable="true">${text}</li></ul>`;
            break;
          case "numberedList":
            html += `<ol data-block-id="${blockId}" class="list-decimal list-inside mb-2"><li contenteditable="true">${text}</li></ol>`;
            break;
          case "quote":
            html += `<blockquote data-block-id="${blockId}" contenteditable="true" class="border-l-4 border-primary pl-4 py-2 mb-4 italic bg-muted/50 rounded-r">${text}</blockquote>`;
            break;
          case "code":
            html += `<pre data-block-id="${blockId}" class="bg-muted p-4 rounded-lg mb-4 font-mono text-sm overflow-x-auto"><code contenteditable="true">${text}</code></pre>`;
            break;
          case "divider":
            html += `<hr data-block-id="${blockId}" class="border-border my-6" />`;
            break;
          default:
            html += `<p data-block-id="${blockId}" contenteditable="true" class="mb-2">${text}</p>`;
        }
      });

      editorRef.current.innerHTML = html;
    }
  }, [content, placeholder]);

  // Add event listeners
  useEffect(() => {
    const editor = editorRef.current;
    if (!editor) return;

    editor.addEventListener("keydown", handleKeyDown);
    editor.addEventListener("input", handleContentUpdate);

    return () => {
      editor.removeEventListener("keydown", handleKeyDown);
      editor.removeEventListener("input", handleContentUpdate);
    };
  }, [handleKeyDown, handleContentUpdate]);

  return (
    <div className="relative">
      <div
        ref={editorRef}
        className="min-h-[400px] p-4 rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary/20 prose max-w-none"
        style={{
          fontSize: "16px",
          lineHeight: "1.6",
          color: "var(--foreground)",
        }}
      />

      {showSlashMenu && (
        <SlashMenu
          position={slashMenuPosition}
          onSelect={handleSlashMenuSelect}
          onClose={() => setShowSlashMenu(false)}
        />
      )}
    </div>
  );
}
