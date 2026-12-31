interface SkeletonProps {
  className?: string;
  rounded?: 'sm' | 'md' | 'lg' | 'full';
  lines?: number;
}

export function Skeleton({ className = '', rounded = 'md', lines }: SkeletonProps) {
  const roundedMap = { sm: 'rounded-sm', md: 'rounded-md', lg: 'rounded-lg', full: 'rounded-full' };
  if (lines) {
    return (
      <div className={`space-y-2 ${className}`}>
        {Array.from({ length: lines }).map((_, i) => (
          <div
            key={i}
            className={`h-3 bg-muted animate-pulse ${roundedMap[rounded]} ${i === lines - 1 ? 'w-2/3' : 'w-full'}`}
          />
        ))}
      </div>
    );
  }
  return <div className={`bg-muted animate-pulse ${roundedMap[rounded]} ${className}`} />;
}
