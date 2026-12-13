import { API_BASE_URL } from "../config/api";

export interface ArtistVideo {
    videoId: string;
    url: string;
    title: string;
    channelTitle: string;
    attributes: Record<string, string[]>;
}

export interface ArtistPlaylistVideosResponse {
    playlistUrl: string;
    filters: unknown[];
    count: number;
    videos: ArtistVideo[];
}

export interface ArtistPlaylistTagsResponse {
    playlistUrl: string;
    tags: Record<string, string[]>;
}

export type ArtistPlaylistVideoFilters = Record<string, string>;

const isRecord = (value: unknown): value is Record<string, unknown> =>
    typeof value === "object" && value !== null && !Array.isArray(value);

const isHttpUrl = (value: unknown): value is string => {
    if (typeof value !== "string") {
        return false;
    }

    try {
        const url = new URL(value);
        return url.protocol === "http:" || url.protocol === "https:";
    } catch {
        return false;
    }
};

const isStringArrayRecord = (value: unknown): value is Record<string, string[]> =>
    isRecord(value) &&
    Object.values(value).every(
        (attributeValues) =>
            Array.isArray(attributeValues) &&
            attributeValues.every((attribute) => typeof attribute === "string"),
    );

const isArtistVideo = (value: unknown): value is ArtistVideo =>
    isRecord(value) &&
    typeof value.videoId === "string" &&
    value.videoId.length > 0 &&
    isHttpUrl(value.url) &&
    typeof value.title === "string" &&
    typeof value.channelTitle === "string" &&
    isStringArrayRecord(value.attributes);

const isArtistPlaylistVideosResponse = (
    value: unknown,
): value is ArtistPlaylistVideosResponse =>
    isRecord(value) &&
    isHttpUrl(value.playlistUrl) &&
    Array.isArray(value.filters) &&
    typeof value.count === "number" &&
    Number.isInteger(value.count) &&
    value.count >= 0 &&
    Array.isArray(value.videos) &&
    value.videos.every(isArtistVideo);

const isArtistPlaylistTagsResponse = (
    value: unknown,
): value is ArtistPlaylistTagsResponse =>
    isRecord(value) &&
    isHttpUrl(value.playlistUrl) &&
    isStringArrayRecord(value.tags);

const getApiErrorMessage = async (
    response: Response,
    fallbackMessage: string,
): Promise<string> => {
    try {
        const body: unknown = await response.json();
        if (isRecord(body) && typeof body.message === "string") {
            return body.message;
        }
    } catch {
        // Use the status-based message when the server does not return JSON.
    }
    return `${fallbackMessage} (${response.status}).`;
};

export const fetchArtistPlaylistVideos = async (
    playlistId: string,
    signal?: AbortSignal,
    selectedFilters: ArtistPlaylistVideoFilters = {},
): Promise<ArtistPlaylistVideosResponse> => {
    const response = await fetch(
        buildArtistPlaylistVideosUrl(playlistId, selectedFilters),
        {
            method: "GET",
            headers: { Accept: "application/json" },
            signal,
        },
    );

    if (!response.ok) {
        throw new Error(
            await getApiErrorMessage(response, "Unable to load playlist videos"),
        );
    }

    const payload: unknown = await response.json();
    if (!isArtistPlaylistVideosResponse(payload)) {
        throw new Error("The playlist videos response was invalid.");
    }

    return payload;
};

export const buildArtistPlaylistVideosUrl = (
    playlistId: string,
    selectedFilters: ArtistPlaylistVideoFilters = {},
): string => {
    const query = new URLSearchParams();
    Object.entries(selectedFilters).forEach(([category, value]) => {
        if (value) {
            const apiCategory = category === "Genres" ? "GENRES" : category;
            query.append("tag", `${apiCategory}:${value}`);
        }
    });

    const queryString = query.toString();
    return `${API_BASE_URL}/playlists/${encodeURIComponent(playlistId)}/videos${
        queryString ? `?${queryString}` : ""
    }`;
};

export const fetchArtistPlaylistTags = async (
    playlistId: string,
    signal?: AbortSignal,
): Promise<ArtistPlaylistTagsResponse> => {
    const response = await fetch(
        `${API_BASE_URL}/playlists/${encodeURIComponent(playlistId)}/tags`,
        {
            method: "GET",
            headers: { Accept: "application/json" },
            signal,
        },
    );

    if (!response.ok) {
        throw new Error(
            await getApiErrorMessage(response, "Unable to load playlist tags"),
        );
    }

    const payload: unknown = await response.json();
    if (!isArtistPlaylistTagsResponse(payload)) {
        throw new Error("The playlist tags response was invalid.");
    }

    return payload;
};
