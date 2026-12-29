import dayjs from "dayjs";
import localeData from "dayjs/plugin/localeData";
import { dayjsLocaleMap, type Locale } from "@/lib/i18n/config";
import type { TimelineMeta } from "@/models/timeline";
import { timelineEventHref } from "@/utils/timeline-href";
import AnalyticsLink from "./analyticsLink";
import TimelineLayout from "./timelineLayout";
import "dayjs/locale/zh-cn";

dayjs.extend(localeData);

export default function Timeline({
  timeline,
  locale,
}: {
  timeline: TimelineMeta;
  locale: Locale;
}) {
  dayjs.locale(dayjsLocaleMap[locale]);
  const categories = Array.from(timeline.categories);

  const categoryRowInfo = categories.map((category) => {
    const events = timeline.eventsByCategory(category);
    return { category, events };
  });

  return (
    <TimelineLayout>
      <div className="flex">
        {/* Category labels - fixed on left, doesn't scroll */}
        <div className="w-20 sm:w-28 md:w-32 shrink-0 z-100 bg-neutral-100/40 dark:bg-neutral-900/40 backdrop-blur-lg">
          {/* Spacer for month header row */}
          <div className="h-10 sm:h-12 border-b border-neutral-300 dark:border-neutral-600" />
          {categoryRowInfo.map(({ category, events }) => (
            <div
              key={category}
              data-timeline-label
              className="flex items-center border-b border-neutral-300 dark:border-neutral-600"
              style={{ height: `${Math.max(1, events.length) * 100}px` }}
            >
              <span className="px-2 sm:px-3 py-1 font-semibold tracking-wider text-xs sm:text-sm line-clamp-2">
                {category}
              </span>
            </div>
          ))}
        </div>

        {/* Timeline content area - scrollable horizontally */}
        <div
          data-timeline-scroller
          className="timeline-scroller overflow-x-auto flex-1 min-w-0 scrollbar-thin cursor-grab @container"
        >
          <div className="w-max pr-48">
            <div className="min-w-[500vw] sm:min-w-[400vw] md:min-w-[300vw] relative">
              {/* Month markers at top */}
              <div className="h-10 sm:h-12 relative border-b border-neutral-300 dark:border-neutral-600">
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
                    className="absolute top-0 bottom-0 border-l border-neutral-300 dark:border-neutral-600 border-dashed"
                    style={{ left: `${(i / 12) * 100}%` }}
                  />
                ))}
              </div>

              {/* Category rows */}
              <div className="relative">
                {categoryRowInfo.map(({ category, events }) => (
                  <div
                    key={category}
                    data-timeline-category
                    className="relative border-b border-neutral-200 dark:border-neutral-600"
                    style={{ height: `${Math.max(1, events.length) * 100}px` }}
                  >
                    {/* Events */}
                    {events.map((event, i) => {
                      const duration = Math.max(
                        0,
                        (event.endDatePercentage ?? event.beginDatePercentage) -
                          event.beginDatePercentage,
                      );
                      return (
                        <div
                          key={i.toString()}
                          data-timeline-event
                          className="absolute animate-fade-in opacity-0"
                          style={{
                            top: `${i * 100 + 12}px`,
                            left: `${event.beginDatePercentage * 100}%`,
                            width: `max(180px, ${duration * 100}%)`,
                            animationDelay: `${i * 50}ms`,
                          }}
                        >
                          {/* Event card */}
                          <div className="group mx-1 flex items-start bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-600 rounded-xl p-3 min-h-16 shadow-sm hover:border-neutral-300 dark:hover:border-neutral-500 duration-200 hover:shadow-lg hover:-translate-y-0.5 transition-all">
                            <AnalyticsLink
                              href={timelineEventHref(
                                locale,
                                timeline.year,
                                event.slug,
                                event.fragment,
                              )}
                              source="timeline"
                              destination={`${timeline.year}/${event.slug}`}
                              className="sticky left-3 block w-fit min-w-0 text-neutral-800 dark:text-neutral-200 text-sm leading-snug group-hover:text-neutral-900 dark:group-hover:text-neutral-100 hover:underline whitespace-normal wrap-anywhere"
                              style={{
                                maxWidth: "min(100%, calc(100cqw - 1.5rem))",
                              }}
                            >
                              {event.title}
                            </AnalyticsLink>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </TimelineLayout>
  );
}
