"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { TiptapEditor } from "./TiptapEditor";
import { SlashMenu } from "./SlashMenu";
import { v4 as uuidv4 } from "uuid";

interface PageBlock {
  id: string;
  type: "heading" | "text" | "todo" | "table" | "divider" | "rich-text";
  text?: string;
  content?: string; // For rich text content
  level?: number;
  checked?: boolean;
  data?: any;
  created_at: string;
  updated_at: string;
}

interface PageEditorProps {
  title: string;
  blocks: PageBlock[];
  onTitleChange: (title: string) => void;
  onBlocksChange: (blocks: PageBlock[]) => void;
  onTodoComplete?: (blockId: string) => void;
}

export function PageEditor({
  title,
  blocks,
  onTitleChange,
  onBlocksChange,
  onTodoComplete,
}: PageEditorProps) {
  const [activeBlockId, setActiveBlockId] = useState<string | null>(null);
  const [showSlashMenu, setShowSlashMenu] = useState(false);
  const [slashMenuPosition, setSlashMenuPosition] = useState({ x: 0, y: 0 });
  const [slashMenuBlockId, setSlashMenuBlockId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const editorRef = useRef<HTMLDivElement>(null);

  // Initialize with rich text block if no blocks exist
  useEffect(() => {
    if (blocks.length === 0) {
      const initialBlock: PageBlock = {
        id: uuidv4(),
        type: "rich-text",
        content: "",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      onBlocksChange([initialBlock]);
    }
  }, [blocks.length, onBlocksChange]);

  // Handle block changes
  const handleBlockChange = useCallback(
    (blockId: string, updates: Partial<PageBlock>) => {
      const updatedBlocks = blocks.map((block) =>
        block.id === blockId
          ? { ...block, ...updates, updated_at: new Date().toISOString() }
          : block
      );
      onBlocksChange(updatedBlocks);
    },
    [blocks, onBlocksChange]
  );

  // Handle block deletion
  const handleDeleteBlock = useCallback(
    (blockId: string) => {
      const updatedBlocks = blocks.filter((block) => block.id !== blockId);

      // Ensure at least one block exists
      if (updatedBlocks.length === 0) {
        const newBlock: PageBlock = {
          id: uuidv4(),
          type: "rich-text",
          content: "",
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };
        onBlocksChange([newBlock]);
      } else {
        onBlocksChange(updatedBlocks);
      }
    },
    [blocks, onBlocksChange]
  );

  // Add new block
  const handleAddBlock = useCallback(
    (type: string, data?: any, afterBlockId?: string) => {
      const newBlock: PageBlock = {
        id: uuidv4(),
        type: type as PageBlock["type"],
        content: type === "rich-text" ? "" : undefined,
        text: type !== "rich-text" ? "" : undefined,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        ...data,
      };

      let updatedBlocks: PageBlock[];

      if (afterBlockId) {
        const insertIndex =
          blocks.findIndex((block) => block.id === afterBlockId) + 1;
        updatedBlocks = [
          ...blocks.slice(0, insertIndex),
          newBlock,
          ...blocks.slice(insertIndex),
        ];
      } else {
        updatedBlocks = [...blocks, newBlock];
      }

      onBlocksChange(updatedBlocks);
      setActiveBlockId(newBlock.id);
      setShowSlashMenu(false);

      return newBlock.id;
    },
    [blocks, onBlocksChange]
  );

  // Handle slash command
  const handleSlashCommand = useCallback(
    (blockId: string, position: { x: number; y: number }) => {
      setSlashMenuBlockId(blockId);
      setSlashMenuPosition(position);
      setShowSlashMenu(true);
      setSearchQuery("");
    },
    []
  );

  // Handle slash menu selection
  const handleSlashMenuSelect = useCallback(
    (type: string, data?: any) => {
      if (slashMenuBlockId) {
        if (type === "rich-text") {
          // Keep as rich text block
          handleBlockChange(slashMenuBlockId, {
            type: "rich-text",
            content: "",
            text: undefined,
            ...data,
          });
        } else {
          // Convert to other block type
          handleBlockChange(slashMenuBlockId, {
            type: type as PageBlock["type"],
            text: "",
            content: undefined,
            ...data,
          });
        }
      }
      setShowSlashMenu(false);
      setSlashMenuBlockId(null);
    },
    [slashMenuBlockId, handleBlockChange]
  );

  // Handle key events for slash menu
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && showSlashMenu) {
        setShowSlashMenu(false);
        setSlashMenuBlockId(null);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [showSlashMenu]);

  // Click outside to close slash menu
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        showSlashMenu &&
        editorRef.current &&
        !editorRef.current.contains(event.target as Node)
      ) {
        setShowSlashMenu(false);
        setSlashMenuBlockId(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showSlashMenu]);

  return (
    <div
      ref={editorRef}
      className="w-full max-w-4xl mx-auto px-4 py-8 min-h-screen relative"
    >
      {/* Page Title */}
      <div className="mb-8">
        <input
          type="text"
          value={title}
          onChange={(e) => onTitleChange(e.target.value)}
          placeholder="Untitled"
          className="w-full text-4xl font-bold bg-transparent border-none outline-none placeholder:text-muted-foreground resize-none"
          style={{ lineHeight: "1.1" }}
        />
      </div>

      {/* Content Blocks */}
      <div className="space-y-4">
        {blocks.map((block) => {
          if (block.type === "rich-text") {
            return (
              <div
                key={block.id}
                className={`group relative ${
                  activeBlockId === block.id
                    ? "ring-2 ring-primary/20 rounded-lg"
                    : ""
                }`}
              >
                <TiptapEditor
                  content={block.content || ""}
                  onChange={(content) =>
                    handleBlockChange(block.id, { content })
                  }
                  onSlashCommand={(position) =>
                    handleSlashCommand(block.id, position)
                  }
                  placeholder="Type '/' for commands, or start writing..."
                />

                {/* Block Actions */}
                <div className="absolute -left-12 top-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => handleDeleteBlock(block.id)}
                    className="p-1 rounded hover:bg-muted transition-colors text-muted-foreground hover:text-destructive"
                    title="Delete block"
                  >
                    ×
                  </button>
                </div>
              </div>
            );
          }

          // For other block types, keep existing implementation or convert to rich text
          return (
            <div
              key={block.id}
              className={`group relative p-4 border border-border rounded-lg ${
                activeBlockId === block.id ? "ring-2 ring-primary/20" : ""
              }`}
            >
              <div className="text-sm text-muted-foreground mb-2">
                {block.type} block (convert to rich text or implement specific
                component)
              </div>
              <button
                onClick={() =>
                  handleBlockChange(block.id, {
                    type: "rich-text",
                    content: block.text || "",
                  })
                }
                className="text-xs text-primary hover:underline"
              >
                Convert to Rich Text
              </button>
            </div>
          );
        })}

        {/* Add block button */}
        <div className="py-4">
          <button
            onClick={() => handleAddBlock("rich-text")}
            className="w-full text-left text-muted-foreground hover:text-foreground transition-colors py-2 px-3 rounded-lg hover:bg-muted/50"
          >
            Click to add a block, or type "/" for commands
          </button>
        </div>
      </div>

      {/* Slash Menu */}
      {showSlashMenu && (
        <SlashMenu
          position={slashMenuPosition}
          onSelectBlock={handleSlashMenuSelect}
          onClose={() => {
            setShowSlashMenu(false);
            setSlashMenuBlockId(null);
          }}
          searchQuery={searchQuery}
        />
      )}
    </div>
  );
}
