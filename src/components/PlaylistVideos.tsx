
import { useMemo } from "react";
import { PlaylistVideoFilters } from "./PlaylistVideoFilters";
import {
    ArtistPlaylistTagsResponse,
    ArtistPlaylistVideoFilters,
    ArtistPlaylistVideosResponse,
} from "../services/artist-videos.service";

interface PlaylistVideosProps {
    artistName: string;
    data: ArtistPlaylistVideosResponse | null;
    isLoading: boolean;
    error: Error | null;
    fallbackVideoIds: string[];
    playlistId: string | null;
    tagData: ArtistPlaylistTagsResponse | null;
    tagsLoading: boolean;
    tagsError: Error | null;
    showFallbackVideos: boolean;
    selectedFilters: ArtistPlaylistVideoFilters;
    onFilterChange: (category: string, value: string) => void;
}

export const PlaylistVideos = ({
    artistName,
    data,
    isLoading,
    error,
    fallbackVideoIds,
    playlistId,
    tagData,
    tagsLoading,
    tagsError,
    showFallbackVideos,
    selectedFilters,
    onFilterChange,
}: PlaylistVideosProps) => {
    const apiVideos = data?.videos ?? null;
    const selectedFilterCount = Object.values(selectedFilters).filter(Boolean).length;
    const baseVideos = useMemo(
        () => {
            if (apiVideos && (apiVideos.length > 0 || selectedFilterCount > 0)) {
                return apiVideos.map((video) => ({
                    id: video.videoId,
                    embedId: getYouTubeVideoId(video.url, video.videoId),
                }));
            }

            if (!showFallbackVideos || selectedFilterCount > 0) {
                return [];
            }

            return fallbackVideoIds.slice(0, 5).map((id) => ({
                id,
                embedId: id,
            }));
        },
        [apiVideos, fallbackVideoIds, selectedFilterCount, showFallbackVideos],
    );
    const filterCategories = useMemo(
        () => tagData ? Object.entries(tagData.tags) : [],
        [tagData],
    );
    const videos = baseVideos.slice(0, 5);
    const playlistUrl =
        data?.playlistUrl ?? tagData?.playlistUrl ?? getPlaylistUrl(playlistId);
    const unavailableMessage = error
        ? "We couldn’t load this artist’s videos, and no fallback videos are available."
        : "No videos are available for this artist yet.";

    return (
        <section aria-label="Artist videos">
            <div className="max-w-6xl mx-auto px-2 md:px-0 mt-12 text-center">
                <div className="mb-4" id="view-playlist-button">
                    <h2 className="text-2xl font-bold">Performance Videos</h2>
                </div>
            </div>
            {filterCategories.length > 0 && (
                <PlaylistVideoFilters
                    filterCategories={filterCategories}
                    selectedFilters={selectedFilters}
                    onFilterChange={onFilterChange}
                />
            )}
            {tagsLoading && (
                <p role="status" className="mb-4 text-sm text-muted-foreground">
                    Loading video tag filters…
                </p>
            )}
            {tagsError && (
                <p role="alert" className="mb-4 text-sm text-muted-foreground">
                    Tag filters are unavailable right now. Videos are still available.
                </p>
            )}
            {error && data && (
                <p role="alert" className="mb-4 text-sm text-red-600">
                    We couldn’t load the requested videos. Showing the last successfully loaded videos.
                </p>
            )}
            <div className="grid grid-cols-1 md:grid-cols-7 gap-4 items-stretch">
                {videos.map(({ id, embedId }, index) => (
                    <div
                        key={`${id}-${index}`}
                        className="col-span-1 md:col-span-2 w-full aspect-video rounded-lg overflow-hidden shadow"
                    >
                        <iframe
                            title={`${artistName} - Video ${index + 1}`}
                            className="w-full h-full"
                            src={`https://www.youtube.com/embed/${encodeURIComponent(embedId)}`}
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                        />
                    </div>
                ))}
                {videos.length === 0 && (
                    <p
                        role={isLoading ? "status" : error ? "alert" : "status"}
                        className={`col-span-1 ${playlistUrl ? "md:col-span-6" : "md:col-span-7"} text-sm ${
                            error && !isLoading ? "text-red-600" : "text-muted-foreground"
                        }`}
                    >
                        {isLoading
                            ? "Loading playlist videos…"
                            : selectedFilterCount > 0
                                ? "No videos match the selected tag filters. Choose an “All …” option to reset."
                                : unavailableMessage}
                    </p>
                )}
                {playlistUrl && (
                    <a
                        href={playlistUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="col-span-1 flex flex-col items-center justify-center gap-2 group self-center"
                    >
                        <div className="w-14 h-14 md:w-10 md:h-10 rounded-full bg-red-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                            <svg className="w-6 h-6 md:w-4 md:h-4 text-white ml-0.5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                <path d="M8 5v14l11-7z" />
                            </svg>
                        </div>
                        <span className="text-sm md:text-xs font-semibold text-foreground text-center leading-tight px-1">View Full Playlist</span>
                        <span className="text-[12px] md:text-[10px] text-muted-foreground">YouTube</span>
                    </a>
                )}
                {videos.length > 0 && isLoading && (
                    <p role="status" className="col-span-full text-sm text-muted-foreground">
                        Loading playlist videos…
                    </p>
                )}
            </div>
        </section>
    );
};

const getPlaylistUrl = (value: string | null): string | null => {
    if (!value?.trim()) {
        return null;
    }

    try {
        const parsedUrl = new URL(value);
        const playlistId = parsedUrl.searchParams.get("list");
        if (playlistId) {
            return `https://www.youtube.com/playlist?list=${encodeURIComponent(playlistId)}`;
        }
    } catch {
        // A plain playlist ID is handled below.
    }

    return `https://www.youtube.com/playlist?list=${encodeURIComponent(value.trim())}`;
};

const getYouTubeVideoId = (videoUrl: string, fallbackId: string): string => {
    try {
        const url = new URL(videoUrl);
        const hostname = url.hostname.toLowerCase();
        const isYouTubeHost =
            hostname === "youtube.com" ||
            hostname.endsWith(".youtube.com") ||
            hostname === "youtube-nocookie.com" ||
            hostname.endsWith(".youtube-nocookie.com");

        if (hostname === "youtu.be") {
            return url.pathname.split("/").filter(Boolean)[0] || fallbackId;
        }

        if (isYouTubeHost) {
            const pathSegments = url.pathname.split("/").filter(Boolean);
            if (url.pathname === "/watch") {
                return url.searchParams.get("v") || fallbackId;
            }
            if (["embed", "shorts", "live"].includes(pathSegments[0] ?? "")) {
                return pathSegments[1] || fallbackId;
            }
        }
    } catch {
        return fallbackId;
    }

    return fallbackId;
}
