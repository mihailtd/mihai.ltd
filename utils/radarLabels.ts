// Readable names for the subcategory keys used in content/radar/*.md.
const labels: Record<string, string> = {
  ai_assistants: "AI assistants",
  ai_workflows: "AI workflows",
  api_and_data: "API & data",
  async_processing: "Async jobs",
  back_end: "Back end",
  backend: "Backend services",
  front_end: "Front end",
  js_tooling: "JavaScript tooling",
  monorepo_tooling: "Monorepos",
  project_management: "Planning",
};

export const radarSubCategoryLabel = (key: string): string => {
  const known = labels[key];
  if (known) return known;
  const words = key.replaceAll("_", " ");
  return words.charAt(0).toUpperCase() + words.slice(1);
};

// The part of a radar entry the overview needs.
export type RadarOverviewItem = {
  slug: string;
  name: string;
  stage: string;
  decision?: string;
  placements: { category: string; subCategory: string }[];
};
