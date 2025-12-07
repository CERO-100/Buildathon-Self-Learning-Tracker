"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import Link from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";
import { Table } from "@tiptap/extension-table";
import { TableRow } from "@tiptap/extension-table-row";
import { TableHeader } from "@tiptap/extension-table-header";
import { TableCell } from "@tiptap/extension-table-cell";
import TaskList from "@tiptap/extension-task-list";
import TaskItem from "@tiptap/extension-task-item";
import CharacterCount from "@tiptap/extension-character-count";
import { useCallback, useEffect } from "react";
import { TiptapToolbar } from "./TiptapToolbar";

interface TiptapEditorProps {
  content: string;
  onChange: (content: string) => void;
  onSlashCommand?: (position: { x: number; y: number }) => void;
  placeholder?: string;
  editable?: boolean;
  className?: string;
}

export function TiptapEditor({
  content,
  onChange,
  onSlashCommand,
  placeholder = "Type '/' for commands, or start writing...",
  editable = true,
  className = "",
}: TiptapEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        history: {
          depth: 50,
        },
        heading: {
          levels: [1, 2, 3],
        },
      }),
      Placeholder.configure({
        placeholder,
        emptyEditorClass: "is-editor-empty",
      }),
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: "text-primary hover:underline cursor-pointer",
        },
      }),
      Image.configure({
        HTMLAttributes: {
          class: "max-w-full h-auto rounded-lg",
        },
      }),
      Table.configure({
        resizable: true,
        HTMLAttributes: {
          class:
            "table-auto border-collapse border border-border rounded-lg overflow-hidden",
        },
      }),
      TableRow.configure({
        HTMLAttributes: {
          class: "border-b border-border",
        },
      }),
      TableHeader.configure({
        HTMLAttributes: {
          class:
            "bg-muted/50 font-medium text-left p-3 border-r border-border last:border-r-0",
        },
      }),
      TableCell.configure({
        HTMLAttributes: {
          class: "p-3 border-r border-border last:border-r-0",
        },
      }),
      TaskList.configure({
        HTMLAttributes: {
          class: "task-list",
        },
      }),
      TaskItem.configure({
        nested: true,
        HTMLAttributes: {
          class: "task-item",
        },
      }),
      CharacterCount.configure({
        limit: 10000,
      }),
    ],
    immediatelyRender: false,
    content,
    editable,
    onUpdate: ({ editor }) => {
      const html = editor.getHTML();
      onChange(html);
    },
    editorProps: {
      attributes: {
        class: `prose prose-sm sm:prose-base lg:prose-lg xl:prose-xl mx-auto focus:outline-none min-h-[200px] max-w-none ${className}`,
      },
      handleKeyDown: (view, event) => {
        // Handle slash command
        if (event.key === "/" && onSlashCommand) {
          const { selection } = view.state;
          const { from } = selection;
          const coords = view.coordsAtPos(from);

          setTimeout(() => {
            onSlashCommand({
              x: coords.left,
              y: coords.bottom + window.scrollY,
            });
          }, 100);
        }
        return false;
      },
    },
  });

  // Update content when prop changes
  useEffect(() => {
    if (editor && content !== editor.getHTML()) {
      editor.commands.setContent(content, false);
    }
  }, [content, editor]);

  const insertContent = useCallback(
    (type: string, attributes?: any) => {
      if (!editor) return;

      switch (type) {
        case "heading1":
          editor.chain().focus().toggleHeading({ level: 1 }).run();
          break;
        case "heading2":
          editor.chain().focus().toggleHeading({ level: 2 }).run();
          break;
        case "heading3":
          editor.chain().focus().toggleHeading({ level: 3 }).run();
          break;
        case "bulletList":
          editor.chain().focus().toggleBulletList().run();
          break;
        case "orderedList":
          editor.chain().focus().toggleOrderedList().run();
          break;
        case "taskList":
          editor.chain().focus().toggleTaskList().run();
          break;
        case "blockquote":
          editor.chain().focus().toggleBlockquote().run();
          break;
        case "codeBlock":
          editor.chain().focus().toggleCodeBlock().run();
          break;
        case "table":
          editor
            .chain()
            .focus()
            .insertTable({
              rows: 3,
              cols: 3,
              withHeaderRow: true,
            })
            .run();
          break;
        case "horizontalRule":
          editor.chain().focus().setHorizontalRule().run();
          break;
        case "image":
          if (attributes?.src) {
            editor.chain().focus().setImage({ src: attributes.src }).run();
          }
          break;
        case "link":
          if (attributes?.href) {
            editor.chain().focus().setLink({ href: attributes.href }).run();
          }
          break;
        default:
          break;
      }
    },
    [editor]
  );

  // Expose methods for parent components
  useEffect(() => {
    if (editor) {
      (window as any).tiptapEditor = {
        insertContent,
        editor,
      };
    }
  }, [editor, insertContent]);

  if (!editor) {
    return (
      <div className="animate-pulse">
        <div className="h-10 bg-muted rounded mb-4"></div>
        <div className="space-y-3">
          <div className="h-4 bg-muted rounded w-3/4"></div>
          <div className="h-4 bg-muted rounded w-1/2"></div>
          <div className="h-4 bg-muted rounded w-5/6"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      {editable && <TiptapToolbar editor={editor} />}

      <div className="relative">
        <EditorContent editor={editor} className="tiptap-editor" />

        {/* Character Count */}
        {editable && editor.storage.characterCount && (
          <div className="absolute bottom-2 right-2 text-xs text-muted-foreground bg-background/80 backdrop-blur-sm px-2 py-1 rounded">
            {editor.storage.characterCount.characters()}/10000
          </div>
        )}
      </div>

      <style jsx global>{`
        .tiptap-editor .ProseMirror {
          padding: 1rem;
          min-height: 200px;
          border: 1px solid hsl(var(--border));
          border-radius: 0.5rem;
          background: hsl(var(--background));
          color: hsl(var(--foreground));
          font-family: inherit;
          line-height: 1.6;
        }

        .tiptap-editor .ProseMirror:focus {
          outline: none;
          border-color: hsl(var(--primary));
          box-shadow: 0 0 0 2px hsl(var(--primary) / 0.2);
        }

        .tiptap-editor .is-editor-empty:first-child::before {
          content: attr(data-placeholder);
          float: left;
          color: hsl(var(--muted-foreground));
          pointer-events: none;
          height: 0;
        }

        .tiptap-editor h1 {
          font-size: 2rem;
          font-weight: bold;
          margin: 1.5rem 0 1rem 0;
          line-height: 1.2;
        }

        .tiptap-editor h2 {
          font-size: 1.5rem;
          font-weight: 600;
          margin: 1.25rem 0 0.75rem 0;
          line-height: 1.3;
        }

        .tiptap-editor h3 {
          font-size: 1.25rem;
          font-weight: 600;
          margin: 1rem 0 0.5rem 0;
          line-height: 1.4;
        }

        .tiptap-editor p {
          margin: 0.75rem 0;
        }

        .tiptap-editor ul,
        .tiptap-editor ol {
          margin: 0.75rem 0;
          padding-left: 1.5rem;
        }

        .tiptap-editor li {
          margin: 0.25rem 0;
        }

        .tiptap-editor blockquote {
          border-left: 4px solid hsl(var(--primary));
          padding-left: 1rem;
          margin: 1rem 0;
          font-style: italic;
          color: hsl(var(--muted-foreground));
        }

        .tiptap-editor code {
          background: hsl(var(--muted));
          padding: 0.2rem 0.4rem;
          border-radius: 0.25rem;
          font-family: "Courier New", monospace;
          font-size: 0.875em;
        }

        .tiptap-editor pre {
          background: hsl(var(--muted));
          padding: 1rem;
          border-radius: 0.5rem;
          overflow-x: auto;
          margin: 1rem 0;
        }

        .tiptap-editor pre code {
          background: none;
          padding: 0;
        }

        .tiptap-editor .task-list {
          list-style: none;
          padding-left: 0;
        }

        .tiptap-editor .task-item {
          display: flex;
          align-items: flex-start;
          margin: 0.25rem 0;
        }

        .tiptap-editor .task-item > label {
          margin-right: 0.5rem;
          margin-top: 0.1rem;
          user-select: none;
        }

        .tiptap-editor .task-item > div {
          flex: 1;
        }

        .tiptap-editor table {
          width: 100%;
          margin: 1rem 0;
        }

        .tiptap-editor hr {
          margin: 2rem 0;
          border: none;
          border-top: 2px solid hsl(var(--border));
        }

        .tiptap-editor img {
          display: block;
          margin: 1rem auto;
          max-width: 100%;
          height: auto;
        }
      `}</style>
    </div>
  );
}
