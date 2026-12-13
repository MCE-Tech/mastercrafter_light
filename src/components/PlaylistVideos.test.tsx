/** @vitest-environment jsdom */
import { render, screen, within } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { PlaylistVideos } from "./PlaylistVideos";
import { ArtistPlaylistVideosResponse } from "../services/artist-videos.service";

const playlistVideos: ArtistPlaylistVideosResponse = {
    playlistUrl: "https://www.youtube.com/playlist?list=playlist-1",
    filters: [],
    count: 2,
    videos: [
        {
            videoId: "video-jazz",
            url: "https://www.youtube.com/watch?v=video-jazz",
            title: "Jazz performance",
            channelTitle: "Artist",
            attributes: { Genres: ["Jazz"], "Instruments Used": ["Cajon"] },
        },
        {
            videoId: "video-rock",
            url: "https://www.youtube.com/watch?v=video-rock",
            title: "Rock performance",
            channelTitle: "Artist",
            attributes: { Genres: ["Rock"], "Instruments Used": ["Guitar"] },
        },
    ],
};

const onFilterChange = vi.fn();
const defaultProps = {
    artistName: "Test Artist",
    data: playlistVideos,
    isLoading: false,
    error: null,
    fallbackVideoIds: [],
    playlistId: "playlist-1",
    tagData: {
        playlistUrl: "https://www.youtube.com/playlist?list=playlist-1",
        tags: { Genres: ["Jazz", "Rock"], "Instruments Used": ["Cajon", "Guitar"] },
    },
    tagsLoading: false,
    tagsError: null,
    showFallbackVideos: false,
    selectedFilters: {},
    onFilterChange,
};

describe("PlaylistVideos tag filters", () => {
    it("reports selected and cleared filters without locally filtering videos", async () => {
        const user = userEvent.setup();
        render(<PlaylistVideos {...defaultProps} />);

        const filterToggle = screen.getByRole("button", { name: "Filter videos" });
        expect(filterToggle).toHaveAttribute("aria-expanded", "false");
        await user.click(filterToggle);
        expect(filterToggle).toHaveAttribute("aria-expanded", "true");

        const genreFilter = screen.getByRole("combobox", { name: "Genres" });
        const instrumentFilter = screen.getByRole("combobox", { name: "Instruments Used" });
        expect(within(genreFilter).getByRole("option", { name: "All Genres" })).toBeInTheDocument();
        expect(within(genreFilter).getByRole("option", { name: "Rock" })).toBeInTheDocument();
        expect(screen.getAllByTitle(/Test Artist - Video/)).toHaveLength(2);

        await user.selectOptions(genreFilter, "Rock");
        expect(onFilterChange).toHaveBeenLastCalledWith("Genres", "Rock");
        expect(screen.getAllByTitle(/Test Artist - Video/)).toHaveLength(2);

        await user.selectOptions(instrumentFilter, "Cajon");
        expect(onFilterChange).toHaveBeenLastCalledWith("Instruments Used", "Cajon");
        await user.selectOptions(genreFilter, "");
        expect(onFilterChange).toHaveBeenLastCalledWith("Genres", "");
        expect(screen.getAllByTitle(/Test Artist - Video/)).toHaveLength(2);
    });

    it("shows API-provided empty filter results and stale videos with a request error", () => {
        const emptyResponse = {
            ...playlistVideos,
            count: 0,
            videos: [],
        };
        const { rerender } = render(
            <PlaylistVideos
                {...defaultProps}
                data={emptyResponse}
                selectedFilters={{ Genres: "Classical" }}
            />,
        );
        expect(screen.getByText(/no videos match the selected tag filters/i)).toBeInTheDocument();
        expect(screen.queryByTitle(/Test Artist - Video/)).not.toBeInTheDocument();

        rerender(
            <PlaylistVideos
                {...defaultProps}
                isLoading={false}
                error={new Error("Request failed")}
                selectedFilters={{ Genres: "Classical" }}
            />,
        );
        expect(screen.getAllByTitle(/Test Artist - Video/)).toHaveLength(2);
        expect(screen.getByRole("alert")).toHaveTextContent(
            /showing the last successfully loaded videos/i,
        );
    });

    it("keeps fallback videos visible without nonfunctional filters when tags are absent", () => {
        render(
            <PlaylistVideos
                {...defaultProps}
                data={null}
                error={new Error("Playlist videos failed to load")}
                fallbackVideoIds={["fallback-video"]}
                tagData={null}
                tagsError={null}
                showFallbackVideos
            />,
        );

        expect(screen.queryByRole("button", { name: "Filter videos" })).not.toBeInTheDocument();
        expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
        expect(screen.getByTitle("Test Artist - Video 1")).toHaveAttribute(
            "src",
            "https://www.youtube.com/embed/fallback-video",
        );
    });
});
