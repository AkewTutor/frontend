import CardArtMotion from '@/components/common/CardArtMotion';
import { Headset, MessageSquareText, ShieldCheck } from 'lucide-react';
import './supportBanner.css';

export default function SupportBanner({ complaints = false }: { complaints?: boolean }) {
  const Icon = complaints ? ShieldCheck : Headset;
  return (
    <div className="relative isolate flex min-h-40 items-center justify-between gap-4 overflow-hidden rounded-2xl bg-linear-to-r from-[#003b46] to-[#087579] px-5 py-7 text-white sm:px-8">
      <div className="min-w-0 max-w-lg">
        <h2 className="text-xl font-extrabold leading-tight sm:text-2xl">
          {complaints ? 'Report a concern' : 'How can we help?'}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[#d1f1ef]">
          {complaints
            ? 'Tell us what happened and track updates in your complaint history.'
            : 'Call the AKEW Tutor team or send a message on Telegram.'}
        </p>
      </div>
      <CardArtMotion>
        <div
          aria-hidden="true"
          className="support-art relative mr-3 grid size-16 shrink-0 place-items-center rounded-full border border-white/25 bg-white/10 sm:mr-10 sm:size-24"
        >
          <div className="card-orbit absolute -inset-4 rounded-full border border-dashed border-white/30">
            <span className="absolute left-[12%] top-[12%] size-2 rounded-full bg-[#91e5d4]" />
            <span className="absolute bottom-0 left-1/2 size-1.5 rounded-full bg-[#ffad96]" />
          </div>
          <Icon className="size-[58%] text-[#d1fff6]" strokeWidth={1.8} />
          <div className="support-bubble absolute -right-1 -bottom-1 grid size-[42%] rotate-12 place-items-center rounded-[30%] bg-[#ff907c] text-[#003b46] shadow-md">
            <MessageSquareText className="size-[60%]" />
          </div>
        </div>
      </CardArtMotion>
    </div>
  );
}
