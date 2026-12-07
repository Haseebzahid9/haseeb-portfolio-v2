"use client";

import { useState, useSyncExternalStore, type ReactNode } from "react";
import { Button } from "@/components/public/Button";
import { cn } from "@/lib/cn";
import { track } from "@/lib/analytics/client";
import {
  emptyFilters,
  filterGroups,
  matches,
  parseFilters,
  parseQuery,
  toggleFilter,
  toSearch,
  withQuery,
  type Facets,
  type FilterGroup,
  type FilterOption,
  type Filters,
} from "@/lib/project-filters";

const CHANGE = "project-filters-change";
const titles: Record<FilterGroup, string> = { tech: "Technology", category: "Category", status: "Status" };

function subscribe(notify: () => void) {
  window.addEventListener("popstate", notify);
  window.addEventListener(CHANGE, notify);
  return () => {
    window.removeEventListener("popstate", notify);
    window.removeEventListener(CHANGE, notify);
  };
}

/** Desktop widths of the compact plates: 7 and 5, then 5 and 7 (Addendum 02 section 5.4). */
const spans = ["lg:col-span-7", "lg:col-span-5", "lg:col-span-5", "lg:col-span-7"];

function replace(search: string) {
  window.history.replaceState(null, "", `${window.location.pathname}${search}`);
  window.dispatchEvent(new Event(CHANGE));
}

const apply = (filters: Filters) => replace(toSearch(filters, window.location.search));

/** Only which control was used is recorded, never the search text. */
let searchTracked = false;
const trackSearch = () => {
  if (searchTracked) return;
  searchTracked = true;
  track({ name: "filter_use", target: "search" });
};

/**
 * Filters for the project index (FR-014, UI_UX 9.1). The server renders every project, so the list is readable
 * without JavaScript; the selection lives in the URL and survives reload and sharing.
 */
export function ProjectExplorer({
  options,
  items,
}: {
  options: Record<FilterGroup, FilterOption[]>;
  items: { slug: string; facets: Facets; entry: ReactNode }[];
}) {
  const search = useSyncExternalStore(
    subscribe,
    () => window.location.search,
    () => "",
  );
  const [showAll, setShowAll] = useState(false);
  const filters = parseFilters(search);
  const query = parseQuery(search);
  const shown = items.filter((item) => matches(item.facets, filters, query));

  return (
    <>
      <div className="flex flex-col gap-s4">
        <label className="flex max-w-form flex-col gap-s1 text-label text-ink-3">
          Search projects
          <input
            type="search"
            value={query}
            maxLength={80}
            onChange={(event) => {
              trackSearch();
              replace(withQuery(event.target.value, window.location.search));
            }}
            className="min-h-field rounded-control border border-control bg-surface px-s3 text-body text-ink"
          />
        </label>
        {filterGroups.map((group) =>
          options[group].length ? (
            <fieldset key={group} className="min-w-0">
              <legend className="text-label text-ink-3">{titles[group]}</legend>
              {/* Padding keeps the focus outline inside the scrolling row. */}
              <div className={cn("-mx-s1 flex gap-s2 p-s1 md:flex-wrap", showAll ? "flex-wrap" : "overflow-x-auto")}>
                {options[group].map((option) => {
                  const selected = filters[group].includes(option.value);
                  return (
                    <button
                      key={option.value}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => {
                        track({ name: "filter_use", target: group });
                        apply(toggleFilter(filters, group, option.value));
                      }}
                      className="inline-flex min-h-target shrink-0 items-center gap-s2 rounded-control border border-control px-s3 text-label whitespace-nowrap text-ink hover:border-ink aria-pressed:border-accent aria-pressed:bg-accent-wash aria-pressed:font-medium pointer-fine:min-h-chip"
                    >
                      {option.label} <span className="tabular text-ink-3">{option.count}</span>
                    </button>
                  );
                })}
              </div>
            </fieldset>
          ) : null,
        )}
        <Button
          variant="text"
          className="self-start md:hidden"
          aria-expanded={showAll}
          onClick={() => setShowAll(!showAll)}
        >
          {showAll ? "Collapse filters" : "Show all filters"}
        </Button>
      </div>

      <p aria-live="polite" className="tabular mt-s6 text-small text-ink-2">
        {shown.length === 1 ? "1 project" : `${shown.length} projects`}
      </p>

      {shown.length ? (
        <ul className="mt-s4 grid gap-x-s5 gap-y-s7 lg:grid-cols-12">
          {shown.map((item, index) => (
            <li key={item.slug} className={cn("flex min-w-0 border-t border-ink pt-s5", spans[index % spans.length])}>
              {item.entry}
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-s4 flex flex-col items-center gap-s4 border-t border-rule py-s8 text-center">
          <p className="text-lead">No projects match these filters</p>
          <Button variant="outline" onClick={() => replace(withQuery("", toSearch(emptyFilters(), window.location.search)))}>
            Clear filters
          </Button>
        </div>
      )}
    </>
  );
}
