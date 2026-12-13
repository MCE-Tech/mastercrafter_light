import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
    ArtistPlaylistTagsResponse,
    ArtistPlaylistVideoFilters,
    ArtistPlaylistVideosResponse,
    fetchArtistPlaylistTags,
    fetchArtistPlaylistVideos,
} from "../services/artist-videos.service";

interface UseArtistVideosResult {
    data: ArtistPlaylistVideosResponse | null;
    isLoading: boolean;
    error: Error | null;
    tags: ArtistPlaylistTagsResponse | null;
    tagsLoading: boolean;
    tagsError: Error | null;
    showFallbackVideos: boolean;
    selectedFilters: ArtistPlaylistVideoFilters;
    setFilterSelection: (category: string, value: string) => void;
}

interface PlaylistFilterState {
    playlistId: string | null;
    values: ArtistPlaylistVideoFilters;
}

const EMPTY_FILTERS: ArtistPlaylistVideoFilters = {};

export const useArtistVideos = (
    playlistId: string | null,
): UseArtistVideosResult => {
    const [filterState, setFilterState] = useState<PlaylistFilterState>({
        playlistId,
        values: EMPTY_FILTERS,
    });
    const selectedFilters = useMemo(
        () =>
            filterState.playlistId === playlistId
                ? filterState.values
                : EMPTY_FILTERS,
        [filterState, playlistId],
    );
    const [responsePlaylistId, setResponsePlaylistId] = useState(playlistId);
    const [data, setData] = useState<ArtistPlaylistVideosResponse | null>(null);
    const [isLoading, setIsLoading] = useState(Boolean(playlistId));
    const [error, setError] = useState<Error | null>(null);
    const [tags, setTags] = useState<ArtistPlaylistTagsResponse | null>(null);
    const [tagsLoading, setTagsLoading] = useState(false);
    const [tagsError, setTagsError] = useState<Error | null>(null);
    const [showFallbackVideos, setShowFallbackVideos] = useState(true);
    const videoController = useRef<AbortController | null>(null);
    const tagsController = useRef<AbortController | null>(null);
    const initialResponsePlaylistId = useRef<string | null>(null);
    const requestedPlaylistId = useRef<string | null>(null);

    const setFilterSelection = useCallback(
        (category: string, value: string) => {
            setFilterState((current) => ({
                playlistId,
                values: {
                    ...(current.playlistId === playlistId ? current.values : {}),
                    [category]: value,
                },
            }));
        },
        [playlistId],
    );

    useEffect(() => {
        if (!playlistId) {
            videoController.current?.abort();
            tagsController.current?.abort();
            requestedPlaylistId.current = null;
            initialResponsePlaylistId.current = null;
            setResponsePlaylistId(null);
            setData(null);
            setError(null);
            setIsLoading(false);
            setTags(null);
            setTagsError(null);
            setTagsLoading(false);
            setShowFallbackVideos(true);
            return;
        }

        const isNewPlaylist = requestedPlaylistId.current !== playlistId;
        if (isNewPlaylist) {
            requestedPlaylistId.current = playlistId;
            initialResponsePlaylistId.current = null;
            tagsController.current?.abort();
            tagsController.current = null;
            setResponsePlaylistId(playlistId);
            setData(null);
            setError(null);
            setTags(null);
            setTagsError(null);
            setTagsLoading(false);
            setShowFallbackVideos(true);
        }

        const controller = new AbortController();
        videoController.current?.abort();
        videoController.current = controller;
        setIsLoading(true);
        setError(null);

        fetchArtistPlaylistVideos(playlistId, controller.signal, selectedFilters)
            .then((response) => {
                if (controller.signal.aborted) {
                    return;
                }

                setData(response);
                if (initialResponsePlaylistId.current === playlistId) {
                    return;
                }

                initialResponsePlaylistId.current = playlistId;
                setShowFallbackVideos(response.videos.length === 0);
                if (response.videos.length === 0) {
                    return;
                }

                const tagsRequest = new AbortController();
                tagsController.current?.abort();
                tagsController.current = tagsRequest;
                setTagsLoading(true);
                fetchArtistPlaylistTags(playlistId, tagsRequest.signal)
                    .then((tagResponse) => {
                        if (!tagsRequest.signal.aborted) {
                            setTags(tagResponse);
                        }
                    })
                    .catch((requestError: unknown) => {
                        if (!tagsRequest.signal.aborted) {
                            setTagsError(
                                requestError instanceof Error
                                    ? requestError
                                    : new Error("Unable to load playlist tags."),
                            );
                        }
                    })
                    .finally(() => {
                        if (!tagsRequest.signal.aborted) {
                            setTagsLoading(false);
                        }
                    });
            })
            .catch((requestError: unknown) => {
                if (!controller.signal.aborted) {
                    if (initialResponsePlaylistId.current !== playlistId) {
                        setShowFallbackVideos(true);
                    }
                    setError(
                        requestError instanceof Error
                            ? requestError
                            : new Error("Unable to load playlist videos."),
                    );
                }
            })
            .finally(() => {
                if (!controller.signal.aborted) {
                    setIsLoading(false);
                }
            });

        return () => controller.abort();
    }, [playlistId, selectedFilters]);

    useEffect(
        () => () => {
            videoController.current?.abort();
            tagsController.current?.abort();
        },
        [],
    );

    const isCurrentPlaylist = responsePlaylistId === playlistId;
    return {
        data: isCurrentPlaylist ? data : null,
        isLoading: isCurrentPlaylist ? isLoading : Boolean(playlistId),
        error: isCurrentPlaylist ? error : null,
        tags: isCurrentPlaylist ? tags : null,
        tagsLoading: isCurrentPlaylist ? tagsLoading : false,
        tagsError: isCurrentPlaylist ? tagsError : null,
        showFallbackVideos: isCurrentPlaylist ? showFallbackVideos : true,
        selectedFilters,
        setFilterSelection,
    };
};
