import dayjs from "dayjs";
import localeData from "dayjs/plugin/localeData";
import Link from "next/link";
import { dayjsLocaleMap, type Locale } from "@/lib/i18n/config";
import { buildLocalePath } from "@/lib/i18n/routing";
import type { TimelineEvent, TimelineMeta } from "@/models/timeline";
import "dayjs/locale/zh-cn";

dayjs.extend(localeData);

function overlaps(a: TimelineEvent, b: TimelineEvent): boolean {
  const aEnd = a.endDatePercentage ?? a.beginDatePercentage;
  const bEnd = b.endDatePercentage ?? b.beginDatePercentage;
  const actualOverlap =
    a.beginDatePercentage < bEnd && b.beginDatePercentage < aEnd;
  const gap = Math.max(
    0,
    b.beginDatePercentage - aEnd,
    a.beginDatePercentage - bEnd,
  );
  return actualOverlap || gap < 10 / 365;
}

const rowHeight = 70;

function assignColumns(events: TimelineEvent[]): number[] {
  const sorted = [...events].sort(
    (a, b) => a.beginDatePercentage - b.beginDatePercentage,
  );
  const columns: TimelineEvent[][] = [];
  const colIndices: number[] = new Array(events.length);

  for (const event of sorted) {
    let assigned = false;
    for (let i = 0; i < columns.length; i++) {
      const col = columns[i];
      const last = col[col.length - 1];
      if (!last || !overlaps(last, event)) {
        col.push(event);
        colIndices[events.indexOf(event)] = i;
        assigned = true;
        break;
      }
    }
    if (!assigned) {
      columns.push([event]);
      colIndices[events.indexOf(event)] = columns.length - 1;
    }
  }

  return colIndices;
}

function assignRows(events: TimelineEvent[]): number[] {
  const sorted = [...events].sort(
    (a, b) => a.beginDatePercentage - b.beginDatePercentage,
  );
  const rows: TimelineEvent[][] = [];
  const rowIndices: number[] = new Array(events.length);

  for (const event of sorted) {
    let assigned = false;
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const last = row[row.length - 1];
      if (!last || !overlaps(last, event)) {
        row.push(event);
        rowIndices[events.indexOf(event)] = i;
        assigned = true;
        break;
      }
    }
    if (!assigned) {
      rows.push([event]);
      rowIndices[events.indexOf(event)] = rows.length - 1;
    }
  }

  return rowIndices;
}

export default function Timeline({
  timeline,
  locale,
}: {
  timeline: TimelineMeta;
  locale: Locale;
}) {
  dayjs.locale(dayjsLocaleMap[locale]);
  const categories = Array.from(timeline.categories);

  // Pre-calculate row info for each category
  const categoryRowInfo = categories.map((category) => {
    const events = timeline.eventsByCategory(category);
    const rowIndices = assignRows(events);
    const maxRows = rowIndices.length > 0 ? Math.max(...rowIndices) + 1 : 1;
    return { category, events, rowIndices, maxRows };
  });

  return (
    <div className="relative w-full mb-12 sm:mb-18">
      <div className="flex">
        {/* Category labels - fixed on left, doesn't scroll */}
        <div className="w-20 sm:w-28 md:w-32 shrink-0 z-100 bg-neutral-100/40 backdrop-blur-lg">
          {/* Spacer for month header row */}
          <div className="h-10 sm:h-12 border-b border-neutral-300" />
          {categoryRowInfo.map(({ category, maxRows }) => (
            <div
              key={category}
              className="flex items-center border-b border-neutral-300"
              style={{ height: `${maxRows * rowHeight}px` }}
            >
              <span className="px-2 sm:px-3 py-1 font-semibold tracking-wider text-xs sm:text-sm line-clamp-2">
                {category}
              </span>
            </div>
          ))}
        </div>

        {/* Timeline content area - scrollable horizontally */}
        <div className="overflow-x-auto flex-1 scrollbar-hide">
          <div className="min-w-[500vw] sm:min-w-[400vw] md:min-w-[300vw] relative">
            {/* Month markers at top */}
            <div className="h-10 sm:h-12 relative border-b border-neutral-300">
              {dayjs.months().map((month, i) => (
                <div
                  key={month}
                  className="absolute top-0 h-full flex items-center"
                  style={{ left: `${(i / 12) * 100}%` }}
                >
                  <span className="font-medium text-neutral-400 tracking-wide text-xs sm:text-sm pl-2 sm:pl-3">
                    <span className="hidden sm:inline">{month}</span>
                    <span className="sm:hidden">{month.slice(0, 3)}</span>
                  </span>
                </div>
              ))}
            </div>

            {/* Vertical grid lines for months */}
            <div className="absolute top-0 bottom-0 left-0 right-0 pointer-events-none">
              {dayjs.months().map((month, i) => (
                <div
                  key={month}
                  className="absolute top-0 bottom-0 border-l border-neutral-300 border-dashed"
                  style={{ left: `${(i / 12) * 100}%` }}
                />
              ))}
            </div>

            {/* Category rows */}
            <div className="relative">
              {categoryRowInfo.map(
                ({ category, events, rowIndices, maxRows }) => (
                  <div
                    key={category}
                    className="relative border-b border-neutral-200"
                    style={{ height: `${maxRows * rowHeight}px` }}
                  >
                    {/* Events */}
                    {events.map((event, i) => {
                      const rowIndex = rowIndices[i];
                      const hasEndDate = !!event.endDatePercentage;
                      return (
                        <div
                          key={i.toString()}
                          className="absolute hover:z-40 transition-all py-1 animate-fade-in opacity-0"
                          style={{
                            top: `${rowIndex * rowHeight}px`,
                            height: `${rowHeight}px`,
                            left: `${event.beginDatePercentage * 100}%`,
                            width: hasEndDate
                              ? `${(event.endDatePercentage - event.beginDatePercentage) * 100}%`
                              : "auto",
                            minWidth: "120px",
                            maxWidth: hasEndDate ? undefined : "180px",
                            animationDelay: `${i * 50}ms`,
                          }}
                        >
                          {/* Event card */}
                          <div className="group bg-white border border-neutral-200 rounded-xl p-3 shadow-sm hover:border-neutral-300 duration-200 hover:shadow-lg hover:-translate-y-0.5 transition-all h-full overflow-hidden">
                            <Link
                              href={`${buildLocalePath(locale, timeline.year, event.slug)}#${event.fragment}`}
                              className="text-neutral-800 text-sm leading-snug group-hover:text-neutral-900 hover:underline line-clamp-3"
                            >
                              {event.title}
                            </Link>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ),
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
