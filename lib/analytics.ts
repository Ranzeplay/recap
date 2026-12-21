type QueuedEvent = {
  name: string;
  parameters: Record<string, string>;
};

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const queuedEvents: QueuedEvent[] = [];
let analyticsReady = false;

function flushEvents() {
  if (!analyticsReady || !window.gtag) return;
  for (const event of queuedEvents.splice(0)) {
    window.gtag("event", event.name, event.parameters);
  }
}

export function trackEvent(name: string, parameters?: Record<string, string>) {
  if (!process.env.NEXT_PUBLIC_GA_ID) return;

  const event = { name, parameters: parameters ?? {} };
  if (analyticsReady && window.gtag) {
    window.gtag("event", event.name, event.parameters);
  } else {
    queuedEvents.push(event);
  }
}

export function initializeAnalytics(gaId: string) {
  if (analyticsReady) return;
  window.dataLayer ??= [];
  window.gtag ??= function () {
    // Google expects an Arguments object in its standard gtag command queue.
    // biome-ignore lint/complexity/noArguments: preserve the documented gtag format.
    window.dataLayer?.push(arguments);
  };
  window.gtag("js", new Date());
  window.gtag("config", gaId);
  analyticsReady = true;
  flushEvents();
}
