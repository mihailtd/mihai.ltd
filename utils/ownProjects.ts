// Mihai's own products. They live on /projects and in article callouts, never on
// the radar, which is only for technologies.
export type OwnProject = {
  id: string;
  name: string;
  kind: string;
  description: string;
  /** How it relates to the other projects, shown on /projects. */
  connection: string;
  /** One line for the callout under an article. */
  pitch: string;
  cta: string;
  url: string;
  logo: string;
  articles: { title: string; to: string }[];
};

export const ownProjects = {
  "innovi-pro": {
    id: "innovi-pro",
    name: "Innovi Pro",
    kind: "Consultancy",
    description:
      "Architecture audits, production AI agents and custom software for teams that want a second opinion before an expensive decision.",
    connection:
      "This is my own company, and the place to go if you want to hire me.",
    pitch:
      "Working on something similar? At Innovi Pro I audit existing systems and build production AI and custom software.",
    cta: "See what we do",
    url: "https://innovi.pro",
    logo: "/innovi_pro_logo.png",
    articles: [],
  },
  graphpg: {
    id: "graphpg",
    name: "GraphPG",
    kind: "Open source",
    description:
      "An engine written in Rust that turns a PostgreSQL schema into type-safe GraphQL and REST APIs.",
    connection: "It's the API layer under both Innovi Care and RetroAgile.",
    pitch:
      "GraphPG is my open-source engine that turns a PostgreSQL schema into type-safe GraphQL and REST APIs.",
    cta: "Read the docs",
    url: "https://graphpg.com",
    logo: "/images/tech/graphpg.svg",
    articles: [
      {
        title: "Building graphpg",
        to: "/blog/building-graphpg-graphql-and-rest-from-postgres",
      },
      {
        title: "Give AI agents safe access to PostgreSQL",
        to: "/blog/postgresql-mcp-server-ai-agents",
      },
    ],
  },
  "innovi-care": {
    id: "innovi-care",
    name: "Innovi Care",
    kind: "Healthcare platform",
    description:
      "Practice software and a patient portal for therapists and clinics, with online booking and client records.",
    connection:
      "It keeps patient data separated with PostgreSQL Row-Level Security, the same approach I write about on the blog.",
    pitch:
      "Innovi Care is the practice software and patient portal I build for therapists and clinics.",
    cta: "Visit Innovi Care",
    url: "https://innovi.care",
    logo: "/innovi_pro_logo.png",
    articles: [
      {
        title: "Ten years building healthcare software",
        to: "/blog/ten-years-building-healthcare-software-hl7-fhir-ai",
      },
    ],
  },
  retroagile: {
    id: "retroagile",
    name: "RetroAgile",
    kind: "Developer platform",
    description:
      "Continuous retrospectives and planning for teams that work with AI coding agents, based on Git activity instead of story points.",
    connection: "It uses GraphPG for its API, like Innovi Care.",
    pitch:
      "RetroAgile shows teams where their AI coding agents get stuck, and whether a task is clear enough to hand over.",
    cta: "Explore RetroAgile",
    url: "https://retroagile.com",
    logo: "/images/tech/retroagile.svg",
    articles: [
      {
        title: "End-to-end type safety for AI coding agents",
        to: "/blog/end-to-end-type-safety-ai-coding-agents",
      },
    ],
  },
} satisfies Record<string, OwnProject>;

// First match wins, so the more specific topics come first.
const topics: [keyof typeof ownProjects, string[]][] = [
  ["innovi-care", ["healthcare software", "hl7", "fhir"]],
  ["graphpg", ["graphpg", "postgres", "postgresql", "graphql"]],
  ["retroagile", ["ai-agents", "agentic-ai", "claude-code", "ai-coding"]],
];

/** The one project that fits an article's tags, or the consultancy. */
export function projectForTags(tags: string[] = []): OwnProject {
  const lower = tags.map((tag) => tag.toLowerCase());
  const match = topics.find(([, words]) =>
    words.some((word) => lower.includes(word)),
  );
  return ownProjects[match?.[0] ?? "innovi-pro"];
}
