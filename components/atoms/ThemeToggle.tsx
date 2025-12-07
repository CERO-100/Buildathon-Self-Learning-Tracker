import { Moon, Sun } from 'lucide-react';

interface ThemeToggleProps {
  isDark: boolean;
  onToggle: () => void;
  collapsed?: boolean;
}

export const ThemeToggle = ({ isDark, onToggle, collapsed = false }: ThemeToggleProps) => {
  return (
    <button
      onClick={onToggle}
      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-[--radius] text-[--color-text-muted] hover:bg-[--color-card] hover:text-[--color-text-primary] transition-all group"
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      <div className="relative w-5 h-5">
        {/* Sun icon - visible in dark mode */}
        <Sun 
          className={`w-5 h-5 absolute inset-0 transition-all duration-400 ${
            isDark 
              ? 'opacity-100 rotate-0 scale-100' 
              : 'opacity-0 -rotate-90 scale-0'
          }`}
        />
        {/* Moon icon - visible in light mode */}
        <Moon 
          className={`w-5 h-5 absolute inset-0 transition-all duration-400 ${
            !isDark 
              ? 'opacity-100 rotate-0 scale-100' 
              : 'opacity-0 rotate-90 scale-0'
          }`}
        />
      </div>
      {!collapsed && (
        <span className="transition-opacity duration-300">
          {isDark ? 'Light Mode' : 'Dark Mode'}
        </span>
      )}
    </button>
  );
};
