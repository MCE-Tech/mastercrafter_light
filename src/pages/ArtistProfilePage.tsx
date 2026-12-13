import React, { useEffect, useRef } from "react";
import { AnimatedBackground } from "../components/animated-background";
import { PlaylistVideos } from "../components/PlaylistVideos";
import StickyArtistHeader from "../components/StickyArtistHeader";
import ArtistIntro from "../components/ArtistIntro";
import ArtistFlipCard from "../components/ArtistFlipCard";
import { useArtist } from "../hooks/useArtist";
import { useArtistVideos } from "../hooks/use-artist-videos";
import { useShowStickyHeader } from "../hooks/useShowStickyHeader";

function ArtistNotFound() {
    return (
        <section className="py-20 text-center">
            <h1 className="text-3xl font-bold mb-4">Artist Not Found</h1>
            <p className="text-muted-foreground">
                Sorry, we couldn't find the artist you're looking for.
            </p>
        </section>
    );
}

export default function ArtistProfilePage() {
    const { artist } = useArtist();
    const playlistId = artist?.youtubePlaylist ?? null;
    const {
        data: playlistVideos,
        isLoading,
        error,
        tags,
        tagsLoading,
        tagsError,
        showFallbackVideos,
        selectedFilters,
        setFilterSelection,
    } = useArtistVideos(playlistId);
    if (typeof window !== "undefined") {
        // eslint-disable-next-line no-console
        console.debug("[ArtistProfilePage] mount - artist=", artist ? artist.slug : null);
    }
    const heroRef = useRef<HTMLDivElement>(null);
    const showSticky = useShowStickyHeader(heroRef);

    // Scroll to top when component mounts or artist changes
    useEffect(() => {
        window.scrollTo(0, 0);
    }, [artist]);

    if (!artist) {
        return <ArtistNotFound />;
    }

    return (
        <div className="relative min-h-screen">
            <AnimatedBackground />
            <StickyArtistHeader artist={artist} isVisible={showSticky} />

            <section className="py-12 md:py-16 lg:py-20 relative z-10">
                <div className="container px-2 md:px-4 max-w-6xl mx-auto">
                    {/* Main Content Grid */}
                    <div
                        ref={heroRef}
                        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[35%_65%] gap-4 items-stretch mb-10 text-center md:text-left"
                    >
                        <ArtistIntro artist={artist} />
                        <ArtistFlipCard
                            artist={artist}
                            className="p-4 lg:p-2 overflow-hidden md:overflow-visible"
                            style={{ maxHeight: "100%", wordWrap: "break-word" }}
                        />
                    </div>
                    <PlaylistVideos
                        artistName={artist.name}
                        data={playlistVideos}
                        isLoading={isLoading}
                        error={error}
                        fallbackVideoIds={artist.youtubeVideo}
                        playlistId={playlistId}
                        tagData={tags}
                        tagsLoading={tagsLoading}
                        tagsError={tagsError}
                        showFallbackVideos={showFallbackVideos}
                        selectedFilters={selectedFilters}
                        onFilterChange={setFilterSelection}
                    />
                </div>
            </section>
        </div>
    );
}
