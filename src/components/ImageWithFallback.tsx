import { useState } from 'react';
import { BookOpen } from 'lucide-react';

interface ImageWithFallbackProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function ImageWithFallback({
  src,
  alt,
  className = '',
  fallbackTitle,
}: ImageWithFallbackProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#F5E1E5] via-[#EED3D9] to-[#E6C3CC] dark:from-[#2B2024] dark:via-[#241B1E] dark:to-[#1E1619] text-[#7D4B58] dark:text-[#DF9AAA] p-6 text-center ${className}`}
      >
        <BookOpen className="w-8 h-8 opacity-75" strokeWidth={1.5} />
        {fallbackTitle && (
          <span className="font-serif text-sm max-w-[22ch] leading-snug opacity-90">
            {fallbackTitle}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
      loading="lazy"
    />
  );
}
