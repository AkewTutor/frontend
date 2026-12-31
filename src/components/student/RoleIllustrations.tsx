export function FamilyBook() {
  return (
    <>
      <g className="glint" fill="#ffab99">
        <path d="M47 63q2 13 13 15-11 2-13 15-2-13-13-15 11-2 13-15M206 35q2 10 11 12-9 2-11 12-2-10-11-12 9-2 11-12" />
        <circle cx="78" cy="41" r="3.5" fill="#9cece0" />
        <circle cx="220" cy="94" r="4" fill="#9cece0" />
      </g>
      <g className="family-book" strokeLinejoin="round">
        <path
          d="M40 117q44-8 90 12 46-20 90-12v62q-45-7-90 13-45-20-90-13Z"
          fill="#003b46"
          stroke="#003b46"
          strokeWidth="10"
        />
        <path
          d="M40 113q44-8 90 12 46-20 90-12v62q-45-7-90 13-45-20-90-13Z"
          fill="#7ed4cb"
          stroke="#7ed4cb"
          strokeWidth="8"
        />
        <path d="M46 107q41-9 84 15 43-24 84-15v62q-44-5-84 16-40-21-84-16Z" fill="#c6eee9" />
        <path d="M53 98q41-5 77 25v59q-31-23-77-22Z" fill="#f6ffff" />
        <path d="M207 98q-41-5-77 25v59q31-23 77-22Z" fill="#e4faf6" />
        <path
          d="M130 124v56M67 120q21 1 39 12m-39 4q18 1 30 8m96-24q-21 1-39 12m39 4q-18 1-30 8"
          stroke="#99d6ce"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <path d="M174 158l16-4v36l-8-5-8 9Z" fill="#ff8875" />
        <g className="family-sprout">
          <path
            d="M130 135Q124 94 132 63M129 113L99 89m29 12 30-25"
            stroke="#5ed8c3"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <g className="family-leaves">
            <path d="M124 110Q80 114 75 71q46-2 49 39" fill="#93edcf" />
            <path d="M135 96q5-41 51-40-5 43-51 40" fill="#60d9c0" />
            <path
              d="M124 110 92 85m43 11 32-26"
              stroke="#138f86"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
          </g>
          <g className="family-heart">
            <path
              d="M132 71C120 63 96 48 105 32Q116 16 132 31Q148 16 159 32C168 48 144 63 132 71"
              fill="#ff8875"
            />
            <path d="M112 40q1-8 9-8" stroke="#ffd1c5" strokeWidth="4" strokeLinecap="round" />
          </g>
        </g>
      </g>
    </>
  );
}

export function TeachingBoard() {
  return (
    <>
      <path
        className="glint"
        d="M36 42v20m-10-10h20m169 119v22m-11-11h22"
        stroke="#ff8875"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <g transform="rotate(-5 130 108)" strokeLinejoin="round" strokeLinecap="round">
        <path d="M94 149l-19 44m88-44 19 44" stroke="#8ed5cd" strokeWidth="11" />
        <rect x="50" y="47" width="159" height="121" rx="14" fill="#6bb4af" />
        <rect x="50" y="41" width="159" height="121" rx="14" fill="#d1f6ef" />
        <rect x="59" y="50" width="141" height="103" rx="8" fill="#004751" />
        <path
          d="M76 66h106M76 83h106M76 100h106M76 117h106M76 134h106M87 60v83m21-83v83m21-83v83m21-83v83m21-83v83"
          stroke="#fff"
          opacity=".09"
        />
        <path
          d="M86 73V132H170Z"
          className="board-line"
          pathLength="1"
          stroke="#f1fffc"
          strokeWidth="4.5"
        />
        <path d="M86 119h13v13" className="board-angle" stroke="#ffab99" strokeWidth="3.5" />
        <path d="M74 156h112" stroke="#6bb4af" strokeWidth="5" />
        <path d="M83 152h19" stroke="#fff" strokeWidth="6" />
        <g className="board-pencil">
          <g transform="rotate(37)">
            <path d="M-10-22 0 0 10-22Z" fill="#ffdfb1" />
            <path d="M-4-9 0 0 4-9Z" fill="#003b46" />
            <rect x="-10" y="-87" width="20" height="26" rx="7" fill="#ffb5a7" />
            <path d="M-10-73h20v51H-10Z" fill="#ff8875" />
            <path d="M4-73h6v51H4Z" fill="#d95d50" />
            <path d="M-5-64v37" stroke="#ffd5ca" strokeWidth="3" />
            <path d="M-10-77h20v8H-10Z" fill="#e4faf6" />
          </g>
        </g>
      </g>
    </>
  );
}
