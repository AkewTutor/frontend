import { useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { FamilyBook, TeachingBoard } from './RoleIllustrations';
import './lessonArt.css';

export default function LessonArt({
  variant = 'student',
}: {
  variant?: 'student' | 'parent' | 'tutor';
}) {
  const [paused, setPaused] = useState(false);
  return (
    <>
      <div className="lesson-art" data-paused={paused}>
        <svg aria-hidden="true" viewBox="0 0 260 218" fill="none">
          <circle cx="131" cy="111" r="96" stroke="white" opacity=".14" />
          <circle cx="131" cy="111" r="77" stroke="white" opacity=".15" strokeDasharray="3 8" />
          {variant === 'parent' ? (
            <FamilyBook />
          ) : variant === 'tutor' ? (
            <TeachingBoard />
          ) : (
            <StudentGraph />
          )}
        </svg>
      </div>
      <button
        aria-label={paused ? 'Play lesson animation' : 'Pause lesson animation'}
        onClick={() => setPaused(!paused)}
        type="button"
        className="lesson-control absolute bottom-1 right-1 grid size-10 place-items-center rounded-full text-white/80 hover:bg-white/15 motion-reduce:hidden"
      >
        {paused ? <Play size={15} /> : <Pause size={15} />}
      </button>
    </>
  );
}

function StudentGraph() {
  return (
    <>
      <g className="orbit">
        <circle cx="35" cy="111" r="6" fill="#8CE1D8" />
        <circle cx="227" cy="111" r="4" fill="#ff8875" />
      </g>
      <path
        className="glint"
        d="M33 26v24m-12-12h24M219 26v28m-14-14h28"
        stroke="#ff8875"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <g className="slate">
        <g transform="rotate(-10 128 108)">
          <rect x="64" y="50" width="128" height="126" rx="17" fill="#72bdb7" />
          <rect x="64" y="44" width="128" height="126" rx="17" fill="#cff1eb" />
          <rect x="74" y="55" width="108" height="104" rx="9" fill="#f6ffff" />
          <path d="M85 88h86M85 109h86M85 130h86M105 67v80M128 67v80M151 67v80" stroke="#d4eae9" />
          <path d="M105 67v80M85 130h86" stroke="#68adac" strokeWidth="1.7" />
          <path d="M86 77Q128 178 170 77" stroke="#087F83" strokeWidth="6" strokeLinecap="round" />
          <circle className="tracer" cx="128" cy="127.5" r="6.5" fill="#ff806c" />
        </g>
      </g>
      <g className="sigma">
        <g transform="rotate(14 189 166)">
          <rect x="159" y="141" width="59" height="55" rx="12" fill="#d85f50" />
          <rect x="159" y="137" width="59" height="55" rx="12" fill="#ff8875" />
          <path
            d="M201 151h-24l14 13-14 13h24"
            stroke="#003B46"
            strokeWidth="3.5"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        </g>
      </g>
    </>
  );
}
