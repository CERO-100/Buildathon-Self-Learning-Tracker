"use client";

import * as React from "react";
import { User, File, LayoutTemplate, Map, Lock, Home } from "lucide-react";

import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";

interface CommandMenuProps {
  pages: any[];
  templates: any[];
  onOpenPage: (pageId: string) => void;
  onUseTemplate: (template: any) => void;
  onNavigate: (page: string) => void;
}

export function CommandMenu({
  pages,
  templates,
  onOpenPage,
  onUseTemplate,
  onNavigate,
}: CommandMenuProps) {
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };

    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  const runCommand = React.useCallback((command: () => unknown) => {
    setOpen(false);
    command();
  }, []);

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandInput placeholder="Type a command or search..." />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>

        <CommandGroup heading="Navigation">
          <CommandItem onSelect={() => runCommand(() => onNavigate("home"))}>
            <Home className="mr-2 h-4 w-4" />
            <span>Home</span>
          </CommandItem>
          <CommandItem
            onSelect={() => runCommand(() => onNavigate("dashboard"))}
          >
            <LayoutTemplate className="mr-2 h-4 w-4" />
            <span>Dashboard</span>
          </CommandItem>
          <CommandItem onSelect={() => runCommand(() => onNavigate("roadmap"))}>
            <Map className="mr-2 h-4 w-4" />
            <span>Roadmap</span>
          </CommandItem>
          <CommandItem onSelect={() => runCommand(() => onNavigate("private"))}>
            <Lock className="mr-2 h-4 w-4" />
            <span>Private Pages</span>
          </CommandItem>
          <CommandItem
            onSelect={() => runCommand(() => onNavigate("templates"))}
          >
            <File className="mr-2 h-4 w-4" />
            <span>Templates</span>
          </CommandItem>
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading="Pages">
          {pages.map((page) => (
            <CommandItem
              key={page.id}
              onSelect={() => runCommand(() => onOpenPage(page.id))}
            >
              <File className="mr-2 h-4 w-4" />
              <span>{page.title}</span>
            </CommandItem>
          ))}
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading="Templates">
          {templates.map((template) => (
            <CommandItem
              key={template.id}
              onSelect={() => runCommand(() => onUseTemplate(template))}
            >
              <LayoutTemplate className="mr-2 h-4 w-4" />
              <span>{template.title}</span>
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
