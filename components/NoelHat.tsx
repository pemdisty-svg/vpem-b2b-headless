import React from 'react';
import { ENABLE_NOEL } from '../lib/seasonal';

export default function NoelHat({ className = '' }: { className?: string }) {
  if (!ENABLE_NOEL) return null;

  return (
    <img
      src="/noel-hat.webp"
      alt=""
      aria-hidden="true"
      className={`pointer-events-none select-none object-contain ${className}`}
    />
  );
}