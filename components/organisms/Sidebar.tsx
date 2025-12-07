import {
  HomeIcon,
  LayoutDashboardIcon,
  NotepadTextDashedIcon,
  BookLockIcon,
  SettingsIcon,
  MenuIcon,
  MessageCircleIcon,
  LogOutIcon, // ✅ Add logout icon
  MapIcon,
} from "lucide-react";
import { ThemeToggle } from "../atoms/ThemeToggle";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

interface SidebarProps {
  currentPage: string;
  onNavigate: (page: string) => void;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  isDarkMode?: boolean;
  onToggleTheme?: () => void;
  onOpenSettings?: () => void;
  onOpenFeedback?: () => void;
}

export const Sidebar = ({
  currentPage,
  onNavigate,
  collapsed = false,
  onToggleCollapse,
  isDarkMode = false,
  onToggleTheme,
  onOpenSettings,
  onOpenFeedback,
}: SidebarProps) => {
  const router = useRouter();

  const navItems = [
    { id: "home", label: "Home", icon: <HomeIcon /> },
    { id: "dashboard", label: "Dashboard", icon: <LayoutDashboardIcon /> },
    { id: "roadmap", label: "Roadmap", icon: <MapIcon /> },
    { id: "templates", label: "Templates", icon: <NotepadTextDashedIcon /> },
    { id: "private", label: "Private Pages", icon: <BookLockIcon /> },
  ];

  // ✅ Handle logout functionality
  const handleLogout = () => {
    // Clear all stored data
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("user");
    localStorage.removeItem("selfora-theme");
    document.cookie = "access=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";

    // Show success message
    toast.success("Logged out successfully");

    // Redirect to login page
    router.push("/login");
  };

  return (
    <aside
      className="h-screen bg-[--color-surface-01] border-r border-[--color-border] flex flex-col transition-all duration-300 w-60 lg:w-auto"
      style={{ width: collapsed ? "72px" : "240px" }}
    >
      {/* Logo - Hidden on mobile (shown in mobile header) */}
      <div className="hidden lg:flex h-[72px] px-6 items-center border-b border-[--color-border]">
        {!collapsed && (
          <div className="flex items-center gap-3">
            <div className="relative w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 flex items-center justify-center shadow-lg">
              <div className="absolute inset-0.5 rounded-xl bg-[--color-surface-01] flex items-center justify-center">
                <span className="text-lg font-bold bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 bg-clip-text text-transparent">
                  S
                </span>
              </div>
            </div>
            <div className="flex flex-col">
              <span className="text-base font-semibold bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 bg-clip-text text-transparent">
                SelfOra
              </span>
              <span className="text-[10px] text-[--color-text-muted] font-medium tracking-wider">
                LEARN & GROW
              </span>
            </div>
          </div>
        )}
        {collapsed && (
          <div className="relative w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 flex items-center justify-center mx-auto shadow-lg">
            <div className="absolute inset-0.5 rounded-xl bg-[--color-surface-01] flex items-center justify-center">
              <span className="text-lg font-bold bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 bg-clip-text text-transparent">
                S
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Mobile top padding */}
      <div className="lg:hidden h-4"></div>

      {/* Navigation */}
      <nav className="flex-1 p-3 overflow-y-auto">
        <ul className="space-y-1">
          {navItems.map((item) => (
            <li key={item.id}>
              <button
                id={`#nav-${item.id}`}
                onClick={() => onNavigate(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${
                  currentPage === item.id ? "bg-muted" : "text-lg"
                }`}
                title={collapsed ? item.label : ""}
              >
                <span className={currentPage === item.id ? "" : ""}>
                  {item.icon}
                </span>
                {!collapsed && <span>{item.label}</span>}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      {/* Bottom actions */}
      <div className="p-3 border-t border-[--color-border] space-y-1">
        {/* Theme Toggle */}
        {onToggleTheme && (
          <ThemeToggle
            isDark={isDarkMode}
            onToggle={onToggleTheme}
            collapsed={collapsed}
          />
        )}

        {/* Feedback Button */}
        {onOpenFeedback && (
          <button
            onClick={onOpenFeedback}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-[--radius] text-[--color-text-muted] hover:bg-[--color-card] hover:text-[--color-text-primary] transition-all"
            title={collapsed ? "Feedback" : ""}
          >
            <MessageCircleIcon />
            {!collapsed && <span>Feedback</span>}
          </button>
        )}

        {/* Settings Button */}
        <button
          onClick={onOpenSettings}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-[--radius] text-[--color-text-muted] hover:bg-[--color-card] hover:text-[--color-text-primary] transition-all"
          title={collapsed ? "Settings" : ""}
        >
          <SettingsIcon />
          {!collapsed && <span>Settings</span>}
        </button>

        {/* ✅ Logout Button */}
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-[--radius] text-red-500 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20 dark:hover:text-red-400 transition-all"
          title={collapsed ? "Logout" : ""}
        >
          <LogOutIcon />
          {!collapsed && <span>Logout</span>}
        </button>

        {/* Hide collapse button on mobile */}
        <button
          onClick={onToggleCollapse}
          className="hidden lg:flex w-full items-center gap-3 px-3 py-2.5 rounded-[--radius] text-[--color-text-muted] hover:bg-[--color-card] hover:text-[--color-text-primary] transition-all"
          title={collapsed ? "Expand" : "Collapse"}
        >
          <MenuIcon />
          {!collapsed && <span>Collapse</span>}
        </button>
      </div>
    </aside>
  );
};
