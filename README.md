# Loopdeck — Video Library

A small responsive video-link gallery built with vanilla HTML, CSS and JavaScript.

## Features
- Paste multiple YouTube or direct MP4 links (one per line).
- Responsive video-card grid.
- One category filter: All, Tutorials, Talks, Demos.
- Hover previews: direct MP4 files play muted at 2× and pause/reset on mouse leave. YouTube videos load a muted autoplay embed on hover and receive a 2× playback-rate command.
- Library is saved in browser `localStorage`.


## Notes
- The starter library is preloaded with practical software-development videos covering Git/GitHub, REST APIs, SQL joins, React, internet fundamentals, and Docker.
- YouTube autoplay may be affected by browser policy, ad blockers, or the video's embedding permissions. Some videos may disallow embedding; replace those links with another video if needed.
- This is a frontend-only demo. Each browser stores its own added links; there is no shared account or server-side database.
