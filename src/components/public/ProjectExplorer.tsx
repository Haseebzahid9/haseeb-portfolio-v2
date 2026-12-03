"use client";

import { Check } from "lucide-react";
import { useState, useSyncExternalStore, type ReactNode } from "react";
import { Button } from "@/components/public/Button";
import { cn } from "@/lib/cn";
import {
  emptyFilters,
  filterGroups,
  matches,
  parseFilters,
  toggleFilter,
  toSearch,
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

function apply(filters: Filters) {
  const search = toSearch(filters, window.location.search);
  window.history.replaceState(null, "", `${window.location.pathname}${search}`);
  window.dispatchEvent(new Event(CHANGE));
}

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
  const shown = items.filter((item) => matches(item.facets, filters));

  return (
    <>
      <div className="flex flex-col gap-s4">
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
                      onClick={() => apply(toggleFilter(filters, group, option.value))}
                      className="inline-flex min-h-target shrink-0 items-center gap-s2 rounded-control border border-control px-s3 text-label whitespace-nowrap text-ink hover:border-ink aria-pressed:border-accent aria-pressed:bg-accent-wash pointer-fine:min-h-chip"
                    >
                      {selected ? <Check aria-hidden="true" size={14} strokeWidth={1.5} /> : null}
                      {option.label} <span className="tabular text-ink-3">{option.count}</span>
                    </button>
                  );
                })}
              </div>
            </fieldset>
          ) : null,
        )}
        <Button
          variant="quiet"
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
        <ul className="mt-s4">
          {shown.map((item) => (
            <li key={item.slug} className="border-t border-rule py-s6">
              {item.entry}
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-s4 flex flex-col items-center gap-s4 border-t border-rule py-s8 text-center">
          <p className="text-lead">No projects match these filters</p>
          <Button variant="secondary" onClick={() => apply(emptyFilters())}>
            Clear filters
          </Button>
        </div>
      )}
    </>
  );
}
