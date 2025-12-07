interface BadgeProps {
  type: 'locked' | 'unlocked';
  icon: React.ReactNode;
  label: string;
  description?: string;
  onClick?: () => void;
}

export const Badge = ({ type, icon, label, description, onClick }: BadgeProps) => {
  const isLocked = type === 'locked';
  
  return (
    <div
      className={`flex flex-col items-center gap-2 p-3 rounded-lg cursor-pointer transition-all group ${
        isLocked ? 'opacity-40 hover:opacity-60' : 'hover:bg-[--color-surface-01]'
      }`}
      onClick={onClick}
      title={description}
    >
      <div
        className={`w-12 h-12 rounded-full flex items-center justify-center border transition-all ${
          isLocked
            ? 'bg-[--color-surface-01] border-[--color-border]'
            : 'bg-gradient-to-br from-[--color-gold] to-yellow-600 border-[--color-gold] shadow-lg shadow-[--color-gold]/20 group-hover:scale-110'
        }`}
      >
        <span className={isLocked ? 'text-[--color-icon-gray]' : 'text-white'}>
          {icon}
        </span>
      </div>
      <span className="caption text-[--color-text-muted] text-center">{label}</span>
    </div>
  );
};
