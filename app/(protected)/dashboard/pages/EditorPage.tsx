"use client";

import type React from "react";
import { useState, useRef, useEffect } from "react";
import {
  Heading1Icon,
  Heading2Icon,
  Heading3Icon,
  ListIcon,
  CheckSquareIcon,
  QuoteIcon,
  CodeIcon,
  DivideIcon,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Code2,
  GripVertical,
  Trash2,
  Plus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface Block {
  id: string;
  type:
    | "heading1"
    | "heading2"
    | "heading3"
    | "paragraph"
    | "todo"
    | "quote"
    | "code"
    | "divider";
  content: string;
  completed?: boolean;
}

interface EditorPageProps {
  page: {
    id: string;
    name?: string;
    title?: string;
    blocks?: unknown[];
    emoji?: string;
    linkedToDashboard?: boolean;
    tags?: string[];
    lastEdited?: string;
  };
  onClose: () => void;
  onToggleTodo: (blockIdx: number) => void;
  onToggleDashboard: () => void;
}

const SLASH_COMMANDS = [
  { id: "heading1", label: "Heading 1", icon: Heading1Icon, type: "heading1" },
  { id: "heading2", label: "Heading 2", icon: Heading2Icon, type: "heading2" },
  { id: "heading3", label: "Heading 3", icon: Heading3Icon, type: "heading3" },
  { id: "paragraph", label: "Text", icon: ListIcon, type: "paragraph" },
  { id: "todo", label: "To-do", icon: CheckSquareIcon, type: "todo" },
  { id: "quote", label: "Quote", icon: QuoteIcon, type: "quote" },
  { id: "code", label: "Code", icon: CodeIcon, type: "code" },
  { id: "divider", label: "Divider", icon: DivideIcon, type: "divider" },
];

const TEXT_FORMATS = [
  { id: "bold", label: "Bold", icon: Bold, shortcut: "Ctrl+B" },
  { id: "italic", label: "Italic", icon: Italic, shortcut: "Ctrl+I" },
  { id: "underline", label: "Underline", icon: Underline, shortcut: "Ctrl+U" },
  {
    id: "strikethrough",
    label: "Strikethrough",
    icon: Strikethrough,
    shortcut: "Ctrl+Shift+X",
  },
  { id: "code", label: "Code", icon: Code2, shortcut: "Ctrl+`" },
];

export const EditorPage = ({
  page,
  onClose,
  onToggleTodo,
  onToggleDashboard,
}: EditorPageProps) => {
  const [showToast, setShowToast] = useState(false);
  const [addedToDashboard, setAddedToDashboard] = useState(
    page.linkedToDashboard
  );
  const [showSlashMenu, setShowSlashMenu] = useState(false);
  const [slashMenuPosition, setSlashMenuPosition] = useState({
    top: 0,
    left: 0,
  });
  const [filteredCommands, setFilteredCommands] = useState(SLASH_COMMANDS);
  const [searchQuery, setSearchQuery] = useState("");
  const [showFloatingToolbar, setShowFloatingToolbar] = useState(false);
  const [toolbarPosition, setToolbarPosition] = useState({ top: 0, left: 0 });
  const [selectedText, setSelectedText] = useState("");
  const [hoveredBlockId, setHoveredBlockId] = useState<string | null>(null);
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [blocks, setBlocks] = useState<Block[]>(
    Array.isArray(page?.blocks) ? (page.blocks as Block[]) : []
  );

  const slashMenuRef = useRef<HTMLDivElement>(null);
  const editorRef = useRef<HTMLDivElement>(null);
  const toolbarRef = useRef<HTMLDivElement>(null);

  const pageTitle = page?.name || page?.title || "Untitled Page";

  const addBlock = (type: Block["type"]) => {
    const newBlock: Block = {
      id: `block-${Date.now()}`,
      type,
      content: type === "divider" ? "" : `New ${type}`,
      completed: type === "todo" ? false : undefined,
    };
    setBlocks([...blocks, newBlock]);
    setShowSlashMenu(false);
    setSearchQuery("");
    setShowToast(true);
    setTimeout(() => setShowToast(false), 2000);
  };

  const deleteBlock = (blockId: string) => {
    setBlocks(blocks.filter((b) => b.id !== blockId));
  };

  const updateBlockContent = (blockId: string, content: string) => {
    setBlocks(blocks.map((b) => (b.id === blockId ? { ...b, content } : b)));
  };

  const toggleTodoCompletion = (blockId: string) => {
    setBlocks(
      blocks.map((b) =>
        b.id === blockId ? { ...b, completed: !b.completed } : b
      )
    );
    setShowToast(true);
    setTimeout(() => setShowToast(false), 2000);
  };

  const handleTodoToggle = (blockIdx: number) => {
    onToggleTodo(blockIdx);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 2000);
  };

  const handleToggleDashboard = () => {
    setAddedToDashboard(!addedToDashboard);
    onToggleDashboard();
  };

  const handleTextSelection = () => {
    const selection = window.getSelection();
    if (selection && selection.toString().length > 0) {
      setSelectedText(selection.toString());
      const range = selection.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      setToolbarPosition({
        top: rect.top - 50,
        left: rect.left + rect.width / 2 - 150,
      });
      setShowFloatingToolbar(true);
    } else {
      setShowFloatingToolbar(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "/") {
      setShowSlashMenu(true);
      setSearchQuery("");
      setFilteredCommands(SLASH_COMMANDS);
    } else if (showSlashMenu) {
      if (e.key === "Escape") {
        setShowSlashMenu(false);
      } else if (e.key.match(/[a-z0-9]/i)) {
        const newQuery = searchQuery + e.key;
        setSearchQuery(newQuery);
        const filtered = SLASH_COMMANDS.filter((cmd) =>
          cmd.label.toLowerCase().includes(newQuery.toLowerCase())
        );
        setFilteredCommands(filtered);
      } else if (e.key === "Backspace") {
        const newQuery = searchQuery.slice(0, -1);
        setSearchQuery(newQuery);
        const filtered = SLASH_COMMANDS.filter((cmd) =>
          cmd.label.toLowerCase().includes(newQuery.toLowerCase())
        );
        setFilteredCommands(filtered);
      }
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        slashMenuRef.current &&
        !slashMenuRef.current.contains(event.target as Node)
      ) {
        setShowSlashMenu(false);
      }
      if (
        toolbarRef.current &&
        !toolbarRef.current.contains(event.target as Node)
      ) {
        setShowFloatingToolbar(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("mouseup", handleTextSelection);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("mouseup", handleTextSelection);
    };
  }, []);

  if (!page || !page.id) {
    return <div>Loading page...</div>;
  }

  return (
    <div className="flex-1 flex h-screen overflow-hidden bg-white">
      {/* Main content area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Editor content */}
        <div className="flex-1 overflow-y-auto">
          <div className="max-w-3xl mx-auto px-4 md:px-8 lg:px-12 py-8 md:py-12">
            {/* Breadcrumb */}
            <button
              onClick={onClose}
              className="text-sm text-gray-500 hover:text-gray-700 mb-8 flex items-center gap-1 transition-colors"
            >
              <span>←</span> Back to Dashboard
            </button>

            {/* Page header */}
            <div className="mb-12">
              <div className="flex items-center gap-3 mb-4">
                <span className="text-5xl">{page.emoji}</span>
                <h1 className="text-5xl font-bold text-gray-900 break-words">
                  {pageTitle}
                </h1>
              </div>
              {addedToDashboard && (
                <span className="inline-block px-3 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200">
                  Linked to Dashboard
                </span>
              )}
            </div>

            {/* Content blocks */}
            <div
              className="space-y-1"
              ref={editorRef}
              onKeyDown={handleKeyDown}
              role="textbox"
              tabIndex={0}
            >
              {blocks.length > 0 ? (
                blocks.map((block, index) => (
                  <div
                    key={block.id}
                    className="group relative py-1 hover:bg-gray-50 rounded px-2 transition-colors"
                    onMouseEnter={() => setHoveredBlockId(block.id)}
                    onMouseLeave={() => setHoveredBlockId(null)}
                    onClick={() => setSelectedBlockId(block.id)}
                  >
                    <div className="absolute -left-10 top-2 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
                      <Button className="p-1 hover:bg-gray-200 rounded cursor-grab active:cursor-grabbing">
                        <GripVertical className="w-4 h-4 text-gray-400" />
                      </Button>
                      <Button
                        onClick={() => deleteBlock(block.id)}
                        className="p-1 hover:bg-red-100 rounded text-red-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>

                    {/* Block content */}
                    {block.type === "heading1" && (
                      <h2
                        className="text-3xl font-bold text-gray-900 mt-6 mb-3 outline-none focus:bg-blue-50 rounded px-2 py-1"
                        contentEditable
                        suppressContentEditableWarning
                        onBlur={(e) =>
                          updateBlockContent(
                            block.id,
                            e.currentTarget.textContent || ""
                          )
                        }
                      >
                        {block.content}
                      </h2>
                    )}
                    {block.type === "heading2" && (
                      <h3
                        className="text-2xl font-bold text-gray-900 mt-4 mb-2 outline-none focus:bg-blue-50 rounded px-2 py-1"
                        contentEditable
                        suppressContentEditableWarning
                        onBlur={(e) =>
                          updateBlockContent(
                            block.id,
                            e.currentTarget.textContent || ""
                          )
                        }
                      >
                        {block.content}
                      </h3>
                    )}
                    {block.type === "heading3" && (
                      <h4
                        className="text-xl font-semibold text-gray-900 mt-3 mb-2 outline-none focus:bg-blue-50 rounded px-2 py-1"
                        contentEditable
                        suppressContentEditableWarning
                        onBlur={(e) =>
                          updateBlockContent(
                            block.id,
                            e.currentTarget.textContent || ""
                          )
                        }
                      >
                        {block.content}
                      </h4>
                    )}
                    {block.type === "paragraph" && (
                      <p
                        className="text-base text-gray-700 leading-relaxed outline-none focus:bg-blue-50 rounded px-2 py-1"
                        contentEditable
                        suppressContentEditableWarning
                        onBlur={(e) =>
                          updateBlockContent(
                            block.id,
                            e.currentTarget.textContent || ""
                          )
                        }
                      >
                        {block.content}
                      </p>
                    )}
                    {block.type === "todo" && (
                      <div className="flex items-center gap-3 py-1 group/todo">
                        <Input
                          type="checkbox"
                          checked={block.completed || false}
                          onChange={() => toggleTodoCompletion(block.id)}
                          className="w-5 h-5 rounded border-gray-300 text-blue-600 cursor-pointer"
                        />
                        <span
                          className={`text-base flex-1 outline-none focus:bg-blue-50 rounded px-2 py-1 ${
                            block.completed
                              ? "line-through text-gray-400"
                              : "text-gray-700"
                          }`}
                          contentEditable
                          suppressContentEditableWarning
                          onBlur={(e) =>
                            updateBlockContent(
                              block.id,
                              e.currentTarget.textContent || ""
                            )
                          }
                        >
                          {block.content}
                        </span>
                      </div>
                    )}
                    {block.type === "quote" && (
                      <blockquote
                        className="border-l-4 border-gray-300 pl-4 py-1 italic text-gray-600 outline-none focus:bg-blue-50 rounded px-2"
                        contentEditable
                        suppressContentEditableWarning
                        onBlur={(e) =>
                          updateBlockContent(
                            block.id,
                            e.currentTarget.textContent || ""
                          )
                        }
                      >
                        {block.content}
                      </blockquote>
                    )}
                    {block.type === "code" && (
                      <pre className="bg-gray-100 rounded p-3 overflow-x-auto outline-none focus:ring-2 focus:ring-blue-500">
                        <code
                          className="text-sm font-mono text-gray-800"
                          contentEditable
                          suppressContentEditableWarning
                          onBlur={(e) =>
                            updateBlockContent(
                              block.id,
                              e.currentTarget.textContent || ""
                            )
                          }
                        >
                          {block.content}
                        </code>
                      </pre>
                    )}
                    {block.type === "divider" && (
                      <div className="my-4 border-t border-gray-200" />
                    )}

                    {hoveredBlockId === block.id && (
                      <Button className="absolute -left-10 bottom-0 p-1 hover:bg-blue-100 rounded text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Plus className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                ))
              ) : (
                <div className="text-center text-gray-400 py-12">
                  <p className="text-lg">Start typing or press</p>
                  <p className="text-lg font-mono text-blue-600">/</p>
                  <p className="text-sm">for commands</p>
                </div>
              )}

              {showSlashMenu && (
                <div
                  ref={slashMenuRef}
                  className="fixed bg-white border border-gray-200 rounded-lg shadow-xl z-50 w-72 max-h-96 overflow-y-auto"
                  style={{
                    top: `${slashMenuPosition.top}px`,
                    left: `${slashMenuPosition.left}px`,
                  }}
                >
                  <div className="p-2">
                    {searchQuery && (
                      <div className="px-3 py-2 text-xs text-gray-500 font-medium">
                        Search:{" "}
                        <span className="text-gray-700">{searchQuery}</span>
                      </div>
                    )}
                    {filteredCommands.length > 0 ? (
                      filteredCommands.map((cmd) => {
                        const Icon = cmd.icon;
                        return (
                          <button
                            key={cmd.id}
                            onClick={() => addBlock(cmd.type as Block["type"])}
                            className="w-full flex items-center gap-3 px-3 py-2 rounded hover:bg-blue-50 transition-colors text-left group/cmd"
                          >
                            <Icon className="w-4 h-4 text-gray-600 group-hover/cmd:text-blue-600" />
                            <div className="flex-1">
                              <p className="text-sm font-medium text-gray-900">
                                {cmd.label}
                              </p>
                            </div>
                          </button>
                        );
                      })
                    ) : (
                      <div className="px-3 py-2 text-sm text-gray-500">
                        No commands found
                      </div>
                    )}
                  </div>
                </div>
              )}

              {showFloatingToolbar && (
                <div
                  ref={toolbarRef}
                  className="fixed bg-white border border-gray-200 rounded-lg shadow-xl z-50 flex items-center gap-1 p-2"
                  style={{
                    top: `${toolbarPosition.top}px`,
                    left: `${toolbarPosition.left}px`,
                  }}
                >
                  {TEXT_FORMATS.map((format) => {
                    const Icon = format.icon;
                    return (
                      <button
                        key={format.id}
                        title={format.label}
                        className="p-2 hover:bg-gray-100 rounded transition-colors text-gray-600 hover:text-gray-900"
                      >
                        <Icon className="w-4 h-4" />
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Add block hint */}
              <div className="mt-8 p-4 rounded-lg border border-dashed border-gray-200 text-gray-500 text-sm">
                Press <span className="font-mono text-blue-600">/</span> to add
                blocks
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
