interface TimelineMonthEvent {
  beginMonth: number;
  endMonth?: number;
  category: string;
  title: string;
  slug: string;
  fragment: string;
}

/** Events include both boundary months. Identical destinations appear once per month. */
export function eventsByMonth<T extends TimelineMonthEvent>(
  events: readonly T[],
): T[][] {
  return Array.from({ length: 12 }, (_, index) => {
    const month = index + 1;
    const seen = new Set<string>();
    return events.filter((event) => {
      if (
        !Number.isInteger(event.beginMonth) ||
        event.beginMonth < 1 ||
        event.beginMonth > 12
      )
        return false;
      const endMonth =
        Number.isInteger(event.endMonth) &&
        event.endMonth !== undefined &&
        event.endMonth >= event.beginMonth &&
        event.endMonth <= 12
          ? event.endMonth
          : event.beginMonth;
      if (month < event.beginMonth || month > endMonth) return false;
      const key = JSON.stringify([
        event.category,
        event.title,
        event.slug,
        event.fragment,
      ]);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  });
}
