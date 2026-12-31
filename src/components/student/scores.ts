export interface Score {
  date: Date;
  value: number;
  title: string;
}
export function average(scores: Score[]) {
  return scores.length
    ? Math.round(scores.reduce((sum, item) => sum + item.value, 0) / scores.length)
    : null;
}

export function byMonth(scores: Score[]) {
  const months = new Map<string, Score[]>();
  for (const item of scores) {
    const key = item.date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    months.set(key, [...(months.get(key) ?? []), item]);
  }
  return Array.from(months, ([title, group]) => ({
    title,
    value: average(group)!,
    date: group[0].date,
  }));
}
