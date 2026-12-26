export interface AppDictionary {
  assets: { heading: string; viewAll: string; showLess: string; open: string };
  musicPlayer: {
    play: string;
    pause: string;
    seek: string;
    mute: string;
    unmute: string;
    open: string;
    unavailable: string;
    directUnavailable: string;
  };
  common: {
    brandShort: string;
    brandFull: string;
    copyrightLabel: string;
  };
  navbar: {
    home: string;
    timeline: string;
    collections: string;
    openMenu: string;
    closeMenu: string;
    openMusic: string;
    closeMusic: string;
    email: string;
    language: string;
    theme: string;
    themeLight: string;
    themeDark: string;
    themeSystem: string;
  };
  home: {
    welcomeHeading: string;
    heroTitle: string;
  };
  collectionsPage: {
    title: string;
  };
  changelog: {
    title: string;
    description: string;
    historyLabel: string;
    empty: string;
    loading: string;
    loadOlder: string;
    retry: string;
    error: string;
    shownCount: string;
  };
  timelinePage: {
    title: string;
  };
  yearPage: {
    remarkLabel: string;
    articlesHeading: string;
    timelineHeading: string;
  };
  articlePage: {
    descriptionLabel: string;
    lastUpdatedPrefix: string;
    createdAtFormat: string;
    updatedAtFormat: string;
    nextArticleLabel: string;
    nextYearLabel: string;
    thankYou: string;
  };
  toc: {
    readSuffix: string;
    timelineLabel: string;
    backToTopLabel: string;
  };
  timelineOverlay: {
    buttonLabel: string;
    title: string;
    description: string;
    close: string;
    scrubberAriaLabel: string;
  };
  footer: {
    mainSite: string;
    developmentBuild: string;
    revisionLabel: string;
    changelog: string;
  };
  articleMetadata: {
    heading: string;
    title: string;
    description: string;
    createdAt: string;
    updatedAt: string;
  };
  notFound: {
    message: string;
  };
}

const dictionary: AppDictionary = {
  assets: {
    heading: "Assets",
    viewAll: "View all",
    showLess: "Show less",
    open: "Open in a new tab",
  },
  musicPlayer: {
    play: "Play",
    pause: "Pause",
    seek: "Playback position",
    mute: "Mute",
    unmute: "Unmute",
    open: "Open in NetEase Music",
    unavailable:
      "Playback unavailable. Try again or open the song in NetEase Music.",
    directUnavailable: "Playback unavailable. Please try again later.",
  },
  common: {
    brandShort: "Recap",
    brandFull: "Ranzeplay's Recap",
    copyrightLabel: "Licensed under CC BY-SA 3.0",
  },
  navbar: {
    home: "Home",
    timeline: "Timeline",
    collections: "Collections",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    openMusic: "Show music controls",
    closeMusic: "Close music controls",
    email: "Send email",
    language: "Language",
    theme: "Theme",
    themeLight: "Light",
    themeDark: "Dark",
    themeSystem: "System",
  },
  home: {
    welcomeHeading: "Welcome to",
    heroTitle: "Ranzeplay's Recap",
  },
  collectionsPage: {
    title: "Collections",
  },
  changelog: {
    title: "Changelog",
    description: "The history of Ranzeplay's Recap, one commit at a time.",
    historyLabel: "Commit history",
    empty: "No commits yet.",
    loading: "Loading…",
    loadOlder: "Load older commits",
    retry: "Retry loading older commits",
    error: "Could not load older commits. Please try again.",
    shownCount: "{count} commits shown.",
  },
  timelinePage: {
    title: "Timeline",
  },
  yearPage: {
    remarkLabel: "Remark",
    articlesHeading: "Articles",
    timelineHeading: "Timeline",
  },
  articlePage: {
    descriptionLabel: "Description",
    lastUpdatedPrefix: "Last updated at",
    createdAtFormat: "MMMM D, YYYY",
    updatedAtFormat: "MMMM D, YYYY HH:mm",
    nextArticleLabel: "Continue reading",
    nextYearLabel: "Continue to the year",
    thankYou: "Thank you for reading, see you on the next January 1st!",
  },
  toc: {
    readSuffix: "read",
    timelineLabel: "Timeline",
    backToTopLabel: "Back to top",
  },
  timelineOverlay: {
    buttonLabel: "View Timeline",
    title: "Time Travel",
    description: "Time shift to explore different events.",
    close: "Close",
    scrubberAriaLabel: "Timeline scrubber",
  },
  footer: {
    mainSite: "Main site",
    developmentBuild: "Development Build",
    revisionLabel: "Rev",
    changelog: "Changelog",
  },
  articleMetadata: {
    heading: "Metadata",
    title: "Title",
    description: "Description",
    createdAt: "Created At",
    updatedAt: "Updated At",
  },
  notFound: {
    message: "Page Not Found",
  },
};

export default dictionary;
