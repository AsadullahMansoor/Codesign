# Codesign

[Portfolio](https://codesign-asadullah.vercel.app) by Asadullah Mansoor.

Three independent web experiences with shared typography and no runtime dependencies.

* [Phase Shift](https://codesign-asadullah.vercel.app/phase/) synthesizes three ambient compositions in Web Audio. Its playhead, selected piece and layer levels persist on this device.
* [Orbit Studio](https://codesign-asadullah.vercel.app/orbit/) animates procedural contours, fits editable type and exports the selected frame as a 1080 × 1350 PNG.
* [Veloce](https://codesign-asadullah.vercel.app/veloce/) calculates 10K splits and the time left for an onward journey. It uses an illustrative course and user-entered times.

The [critique lab](https://codesign-asadullah.vercel.app/#lab) compares visual directions and lets reviewers export their notes. Notes stay in memory until downloaded or the page closes.

## Development

Serve the repo root with a static HTTP server that supports directory indexes, for example `npx serve . -l 4217`. No build step. For smoke tests install Playwright and Chromium locally, then run `node tests/smoke.cjs http://localhost:4217`. To check another deployment pass its origin instead.

Inter is bundled under the SIL Open Font License (assets/inter-license.txt).
