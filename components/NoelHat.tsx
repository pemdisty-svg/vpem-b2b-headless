import React from 'react';
import { ENABLE_NOEL } from '../lib/seasonal';

export default function NoelHat({ className = '' }: { className?: string }) {
  if (!ENABLE_NOEL) return null;

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 64 48"
      className={`pointer-events-none select-none ${className}`}
      fill="none"
    >
      {/* Thân nón đỏ */}
      <path
        d="M8 34C11 16 26 6 44 10C49 11 54 15 57 22L48 24C44 18 39 16 33 17C26 18 20 25 18 34H8Z"
        fill="#DC2626"
      />
      {/* Điểm bóng nhẹ trên thân nón */}
      <path
        d="M15 28C18 18 27 12 38 13"
        stroke="#F87171"
        strokeWidth="2.5"
        strokeLinecap="round"
        opacity="0.7"
      />
      {/* Viền lông trắng */}
      <rect x="4" y="32" width="38" height="10" rx="5" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1.5" />
      {/* Quả bông trắng đầu nón */}
      <circle cx="55" cy="24" r="6" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1.5" />
    </svg>
  );
}