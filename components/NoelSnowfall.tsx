'use client';

import React from 'react';
import { ENABLE_NOEL } from '../lib/seasonal';

const SNOWFLAKES = [
  { left: '4%', size: 6, duration: 11, delay: 0, opacity: 0.7 },
  { left: '9%', size: 4, duration: 14, delay: 2, opacity: 0.5 },
  { left: '15%', size: 7, duration: 12, delay: 1, opacity: 0.75 },
  { left: '21%', size: 5, duration: 15, delay: 4, opacity: 0.6 },
  { left: '28%', size: 6, duration: 10, delay: 0.5, opacity: 0.65 },
  { left: '34%', size: 4, duration: 16, delay: 3, opacity: 0.5 },
  { left: '40%', size: 8, duration: 13, delay: 1.5, opacity: 0.7 },
  { left: '46%', size: 5, duration: 11, delay: 5, opacity: 0.55 },
  { left: '52%', size: 6, duration: 14, delay: 2.5, opacity: 0.75 },
  { left: '58%', size: 4, duration: 12, delay: 0.8, opacity: 0.5 },
  { left: '64%', size: 7, duration: 15, delay: 3.5, opacity: 0.7 },
  { left: '70%', size: 5, duration: 11, delay: 1.2, opacity: 0.6 },
  { left: '76%', size: 6, duration: 13, delay: 4.2, opacity: 0.65 },
  { left: '82%', size: 4, duration: 16, delay: 0.3, opacity: 0.5 },
  { left: '88%', size: 7, duration: 12, delay: 2.8, opacity: 0.7 },
  { left: '94%', size: 5, duration: 14, delay: 1.7, opacity: 0.6 },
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
              width: `${flake.size}px`,
              height: `${flake.size}px`,
              opacity: flake.opacity,
              animationDuration: `${flake.duration}s`,
              animationDelay: `${flake.delay}s`,
            }}
          />
        ))}
      </div>

      <style jsx global>{`
        .noel-flake {
          position: absolute;
          top: -12px;
          border-radius: 9999px;
          background: radial-gradient(circle, #ffffff 30%, #dbeafe 100%);
          box-shadow: 0 0 6px rgba(255, 255, 255, 0.8);
          animation-name: noel-fall;
          animation-timing-function: linear;
          animation-iteration-count: infinite;
        }

        @keyframes noel-fall {
          0% {
            transform: translate3d(0, -10px, 0);
          }
          50% {
            transform: translate3d(18px, 50vh, 0);
          }
          100% {
            transform: translate3d(-12px, 105vh, 0);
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