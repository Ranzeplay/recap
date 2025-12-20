import dayjs from "dayjs";
import localeData from "dayjs/plugin/localeData";
import type { TimelineMeta } from "@/models/timeline";

dayjs.extend(localeData);

export default function Timeline({ timeline }: { timeline: TimelineMeta }) {
  const categories = Array.from(timeline.categories);

  return (
    <div className="relative w-full min-h-screen">
      {/* Category headers - fixed at top */}
      <div className="sticky top-14 z-20 bg-white/95 backdrop-blur-sm border-b border-neutral-200 py-4">
        <div className="flex justify-center gap-6">
          {categories.map((category) => (
            <div key={category} className="flex-1 max-w-xs">
              <span className="inline-block px-3 py-1 text-xs font-semibold uppercase tracking-wider text-neutral-600 bg-neutral-100 rounded-full">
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
              <span className="text-sm font-medium text-neutral-400 tracking-wide">
                {month.slice(0, 3).toUpperCase()}
              </span>
            </div>
          ))}
        </div>

        {/* Horizontal grid lines for months */}
        <div className="absolute inset-0 pointer-events-none">
          {dayjs.months().map((month, i) => (
            <div
              key={month}
              className="absolute left-0 right-0 border-t border-neutral-200 border-dashed"
              style={{ top: `${(i / 12) * 100}%` }}
            />
          ))}
        </div>

        {/* Category columns */}
        <div className="relative h-full flex justify-center gap-6">
          {categories.map((category) => (
            <div key={category} className="flex-1 max-w-xs relative">
              {/* Vertical line */}
              <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-linear-to-b from-neutral-300 to-transparent" />

              {/* Events */}
              {timeline.eventsByCategory(category).map((event) => (
                <div
                  key={event.slug}
                  className="absolute left-0 right-0 pl-8"
                  style={{ top: `${event.beginDatePercentage * 100}%` }}
                >
                  {/* Connection dot */}
                  <div className="absolute left-2.5 top-4 w-3.5 h-3.5 rounded-full bg-neutral-400 border-2 border-white shadow-sm" />

                  {/* Event card */}
                  <div className="group bg-white border border-neutral-200 rounded-xl p-4 shadow-sm hover:shadow-md hover:border-neutral-300 transition-all duration-200 cursor-pointer">
                    <p className="text-xs font-medium text-neutral-400 mb-1">
                      {dayjs(
                        `${event.year}-${event.beginMonth}-${event.beginDay}`,
                      ).format("MMM D")}
                    </p>
                    <h3 className="font-semibold text-neutral-800 text-sm leading-snug group-hover:text-neutral-900">
                      {event.title}
                    </h3>
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
