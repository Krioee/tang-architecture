interface PlaceholderImageProps {
  height?: string;
  label?: string;
  className?: string;
}

export default function PlaceholderImage({
  height = "300px",
  label = "图片占位",
  className = "",
}: PlaceholderImageProps) {
  return (
    <div
      className={`bg-tang-white border-2 border-dashed border-tang-ochre/40 rounded-lg flex items-center justify-center ${className}`}
      style={{ minHeight: height }}
    >
      <div className="text-center text-tang-ochre/60">
        <svg className="w-12 h-12 mx-auto mb-2 opacity-40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <circle cx="8.5" cy="8.5" r="1.5" />
          <path d="M21 15l-5-5L5 21" />
        </svg>
        <span className="text-sm font-sans">{label}</span>
      </div>
    </div>
  );
}
