import CardArtMotion from '@/components/common/CardArtMotion';
import type { ReactNode } from 'react';
import './achievements.css';

export default function AchievementBanner({ children }: { children: ReactNode }) {
  return (
    <div className="achievement-banner relative isolate flex min-h-48 items-center overflow-hidden rounded-2xl px-5 py-6 text-white sm:px-7">
      <div className="w-full min-w-0">{children}</div>
      <CardArtMotion top>
        <svg
          aria-hidden="true"
          className="achievement-medal pointer-events-none absolute"
          viewBox="0 0 240 210"
          fill="none"
        >
          <g stroke="#abede3" opacity=".25">
            <circle cx="120" cy="104" r="97" />
            <circle cx="120" cy="104" className="achievement-ring" r="79" strokeDasharray="3 8" />
          </g>
          <g className="card-glints" fill="#91e5d4">
            <path d="m34 35 3 10 10 3-10 3-3 10-3-10-10-3 10-3zM192 132l3 9 9 3-9 3-3 9-3-9-9-3 9-3z" />
            <circle cx="211" cy="91" r="4" />
            <circle cx="28" cy="142" r="3" />
          </g>
          <path
            className="card-glints card-spark-late"
            d="M189 36h18m-9-9v18M50 170h12m-6-6v12"
            stroke="#ff9583"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <g className="achievement-ribbon">
            <g transform="rotate(10 120 100)">
              <path d="m95 100-27 79 26-9 13 19 14-63 19 63 13-19 25 9-26-79" fill="#e45945" />
              <path d="m101 103-22 72 15-5 8 12 18-67 20 66 10-12 15 5-23-71" fill="#ff8975" />
              <circle cx="120" cy="92" r="58" fill="#c57529" />
              <circle cx="120" cy="86" r="58" fill="#ffcf61" />
              <path
                d="M63 86a57 57 0 0 1 109-23"
                stroke="#fff1ae"
                strokeWidth="4"
                strokeLinecap="round"
              />
              <circle cx="120" cy="86" r="46" fill="#ee9a34" stroke="#ffed92" strokeWidth="3" />
              <circle cx="120" cy="89" r="43" fill="#ffb83d" />
              <path d="m120 58 10 21 23 3-17 17 4 23-20-11-21 11 4-23-17-17 24-3z" fill="#db812d" />
              <path
                d="m120 52 10 21 23 3-17 17 4 23-20-11-21 11 4-23-17-17 24-3z"
                fill="#fff7ce"
                stroke="#fff7ce"
                strokeWidth="3"
                strokeLinejoin="round"
              />
              <path d="m120 52 10 21-10 13-10-13zM120 86l16 7 4 23-20-11z" fill="#ffe397" />
            </g>
          </g>
        </svg>
      </CardArtMotion>
    </div>
  );
}
