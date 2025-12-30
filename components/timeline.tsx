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

export default function Timeline({
  timeline,
  locale,
}: {
  timeline: TimelineMeta;
  locale: Locale;
}) {
  dayjs.locale(dayjsLocaleMap[locale]);
  const categories = Array.from(timeline.categories);

  return (
    <div className="relative w-full min-h-screen mb-18">
      {/* Category headers - fixed at top */}
      <div className="sticky top-14 z-100 bg-white/70 backdrop-blur-sm py-4">
        <div className="flex justify-center gap-6">
          {categories.map((category) => (
            <div key={category} className="flex-1 max-w-xs">
              <span className="inline-block px-3 py-1 font-semibold tracking-wider">
                {category}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Timeline content area */}
      <div className="h-[200vh] relative">
        {/* Month markers on the left */}
        <div className="absolute left-4 top-0 w-16 h-full">
          {dayjs.months().map((month, i) => (
            <div
              key={month}
              className="absolute left-0 w-full flex items-center"
              style={{ top: `${(i / 12) * 100}%` }}
            >
              <span className="font-medium text-neutral-400 tracking-wide">
                {month}
              </span>
            </div>
          ))}
        </div>

        {/* Horizontal grid lines for months */}
        <div className="absolute inset-0 pointer-events-none">
          {dayjs.months().map((month, i) => (
            <div
              key={month}
              className="absolute left-0 right-0 border-t border-neutral-300 border-dashed ml-[8em]"
              style={{ top: `${(i / 12) * 100}%` }}
            />
          ))}
        </div>

        {/* Category columns */}
        <div className="relative h-full flex justify-center gap-6">
          {categories.map((category) => {
            const events = timeline.eventsByCategory(category);
            const colIndices = assignColumns(events);
            const maxCols =
              colIndices.length > 0 ? Math.max(...colIndices) + 1 : 1;

            return (
              <div key={category} className="flex-1 max-w-xs relative">
                {/* Events */}
                {events.map((event, i) => {
                  const colIndex = colIndices[i];
                  return (
                    <div
                      key={i.toString()}
                      className="absolute hover:z-40 transition-all"
                      style={{
                        left: `${(colIndex / maxCols) * 100}%`,
                        width: `${100 / maxCols}%`,
                        top: `${event.beginDatePercentage * 100}%`,
                        height: event.endDatePercentage
                          ? `${(event.endDatePercentage - event.beginDatePercentage) * 100}%`
                          : "auto",
                      }}
                    >
                      {/* Event card */}
                      <div
                        className="group bg-white border border-neutral-200 rounded-xl p-4 shadow-sm hover:border-neutral-300 duration-200 hover:shadow-lg transition-all min-h-16 left-1/2 ml-2"
                        style={{
                          height: event.endDatePercentage ? "100%" : "auto",
                        }}
                      >
                        <Link
                          href={`${buildLocalePath(locale, timeline.year, event.slug)}#${event.fragment}`}
                          className={`text-neutral-800 text-sm leading-snug group-hover:text-neutral-900 hover:underline ${event.endDatePercentage ? "sticky top-36" : ""}`}
                        >
                          {event.title}
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
