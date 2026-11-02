export interface AppDictionary {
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
    developmentBuild: string;
    revisionLabel: string;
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
    developmentBuild: "Development Build",
    revisionLabel: "Rev",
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
