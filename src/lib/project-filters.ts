import { categoryLabels, statusLabels, type ProjectSummary } from "@/lib/projects";

/** URL-synced filters on /projects (FR-014): OR within a group, AND between groups. */
export const filterGroups = ["tech", "category", "status"] as const;
export type FilterGroup = (typeof filterGroups)[number];
export type Filters = Record<FilterGroup, string[]>;
/** `text` is what the search box looks through: title, summary and technology names, in lower case. */
export type Facets = Record<FilterGroup, string[]> & { text: string };
export type FilterOption = { value: string; label: string; count: number };

export const emptyFilters = (): Filters => ({ tech: [], category: [], status: [] });

const VALUE = /^[a-z0-9_-]{1,80}$/;

export function parseFilters(search: string): Filters {
  const params = new URLSearchParams(search);
  const filters = emptyFilters();
  for (const group of filterGroups) {
    const values = (params.get(group) ?? "").split(",").filter((v) => VALUE.test(v));
    filters[group] = [...new Set(values)];
  }
  return filters;
}

/** Query string for the selection, keeping unrelated parameters. Commas stay readable. */
export function toSearch(filters: Filters, current = ""): string {
  const params = new URLSearchParams(current);
  for (const group of filterGroups) {
    if (filters[group].length) params.set(group, filters[group].join(","));
    else params.delete(group);
  }
  const query = params.toString().replaceAll("%2C", ",");
  return query ? `?${query}` : "";
}

export const parseQuery = (search: string) => (new URLSearchParams(search).get("q") ?? "").slice(0, 80);

export function withQuery(query: string, current = ""): string {
  const params = new URLSearchParams(current);
  if (query) params.set("q", query.slice(0, 80));
  else params.delete("q");
  const result = params.toString().replaceAll("%2C", ",");
  return result ? `?${result}` : "";
}

export function toggleFilter(filters: Filters, group: FilterGroup, value: string): Filters {
  const values = filters[group];
  return { ...filters, [group]: values.includes(value) ? values.filter((v) => v !== value) : [...values, value] };
}

export const facetsOf = (p: ProjectSummary): Facets => ({
  tech: p.technologies.map((t) => t.slug),
  category: [p.category],
  status: p.status ? [p.status] : [],
  text: [p.title, p.summary, p.otherWorkLine, ...p.technologies.map((t) => t.name)].filter(Boolean).join(" ").toLowerCase(),
});

/** Every word of the search must appear somewhere in the project's text. */
export function matches(facets: Facets, filters: Filters, query = ""): boolean {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.every((word) => facets.text.includes(word))) return false;
  return filterGroups.every((g) => filters[g].length === 0 || filters[g].some((v) => facets[g].includes(v)));
}

export function filterOptions(all: ProjectSummary[]): Record<FilterGroup, FilterOption[]> {
  const count = (entries: [string, string][]) => {
    const found = new Map<string, FilterOption>();
    for (const [value, label] of entries) {
      const option = found.get(value) ?? { value, label, count: 0 };
      option.count++;
      found.set(value, option);
    }
    return [...found.values()].sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
  };
  return {
    tech: count(all.flatMap((p) => p.technologies.map((t): [string, string] => [t.slug, t.name]))),
    category: count(all.map((p) => [p.category, categoryLabels[p.category] ?? p.category])),
    status: count(all.flatMap((p): [string, string][] => (p.status ? [[p.status, statusLabels[p.status]]] : []))),
  };
}
