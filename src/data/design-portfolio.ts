export type DesignPortfolioChapter = {
  slug: string;
  project:
    | "Portfolio"
    | "Spaces"
    | "Watchlist"
    | "Product Finder"
    | "Design practice";
  navLabel: string;
  navTag: string;
  title: string;
  summary: string;
  /** Sub-chapters inside this chapter, listed under it in the navigation. `id` is the element's id on the page. */
  sections?: readonly { id: string; label: string; tag: string }[];
  /** Kept in the code but not shown on the page or in its navigation. */
  hidden?: boolean;
};

const allDesignPortfolioChapters: readonly DesignPortfolioChapter[] = [
  {
    slug: "portfolio-direction",
    project: "Portfolio",
    navLabel: "Introduction",
    navTag: "Profile",
    title: "Design Portfolio",
    summary:
      "Product and UX work spanning research, product definition, information architecture, interaction design, prototyping and implementation.",
  },
  {
    slug: "spaces-problem",
    project: "Spaces",
    navLabel: "End-to-end process",
    navTag: "Product Design",
    title: "Helping people find spaces that meet their needs",
    summary:
      "The project moved through research planning, user and owner journey mapping, opportunity qualification, product requirements, task flows, information architecture and interaction design before the service model became a working product.",
  },
  {
    slug: "spaces-two-sided-service",
    project: "Spaces",
    navLabel: "Two-sided service",
    navTag: "Service Design",
    title: "Mapping a service across user and owner needs",
    summary:
      "Service-design methods shaped research planning, synthesis and separate journeys for people using and operating the spaces. This made both sides’ needs and constraints visible for clearer service and product decisions.",
  },
  {
    slug: "spaces-product-scope",
    project: "Spaces",
    navLabel: "Product scope",
    navTag: "Product Strategy",
    title: "Turning opportunities into a focused product scope",
    summary:
      "User stories and opportunities became prioritised requirements. Qualified How Might We questions and primary flows then defined a focused first release.",
  },
  {
    slug: "spaces-experience-model",
    project: "Spaces",
    navLabel: "Experience model",
    navTag: "Interaction Design",
    title: "Modelling two connected experiences",
    summary:
      "Separate information architectures and task flows for users and space owners informed wireframes for discovery, comparison, evaluation and operational overview.",
  },
  {
    slug: "spaces-live-product",
    project: "Spaces",
    navLabel: "Live product",
    navTag: "Implementation",
    title: "From wireframes to a functioning model",
    summary:
      "The wireframes informed a functioning model of the user experience, carrying content structure and interaction logic into the directory, location detail and feedback flows.",
  },
  {
    slug: "watchlist-introduction",
    project: "Watchlist",
    navLabel: "Introduction",
    navTag: "Review & Planning",
    title: "Planning what to watch, not logging what you watched",
    summary:
      "A self-initiated interaction and interface design exploration. Seven services were reviewed, a whole app was planned, and one new idea became the focus: a planner for the seasons you follow.",
  },
  {
    slug: "watchlist-benchmark",
    project: "Watchlist",
    navLabel: "Product landscape",
    navTag: "Benchmarking",
    title: "Finding where existing products fall short",
    summary:
      "Seven tracking and listings services were compared on desktop and mobile. They list episodes by day and are built around recording what has been watched. None shows how the seasons you follow run and overlap.",
    hidden: true,
  },
  {
    slug: "watchlist-structure",
    project: "Watchlist",
    navLabel: "Product structure",
    navTag: "Information Architecture",
    title: "Turning the gaps into a product structure",
    summary:
      "Structure ideation grouped the requirements and opportunities into a small number of places, which became an information architecture built around saving shows and release timing.",
    hidden: true,
  },
  {
    slug: "watchlist-saving",
    project: "Watchlist",
    navLabel: "Saving a show",
    navTag: "Interaction Design",
    title: "Deciding how saving works",
    summary:
      "Saving was sketched three ways before choosing a save that succeeds first and asks for organisation second.",
    hidden: true,
  },
  {
    slug: "watchlist-planner",
    project: "Watchlist",
    navLabel: "Season planner",
    navTag: "Interaction & UI Design",
    title: "How might we show what is coming out over the next few weeks?",
    summary:
      "Nothing reviewed shows how the seasons you follow run and overlap, so there was no pattern to borrow.",
    sections: [
      { id: "watchlist-planner-desktop-stage", label: "Desktop design", tag: "Interaction Design" },
      { id: "watchlist-planner-phone-stage", label: "Mobile design", tag: "UI Design" },
    ],
  },
  {
    slug: "watchlist-app",
    project: "Watchlist",
    navLabel: "Full app",
    navTag: "Interface Design",
    title: "The app around the planner",
    summary:
      "The planner belongs to a whole app, designed and built for desktop and phone. It is one of three views of the release calendar, beside Upcoming and Week.",
  },
  {
    slug: "watchlist-review",
    project: "Watchlist",
    navLabel: "Working product",
    navTag: "Interface Design",
    title: "Bringing it together in a working product",
    summary:
      "The structure, saving and release views come together in one responsive application. Release certainty is shown by shape and label as well as tone, and empty or failed screens each offer a next step.",
    hidden: true,
  },
  {
    slug: "finder-problem",
    project: "Product Finder",
    navLabel: "Adaptive search logic",
    navTag: "Systems Design",
    title: "Modelling adaptive search and fallback logic",
    summary:
      "Process mapping established the decision logic; systems design and prototyping refined the matching, fallback and revision rules, making the search behaviour explicit and testable.",
  },
  {
    slug: "ai-supported-design-practice",
    project: "Design practice",
    navLabel: "Design Practices",
    navTag: "Ways of Working",
    title: "Design Practices",
    summary:
      "Principles for using AI in design thinking.",
  },
] as const;

export const designPortfolioChapters: readonly DesignPortfolioChapter[] = allDesignPortfolioChapters.filter((chapter) => !chapter.hidden);

export const designPortfolioProjectOrder = [
  "Portfolio",
  "Spaces",
  "Watchlist",
  "Product Finder",
  "Design practice",
] as const;
