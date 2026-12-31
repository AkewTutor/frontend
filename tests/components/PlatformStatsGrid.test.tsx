import { MemoryRouter } from 'react-router-dom';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import PlatformStatsGrid from '@/components/admin-support/PlatformStatsGrid';

const health = {
  openDisputes: 4,
  overdueMatchApprovals: 7,
  recordingComplianceEscalations: 3,
  pendingPayoutBatches: 9,
  generatedAt: '2026-09-06T15:00:00Z',
};

describe('PlatformStatsGrid', () => {
  it('renders all four headline stats with the right values', () => {
    render(
      <MemoryRouter>
        <PlatformStatsGrid health={health} />
      </MemoryRouter>
    );

    const cases: [string, string][] = [
      ['Open complaints', '4'],
      ['Overdue approvals', '7'],
      ['Escalated recordings', '3'],
      ['Pending payouts', '9'],
    ];
    for (const [label, value] of cases) {
      expect(screen.getByText(label).closest('li')).toHaveTextContent(value);
    }
  });

  it('shows a last-updated timestamp from generatedAt', () => {
    render(
      <MemoryRouter>
        <PlatformStatsGrid health={health} />
      </MemoryRouter>
    );

    expect(
      screen.getByText(`Last updated ${new Date(health.generatedAt).toLocaleString()}`)
    ).toBeInTheDocument();
  });

  it('reflects refreshed values on re-render', () => {
    const { rerender } = render(
      <MemoryRouter>
        <PlatformStatsGrid health={health} />
      </MemoryRouter>
    );
    rerender(
      <MemoryRouter>
        <PlatformStatsGrid
          health={{ ...health, openDisputes: 5, generatedAt: '2026-09-06T15:01:00Z' }}
        />
      </MemoryRouter>
    );

    expect(screen.getByText('Open complaints').closest('li')).toHaveTextContent('5');
    expect(
      screen.getByText(`Last updated ${new Date('2026-09-06T15:01:00Z').toLocaleString()}`)
    ).toBeInTheDocument();
  });
});
