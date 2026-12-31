import { Medal, Users } from 'lucide-react';
import type { LeaderboardEntry } from '@/types';

const medalColors = [
  'text-amber-600 dark:text-amber-300',
  'text-slate-500 dark:text-slate-300',
  'text-orange-700 dark:text-orange-300',
];

export default function LeaderboardTable({
  rankings,
  callerRank,
  parent = false,
}: {
  rankings: LeaderboardEntry[];
  callerRank: number;
  parent?: boolean;
}) {
  if (!rankings.length)
    return (
      <div role="status" className="flex flex-col items-center gap-3 pt-8 text-center">
        <Users size={34} className="text-primary" />
        <p className="text-lg font-bold">No rankings yet.</p>
        <p className="text-sm text-muted-foreground">
          Students appear here when they earn XP during this period.
        </p>
      </div>
    );
  return (
    <table
      aria-label="Grade rankings"
      className="w-full table-fixed text-left text-sm tabular-nums"
    >
      <thead className="bg-muted/70 text-xs text-muted-foreground">
        <tr>
          <th scope="col" className="w-16 py-4 text-center sm:w-24">
            Rank
          </th>
          <th scope="col" className="px-2">
            Name
          </th>
          <th scope="col" className="w-20 pr-4 text-right sm:w-32 sm:pr-7">
            XP
          </th>
        </tr>
      </thead>
      <tbody className="divide-y">
        {rankings.map((entry) => {
          const current = callerRank > 0 && entry.rank === callerRank;
          const color = medalColors[entry.rank - 1];
          return (
            <tr
              key={entry.rank}
              aria-current={current ? 'true' : undefined}
              className={
                current
                  ? 'bg-[#e2f5f2] shadow-[inset_4px_0_#087f83] dark:bg-[#194447]'
                  : 'hover:bg-muted/40'
              }
            >
              <td className="py-5">
                <div className="flex items-center justify-center gap-1 font-semibold">
                  {color && <Medal size={18} className={color} />} {entry.rank}
                </div>
              </td>
              <td className="px-2 py-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold [overflow-wrap:anywhere]">
                    {entry.displayName}
                  </span>
                  {current && (
                    <span className="rounded-full bg-[#076d70] px-2 py-1 text-xs font-semibold text-white">
                      {parent ? 'Selected student' : 'You'}
                    </span>
                  )}
                </div>
              </td>
              <td className="pr-4 text-right font-bold [overflow-wrap:anywhere] sm:pr-7">
                {entry.xp}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
