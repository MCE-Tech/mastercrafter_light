import { describe, expect, it } from "vitest";
import { buildArtistPlaylistVideosUrl } from "./artist-videos.service";

describe("buildArtistPlaylistVideosUrl", () => {
    it("serializes selected categories as repeated tag query parameters", () => {
        const url = new URL(
            buildArtistPlaylistVideosUrl("playlist-1", {
                Genres: "Jazz",
                "Instruments Used": "Cajon",
            }),
            "http://localhost",
        );

        expect(url.pathname).toContain("/playlists/playlist-1/videos");
        expect(url.searchParams.getAll("tag")).toEqual([
            "GENRES:Jazz",
            "Instruments Used:Cajon",
        ]);
    });

    it("omits the query string when all selections are cleared", () => {
        const url = buildArtistPlaylistVideosUrl("playlist-1", {
            Genres: "",
            "Instruments Used": "",
        });

        expect(url).not.toContain("?");
    });
});
