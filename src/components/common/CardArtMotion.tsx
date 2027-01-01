import { Pause, Play } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import './cardArtMotion.css';

export default function CardArtMotion({
  children,
  top = false,
}: {
  children: ReactNode;
  top?: boolean;
}) {
  const [paused, setPaused] = useState(false);
  return (
    <div className="card-art-motion contents" data-paused={paused}>
      {children}
      <button
        type="button"
        className={
          'group absolute right-0.5 z-10 grid size-10 place-items-center rounded-full text-white focus-visible:outline-white motion-reduce:hidden ' +
          (top ? 'top-0.5' : 'bottom-0.5')
        }
        aria-label={paused ? 'Play card animation' : 'Pause card animation'}
        onClick={() => setPaused((value) => !value)}
      >
        <span className="grid size-7 place-items-center rounded-full bg-[#003b46]/55 group-hover:bg-[#003b46] motion-safe:transition-colors">
          {paused ? <Play size={14} /> : <Pause size={14} />}
        </span>
      </button>
    </div>
  );
}
