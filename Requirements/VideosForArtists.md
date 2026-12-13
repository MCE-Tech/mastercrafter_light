# Video diplayed on artist portfolio

## Flow details

### Noraml flow
- User should be displayed with most viewed videos (5 only, if client want to see more, he will have option to get redirected)

### With filter
- The playlist video API will filter videos based on the user's selected tags.
- Same as normal flow

## Implementation
Playlist video and tag data are provided by the existing API. No frontend
database changes are required.

The artist profile loads each artist's playlist from
`GET /api/playlists/{playlistId}/videos`, using that artist's `youtubePlaylist`
ID. The profile keeps the `Performance Videos` heading and displays up to five
embedded videos from the API response, using each video's URL to determine its
embed ID where possible. If the request fails or returns no videos, it uses the
artist's existing `youtubeVideo` IDs instead. A visible `View Full Playlist`
link opens the artist's playlist in a new tab. API titles, channel titles, and
attributes are not displayed. If neither source has videos, the profile shows a
clear empty or error message.

The profile also loads playlist tag options from
`GET /api/playlists/{playlistId}/tags` after the initial unfiltered video
response contains videos. When available, one “Filter videos” button controls
a collapsed-by-default panel containing a labeled dropdown per tag category,
each with an “All {category}” option. Opening or closing the panel preserves
the current selections and does not request videos. Each dropdown change
requests `GET /api/playlists/{playlistId}/videos` again; selected values are
sent as repeated `tag` query parameters, for example
`?tag=GENRES:Jazz&tag=Instruments%20Used:Cajon`. The `Genres` category is sent
as `GENRES`; other category labels are sent as supplied by the tags response.
The API combines selected categories and returns the matching videos. The UI
renders that response without locally filtering video attributes, applies the
five-video limit, and requests unfiltered videos again when selections are
cleared. Tag metadata is not refetched for dropdown changes. If a filtered
response has no videos, the profile explains how to reset filters; if a filter
request fails, the last successful videos remain visible with an error message.
- 