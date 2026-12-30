import { useState } from 'react';
import { Router } from 'lucide-react';

interface RouterImageProps {
  src: string;
  alt: string;
  className?: string;
}

export function RouterImage({ src, alt, className = '' }: RouterImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400 ${className}`}
      >
        <Router className="w-12 h-12 mb-2 stroke-[1.5]" />
        <span className="text-xs">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
