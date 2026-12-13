/** @vitest-environment jsdom */
import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useArtistVideos } from "./use-artist-videos";

const videoResponse = {
    playlistUrl: "https://www.youtube.com/playlist?list=playlist-1",
    filters: [],
    count: 1,
    videos: [{
        videoId: "video-1",
        url: "https://www.youtube.com/watch?v=video-1",
        title: "Video",
        channelTitle: "Artist",
        attributes: {},
    }],
};

const tagsResponse = {
    playlistUrl: "https://www.youtube.com/playlist?list=playlist-1",
    tags: { Genres: ["Jazz"], "Instruments Used": ["Cajon"] },
};

describe("useArtistVideos tag filters", () => {
    afterEach(() => {
        vi.restoreAllMocks();
    });

    it("refetches videos with repeated tags and refetches unfiltered videos on reset", async () => {
        const requests: string[] = [];
        const fetchMock = vi.spyOn(globalThis, "fetch").mockImplementation(
            async (input: RequestInfo | URL) => {
                const url = String(input);
                requests.push(url);
                return {
                    ok: true,
                    json: async () => url.endsWith("/tags") ? tagsResponse : videoResponse,
                } as Response;
            },
        );
        const { result } = renderHook(() => useArtistVideos("playlist-1"));

        await waitFor(() => {
            expect(requests.some((url) => url.endsWith("/videos"))).toBe(true);
            expect(requests.some((url) => url.endsWith("/tags"))).toBe(true);
        });
        expect(fetchMock).toHaveBeenCalledTimes(2);

        act(() => {
            result.current.setFilterSelection("Genres", "Jazz");
            result.current.setFilterSelection("Instruments Used", "Cajon");
        });
        await waitFor(() => {
            const filteredUrl = requests.find((url) => url.includes("?tag="));
            expect(filteredUrl).toBeDefined();
            expect(new URL(filteredUrl!, "http://localhost").searchParams.getAll("tag")).toEqual([
                "GENRES:Jazz",
                "Instruments Used:Cajon",
            ]);
        });
        expect(requests.filter((url) => url.endsWith("/tags"))).toHaveLength(1);

        act(() => {
            result.current.setFilterSelection("Genres", "");
            result.current.setFilterSelection("Instruments Used", "");
        });
        await waitFor(() => {
            expect(requests.filter((url) => url.endsWith("/videos"))).toHaveLength(3);
        });
        expect(requests.filter((url) => url.endsWith("/tags"))).toHaveLength(1);
        expect(requests.at(-1)).toMatch(/\/videos$/);
    });

    it("resets filters for a new playlist and does not request tags for an empty initial response", async () => {
        const requests: string[] = [];
        vi.spyOn(globalThis, "fetch").mockImplementation(async (input: RequestInfo | URL) => {
            const url = String(input);
            requests.push(url);
            const response = url.includes("/videos")
                ? { ...videoResponse, count: 0, videos: [] }
                : tagsResponse;
            return { ok: true, json: async () => response } as Response;
        });
        const { result, rerender } = renderHook(
            ({ playlistId }) => useArtistVideos(playlistId),
            { initialProps: { playlistId: "playlist-1" } },
        );

        await waitFor(() => expect(result.current.isLoading).toBe(false));
        expect(result.current.showFallbackVideos).toBe(true);
        expect(requests.some((url) => url.endsWith("/tags"))).toBe(false);

        act(() => result.current.setFilterSelection("Genres", "Jazz"));
        expect(result.current.selectedFilters).toEqual({ Genres: "Jazz" });
        rerender({ playlistId: "playlist-2" });
        expect(result.current.selectedFilters).toEqual({});
        await waitFor(() => {
            expect(requests.some((url) => url.includes("/playlists/playlist-2/videos"))).toBe(true);
        });
        expect(requests.some((url) => url.includes("/playlists/playlist-2/videos?"))).toBe(false);
    });
});
