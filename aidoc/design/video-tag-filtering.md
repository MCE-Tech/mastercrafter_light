# API-backed playlist video tag filtering

## Feature overview

Artist profile tag dropdowns request matching playlist videos from the API.
The browser no longer filters the loaded video list by `attributes`.

## Architecture

The `PlaylistVideos` component reports selected tag filters through the existing
artist-video hook. The hook owns request state and cancellation; the artist
videos service builds the request URL and parses the response. The component
renders the latest successful response and does not implement filtering logic.

## API changes

Use the existing video endpoint with one repeated `tag` query parameter per
selected dropdown:

```text
GET /api/playlists/{playlistId}/videos?tag=GENRES:Jazz&tag=Instruments%20Used:Cajon
```

Construct query parameters with `URLSearchParams`. Serialize the `Genres`
dropdown as `GENRES`, matching the supplied API example; serialize other
category labels as provided by the tags response, matching
`Instruments Used:Cajon`. Keep the initial unfiltered video request and tag
metadata request. A dropdown change (including clearing a selection) requests
the video endpoint again with the current selections.

## UI changes

Keep the existing labeled dropdowns, responsive styling, loading/error/empty
states, five-video limit, and playlist link. Place all dropdowns in a
collapsed-by-default panel controlled by one accessible “Filter videos” button.
The button exposes its expanded state and controls the filter panel. Opening or
closing the panel does not change current selections or trigger a video request.
Changing a dropdown continues to request server-filtered videos.

Show the videos returned by the server without client-side attribute filtering.
On a subsequent filtered request failure, retain the last successful video
response and clearly report that the requested filter could not be applied.
Existing fallback video IDs remain for initial video-request failure or an
empty initial response; do not present fallback IDs as filtered server results.

## Database changes

None. The frontend consumes the existing playlist videos and tags endpoints.

## Request sequence

```text
Artist profile -> videos endpoint (unfiltered)
Artist profile -> tags endpoint (if the unfiltered response has videos)
User selects/clears dropdown -> hook -> videos endpoint with repeated tag params
Videos endpoint response -> hook -> video list
```

## Risks and assumptions

- The backend interprets repeated `tag` parameters as a combined filter, as in
  the supplied example.
- The backend expects `GENRES` for the displayed `Genres` category and the
  original label for other categories.
- Query values are encoded by `URLSearchParams`; spaces in category names are
  represented safely in the request URL.
- No backend or database work is included.
