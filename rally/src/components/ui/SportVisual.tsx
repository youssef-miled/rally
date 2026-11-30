import React, { useState } from 'react';
import { Activity } from 'lucide-react';

interface SportVisualProps {
  src?: string;
  alt: string;
  label: string;
  className?: string;
}

export const SportVisual: React.FC<SportVisualProps> = ({
  src,
  alt,
  label,
  className = '',
}) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`relative flex flex-col items-center justify-center bg-gradient-to-br from-[#181D20] via-[#13171A] to-[#0B0D0F] text-[#8B9498] ${className}`}
      >
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'radial-gradient(circle at 20% 20%, rgba(200,255,66,0.22), transparent 55%)',
          }}
        />
        <Activity className="h-7 w-7 text-[#C8FF42]/70 mb-2 relative z-10" />
        <span className="text-xs font-medium tracking-wide text-[#F5F7F2]/80 relative z-10">
          {label}
        </span>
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
};
