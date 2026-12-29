import { Compass } from 'lucide-react';
import { useState } from 'react';

interface EditorialImageProps {
  src: string;
  alt: string;
  title?: string;
  className?: string;
}

export function EditorialImage({ src, alt, title, className = '' }: EditorialImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#EBE5DA] text-[#143D2B]/70 p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Compass className="w-7 h-7 mb-2 text-[#A84A28]" />
        <span className="font-serif text-sm text-[#1C1917]">{title || alt}</span>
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
}
