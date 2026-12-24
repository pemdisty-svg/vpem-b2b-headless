'use client';

import React from 'react';
import { ENABLE_NOEL } from '../lib/seasonal';

const SNOWFLAKES = [
  { left: '4%', size: 18, duration: 11, delay: 0, opacity: 0.7 },
  { left: '10%', size: 13, duration: 14, delay: 2, opacity: 0.55 },
  { left: '16%', size: 20, duration: 12, delay: 1, opacity: 0.75 },
  { left: '22%', size: 15, duration: 15, delay: 4, opacity: 0.6 },
  { left: '29%', size: 17, duration: 10, delay: 0.5, opacity: 0.65 },
  { left: '35%', size: 12, duration: 16, delay: 3, opacity: 0.5 },
  { left: '42%', size: 22, duration: 13, delay: 1.5, opacity: 0.7 },
  { left: '48%', size: 14, duration: 11, delay: 5, opacity: 0.55 },
  { left: '54%', size: 18, duration: 14, delay: 2.5, opacity: 0.75 },
  { left: '60%', size: 13, duration: 12, delay: 0.8, opacity: 0.5 },
  { left: '66%', size: 19, duration: 15, delay: 3.5, opacity: 0.7 },
  { left: '72%', size: 15, duration: 11, delay: 1.2, opacity: 0.6 },
  { left: '78%', size: 17, duration: 13, delay: 4.2, opacity: 0.65 },
  { left: '84%', size: 12, duration: 16, delay: 0.3, opacity: 0.5 },
  { left: '90%', size: 20, duration: 12, delay: 2.8, opacity: 0.7 },
  { left: '95%', size: 14, duration: 14, delay: 1.7, opacity: 0.6 },
];

export default function NoelSnowfall() {
  if (!ENABLE_NOEL) return null;

  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
      >
        {SNOWFLAKES.map((flake, i) => (
          <span
            key={i}
            className="noel-flake"
            style={{
              left: flake.left,
              fontSize: `${flake.size}px`,
              opacity: flake.opacity,
              animationDuration: `${flake.duration}s`,
              animationDelay: `${flake.delay}s`,
            }}
          >
            ❄
          </span>
        ))}
      </div>

      <style jsx global>{`
        .noel-flake {
          position: absolute;
          top: -28px;
          line-height: 1;
          color: #60a5fa;
          text-shadow: 0 0 6px rgba(147, 197, 253, 0.85);
          user-select: none;
          animation-name: noel-fall;
          animation-timing-function: linear;
          animation-iteration-count: infinite;
        }

        @keyframes noel-fall {
          0% {
            transform: translate3d(0, -10px, 0) rotate(0deg);
          }
          50% {
            transform: translate3d(18px, 50vh, 0) rotate(180deg);
          }
          100% {
            transform: translate3d(-12px, 105vh, 0) rotate(360deg);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .noel-flake {
            display: none;
          }
        }
      `}</style>
    </>
  );
}