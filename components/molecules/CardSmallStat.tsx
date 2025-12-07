interface CardSmallStatProps {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  color?: string;
}

export const CardSmallStat = ({ icon, label, value, color = 'var(--color-accent)' }: CardSmallStatProps) => {
  return (
    <div className="flex items-center gap-3 p-4 rounded-[--radius] bg-[--color-card] border border-[--color-border]">
      <div
        className="w-10 h-10 rounded-lg flex items-center justify-center"
        style={{ backgroundColor: `${color}20` }}
      >
        <span style={{ color }}>{icon}</span>
      </div>
      <div className="flex-1">
        <p className="caption text-[--color-text-muted]">{label}</p>
        <p className="mt-0.5">{value}</p>
      </div>
    </div>
  );
};
