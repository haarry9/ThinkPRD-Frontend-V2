import React from 'react';
import { cn } from '@/lib/utils';

interface Logo3DProps {
  size?: number;
  className?: string;
}

// Modern, sleek 3D-ish logo using layered SVG gradients and shadows
export function Logo3D({ size = 24, className }: Logo3DProps) {
  const px = `${size}px`;

  return (
    <svg
      width={px}
      height={px}
      viewBox="0 0 48 48"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('drop-shadow-[0_6px_14px_rgba(0,0,0,0.35)]', className)}
    >
      <defs>
        <linearGradient id="g1" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="hsl(218 88% 77%)" />
          <stop offset="100%" stopColor="hsl(84 90% 63%)" />
        </linearGradient>
        <linearGradient id="g2" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="hsl(218 88% 77% / 0.9)" />
          <stop offset="100%" stopColor="hsl(84 90% 63% / 0.8)" />
        </linearGradient>
        <filter id="softGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Back plate */}
      <rect x="4" y="6" width="40" height="36" rx="12" fill="url(#g1)" opacity="0.15" />
      <g filter="url(#softGlow)">
        {/* Stylized chat bubble cube */}
        <path d="M12 16a4 4 0 0 1 4-4h16a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H21l-5 6v-6h0a4 4 0 0 1-4-4V16z" fill="url(#g2)" />
        <circle cx="19" cy="21" r="2.2" fill="hsl(0 0% 100% / 0.85)" />
        <circle cx="24" cy="21" r="2.2" fill="hsl(0 0% 100% / 0.85)" />
        <circle cx="29" cy="21" r="2.2" fill="hsl(0 0% 100% / 0.85)" />
      </g>
    </svg>
  );
}

export function Logo3DFallback(props: Logo3DProps) {
  return <Logo3D {...props} />;
}


