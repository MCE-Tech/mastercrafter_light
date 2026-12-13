/** @vitest-environment jsdom */
import { render, screen, within } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { PlaylistVideoFilters } from "./PlaylistVideoFilters";

interface FilterHarnessProps {
    onFilterChange: (category: string, value: string) => void;
}

const FilterHarness = ({ onFilterChange }: FilterHarnessProps) => {
    const [selectedFilters, setSelectedFilters] = useState<Record<string, string>>({
        Genres: "Jazz",
    });
    const handleFilterChange = (category: string, value: string) => {
        onFilterChange(category, value);
        setSelectedFilters((current) => ({ ...current, [category]: value }));
    };

    return (
        <PlaylistVideoFilters
            filterCategories={[
                ["Genres", ["Jazz", "Rock"]],
                ["Instruments Used", ["Cajon", "Guitar"]],
            ]}
            selectedFilters={selectedFilters}
            onFilterChange={handleFilterChange}
        />
    );
};

describe("PlaylistVideoFilters", () => {
    it("starts collapsed and preserves selected values when closed and reopened", async () => {
        const user = userEvent.setup();
        const onFilterChange = vi.fn();
        render(<FilterHarness onFilterChange={onFilterChange} />);

        const toggle = screen.getByRole("button", { name: "Filter videos" });
        const panelId = toggle.getAttribute("aria-controls");
        expect(panelId).toBeTruthy();
        expect(toggle).toHaveAttribute("aria-expanded", "false");
        const panel = document.getElementById(panelId!);
        expect(panel).toHaveClass("hidden");
        expect(panel).not.toHaveClass("flex");
        expect(panel).toHaveAttribute("aria-hidden", "true");

        await user.click(toggle);
        expect(onFilterChange).not.toHaveBeenCalled();
        expect(toggle).toHaveAttribute("aria-expanded", "true");
        expect(panel).toHaveClass("flex");
        expect(panel).not.toHaveClass("hidden");
        expect(panel).toHaveAttribute("aria-hidden", "false");
        expect(panel).toHaveAttribute("aria-label", "Video tag filters");
        const genreFilter = within(panel!).getByRole("combobox", { name: "Genres" });
        expect(genreFilter).toHaveValue("Jazz");

        await user.selectOptions(genreFilter, "Rock");
        expect(onFilterChange).toHaveBeenCalledWith("Genres", "Rock");
        await user.click(toggle);
        expect(toggle).toHaveAttribute("aria-expanded", "false");
        expect(panel).toHaveClass("hidden");
        expect(panel).not.toHaveClass("flex");
        expect(panel).toHaveAttribute("aria-hidden", "true");
        await user.click(toggle);

        expect(within(panel!).getByRole("combobox", {
            name: "Genres",
        })).toHaveValue("Rock");
        expect(onFilterChange).toHaveBeenCalledTimes(1);
    });
});
