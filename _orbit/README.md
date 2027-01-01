# Orbit

Run `sh _orbit/build.sh` from the repository root with npm and Bun 1.4.5.
Commit both browser bundles in `orbit/` with the sources. The build inlines
`orbit/orbit.svg` for the animated drawing. The static button and reading
guide reference that same file. Edit the styles directly in `styles/orbit.css`.

The homepage and notes load the drawing first. Only the 3D control requests the
second bundle, which includes Three.js and its MIT license. GitHub Pages
serves these files directly, with no build step on deployment.

Run `CHROMIUM=/path/to/chromium node _orbit/test.mjs` after the build to
check the responsive layout, lazy loading, reading guide and 2D fallback
against the local files. The test deliberately disables WebGL.
