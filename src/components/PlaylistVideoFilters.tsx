import { ChevronDown } from "lucide-react";
import { useId, useState } from "react";

interface PlaylistVideoFiltersProps {
    filterCategories: [string, string[]][];
    selectedFilters: Record<string, string>;
    onFilterChange: (category: string, value: string) => void;
}

export const PlaylistVideoFilters = ({
    filterCategories,
    selectedFilters,
    onFilterChange,
}: PlaylistVideoFiltersProps) => {
    const [isExpanded, setIsExpanded] = useState(false);
    const filterPanelId = useId();

    return (
        <div className="mb-4">
            <div className="mb-4 flex flex-col items-center justify-center gap-2 sm:flex-row sm:items-center sm:justify-center sm:gap-4">
            <button
                type="button"
                aria-expanded={isExpanded}
                aria-controls={filterPanelId}
                onClick={() => setIsExpanded((expanded) => !expanded)}
                className="
                    center-align
                    inline-flex items-center gap-2 rounded-xl
                    border border-border/70 bg-card px-4 py-2.5
                    text-sm font-medium text-foreground shadow-sm
                    transition-colors hover:border-primary/50 hover:bg-accent/30
                    focus-visible:outline-none focus-visible:ring-2
                    focus-visible:ring-primary/30 focus-visible:border-primary
                "
            >
                Filter videos
                <ChevronDown
                    size={16}
                    aria-hidden="true"
                    className={`transition-transform duration-200 ${
                        isExpanded ? "rotate-180" : ""
                    }`}
                />
            </button>
            </div>
            <section
                id={filterPanelId}
                aria-hidden={!isExpanded}
                className={`${isExpanded ? "flex" : "hidden"} mt-3 flex-col gap-3 rounded-lg bg-background/40 p-3 sm:flex-row sm:flex-wrap sm:items-end md:gap-4`}
                aria-label="Video tag filters"
            >
                {filterCategories.map(([category, values], index) => {
                    const filterId = `${filterPanelId}-filter-${index}`;
                    return (
                        <div key={category} className="w-full sm:w-auto">
                            <label htmlFor={filterId} className="sr-only">
                                {category}
                            </label>
                            <div className="relative w-full sm:min-w-44 sm:w-auto">
                                <select
                                    id={filterId}
                                    value={selectedFilters[category] ?? ""}
                                    onChange={(event) =>
                                        onFilterChange(category, event.currentTarget.value)
                                    }
                                    className="
                                        h-11 w-full appearance-none
                                        rounded-xl border border-border/70
                                        bg-card px-4 pr-10
                                        text-sm font-medium text-foreground
                                        shadow-sm transition-all duration-200
                                        hover:border-primary/50 hover:bg-accent/30
                                        focus-visible:outline-none
                                        focus-visible:ring-2
                                        focus-visible:ring-primary/30
                                        focus-visible:border-primary
                                        cursor-pointer
                                    "
                                >
                                    <option value="">All {category}</option>
                                    {values.map((value) => (
                                        <option key={value} value={value}>
                                            {value}
                                        </option>
                                    ))}
                                </select>
                                <ChevronDown
                                    size={16}
                                    aria-hidden="true"
                                    className="
                                        pointer-events-none absolute right-3 top-1/2
                                        -translate-y-1/2 text-muted-foreground
                                    "
                                />
                            </div>
                        </div>
                    );
                })}
            </section>
        </div>
    );
};
