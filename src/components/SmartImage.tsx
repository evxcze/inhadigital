import React, { useState } from 'react';
import { Package } from 'lucide-react';

interface SmartImageProps {
  src?: string | null;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export const SmartImage: React.FC<SmartImageProps> = ({
  src,
  alt,
  className = '',
  fallbackLabel,
}) => {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#EEF2FF] via-[#F5F7FC] to-[#FFEBE6] text-[#4B3CE8]/70 p-3 text-center ${className}`}
        aria-label={alt}
      >
        <Package className="w-7 h-7 mb-1.5 opacity-80" />
        {fallbackLabel && (
          <span className="text-[11px] font-medium text-[#475569] line-clamp-2">
            {fallbackLabel}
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
    />
  );
};
