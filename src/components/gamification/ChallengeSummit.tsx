import CardArtMotion from '@/components/common/CardArtMotion';
import './challenges.css';

export default function ChallengeSummit() {
  return (
    <CardArtMotion top>
      <svg
        className="challenge-summit"
        aria-hidden="true"
        preserveAspectRatio="xMaxYMax meet"
        viewBox="0 0 420 190"
        fill="none"
      >
        <circle cx="277" cy="117" r="98" stroke="#a8efea" opacity=".18" />
        <circle cx="277" cy="117" r="76" fill="#95e7d8" opacity=".12" />
        <circle className="challenge-sun" cx="324" cy="79" r="27" fill="#ffcd79" />
        <path d="M0 190 123 80l52 46 40-27 61 47 91-55 53 35v64Z" fill="#258d8e" />
        <path d="m89 110 34-30 31 27-26-10-9 11-9-9z" fill="#81d4ca" />
        <path d="m45 190 123-86 49 20 56-62 66 68 19-13 62 73Z" fill="#8ed9ca" />
        <path d="m113 190 160-128-33 128z" fill="#4bbaaf" />
        <path d="m211 112 62-50 49 51-39-14-18 16-8-17z" fill="#e3fcf6" />
        <path d="M0 190q81-53 170-38t149-6q50-19 101 3v41Z" fill="#04646a" />
        <path
          d="M115 190q4-29 79-27t54-26q-14-10 1-17"
          stroke="#a5efde"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray="4 8"
          className="challenge-trail"
        />
        <circle cx="248" cy="120" r="5" fill="#ff9280" stroke="#fff" strokeWidth="2" />
        <g className="challenge-flag">
          <path d="M273 64V15" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
          <path
            className="challenge-pennant"
            d="M275 17q12-6 26-1t28 1l-10 11 9 10q-12 5-26 0t-27 0z"
            fill="#ff8875"
          />
        </g>
        <path
          className="card-glints"
          d="M173 36v16m-8-8h16M377 43v10m-5-5h10"
          stroke="#ffd39c"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          className="challenge-birds"
          d="m207 63 5-6 6 3m-26 13 4-4 4 2"
          stroke="#d9fcf6"
          strokeLinecap="round"
          strokeWidth="2.5"
        />
      </svg>
    </CardArtMotion>
  );
}
