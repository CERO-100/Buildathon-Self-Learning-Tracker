interface AvatarProps {
  src?: string;
  alt: string;
  // allow arbitrary pixel sizes; components passing fixed sizes will continue to work
  size?: number;
  fallback?: string;
  className?: string;
}

export const Avatar = ({
  src,
  alt,
  size = 40,
  fallback,
  className = "",
}: AvatarProps) => {
  const initial = fallback || alt.charAt(0).toUpperCase();

  return (
    <div
      className={`rounded-full overflow-hidden flex items-center justify-center bg-[--color-surface-01] border border-[--color-border] ${className}`}
      style={{
        width: `${size}px`,
        height: `${size}px`,
      }}
    >
      {src ? (
        <img src={src} alt={alt} className="w-full h-full object-cover" />
      ) : (
        <span
          className="text-[--color-text-muted]"
          style={{
            fontSize: `${size / 2.5}px`,
            fontWeight: 600,
          }}
        >
          {initial}
        </span>
      )}
    </div>
  );
};
