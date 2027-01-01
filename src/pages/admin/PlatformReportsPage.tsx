import { useState } from 'react';
import '@/components/common/workspacePicker.css';
import './reports.css';
import { Search } from 'lucide-react';
import ActivityHistoryTable from '@/components/admin-support/ActivityHistoryTable';
import TutorPerformanceTable from '@/components/admin-support/TutorPerformanceTable';

export default function PlatformReportsPage() {
  const [activity, setActivity] = useState(true);
  const [query, setQuery] = useState('');
  const search = query.trim().toLowerCase();

  return (
    <div className="reports mx-auto max-w-[1200px] space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold sm:text-3xl">Platform reports</h1>
        <label className="flex min-h-10 w-full items-center gap-2 rounded-xl border bg-card px-3 focus-within:ring-2 focus-within:ring-primary sm:w-80">
          <Search size={17} />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={activity ? 'Search events on this page' : 'Search tutors on this page'}
            aria-label="Search this report page"
            className="w-full min-w-0 bg-transparent text-sm outline-none"
          />
        </label>
      </div>
      <div role="group" aria-label="Report view" className="flex gap-6 border-b">
        {['Activity', 'Tutors'].map((label, i) => (
          <button
            key={label}
            type="button"
            aria-pressed={activity === (i === 0)}
            onClick={() => {
              setActivity(i === 0);
              setQuery('');
            }}
            className="-mb-px min-h-10 border-b-2 border-transparent px-1 text-sm font-bold text-muted-foreground hover:text-primary aria-pressed:border-primary aria-pressed:text-primary"
          >
            {label}
          </button>
        ))}
      </div>
      {activity ? (
        <ActivityHistoryTable search={search} clearSearch={() => setQuery('')} />
      ) : (
        <TutorPerformanceTable search={search} clearSearch={() => setQuery('')} />
      )}
    </div>
  );
}
