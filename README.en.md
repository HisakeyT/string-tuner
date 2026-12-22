# String Tuner

[日本語](README.md) | **English**

## About the app

String Tuner is a free browser-based tuner for acoustic guitars, electric guitars, and bass guitars.
Play one string at a time on your smartphone and use the needle meter and low, high, or in-tune indicators to adjust it.
Audio is processed on your device. It is neither recorded nor sent to a server.

**[Open the app](https://hisakeyt.github.io/string-tuner/)**

### Features

- 27 tuning presets for guitars and 4-, 5-, and 6-string basses.
- Automatic string detection and a manual mode that locks onto a selected string.
- Note, frequency, and cents display, with an in-tune tolerance of ±3 cents.
- Quiet reference tones that play for three seconds. The microphone stops during playback to prevent self-detection.
- Adjustable A4 reference frequency (400–480 Hz; default 440 Hz), plus light and dark themes.
- Instrument, preset, reference frequency, and theme saved on your device.
- Installable as a PWA, with offline access after the first online visit.

<details>
<summary>View the mobile screen</summary>

<img src="docs/screenshots/mobile-listening.png" alt="String Tuner on mobile, detecting A2 and showing an in-tune reading" width="390" />

</details>

### Supported instruments and tunings

| Instrument                             | Presets                                                                            |
| -------------------------------------- | ---------------------------------------------------------------------------------- |
| Acoustic / electric guitar (6 strings) | Standard, half step down, whole step down, Drop D / C♯ / C / B, Open D / G, DADGAD |
| Bass (4 strings)                       | Standard, half step down, whole step down, Drop D / C                              |
| Bass (5 or 6 strings)                  | Standard                                                                           |

Custom tunings and a metronome are outside the current scope. The app interface is currently Japanese. The language links above switch the README language.

### How to use

1. Choose your instrument, string count, and tuning.
2. Press **マイクを開始** (Start microphone), allow microphone access, and play one string at a time.
3. Tighten the string when **低い** (Low) appears, or loosen it when **高い** (High) appears. Aim for **一致** (In tune).
4. If automatic detection is unstable, tap a string button to switch to manual mode.

String buttons run from lowest to highest pitch. Reference tones use the manually selected string, the automatically detected string, or the lowest string if no pitch has been detected.
Starting the microphone stops the reference tone. Hiding the tab stops the microphone; restart it manually when you return.
Tuning remains available even if settings cannot be saved.

### Requirements and limitations

Microphone access requires HTTPS or localhost. It is unavailable over plain HTTP on a LAN address.
The app requests that automatic gain control, noise suppression, and echo cancellation be disabled, but some devices may ignore these settings.
No external CDN or analytics service is used.

The detector covers B0 at about 30.9 Hz and Drop C's C1 at about 32.7 Hz, but built-in microphones may not capture these low frequencies well.
For electric guitars and basses, use an amplifier at a moderate volume and keep distortion and effects low.
Playing several strings at once or using a sound with a weak fundamental and very strong harmonics can cause incorrect readings.
Real instruments, amplifiers, Android Chrome, and iOS Safari have not been tested on physical devices. See the [validation record](docs/validation.md) (Japanese) for details.

### Installation, offline use, and updates

Use your browser's installation option, or **Add to Home Screen** on iOS, to install the PWA.
The app and presets are cached after the first online visit.
If the cache is cleared or the operating system reclaims its storage, open the app online again.

When a new version is detected, the app shows **更新** (Update). Selecting it stops the microphone and reference tone, loads the new version, and removes outdated cache entries.
The app checks for updates when revisited and does not force a reload during a measurement.

## Development

This is a static web app built with React, TypeScript, Vite, and MUI. No backend is required.
Use Node.js 24 or later, or Docker with Docker Compose.

### Run locally

```sh
npm ci
npm run dev
```

Open http://localhost:5173/string-tuner/. Source changes are applied through HMR.

To use Docker:

```sh
docker compose up --build
```

If the port is in use, choose another one with `DEV_PORT=5178 docker compose up --build`.
After changing dependencies, run `docker compose down -v` and rebuild.

### Tests, linting, and builds

```sh
npm test
npm run lint
npm run typecheck
npm run format:check
npm run build
npm run preview
```

Preview the production build at http://localhost:4173/string-tuner/.

```sh
# Install the browser once before running E2E tests
npx playwright install chromium
npm run e2e
```

E2E tests serve a production build under the repository subpath. They cover microphone mocks, real browser audio APIs fed by a synthetic WAV file, mobile interactions, offline use, and Service Worker updates.
The development server does not register a Service Worker. Use a build and preview for manual PWA checks.

### Project structure

| Path             | Responsibility                                             |
| ---------------- | ---------------------------------------------------------- |
| `src/components` | Display and interaction components                         |
| `src/hooks`      | React and browser resource lifecycles                      |
| `src/lib/audio`  | Microphone capture and reference tones                     |
| `src/lib/pitch`  | Pitch detection and smoothing                              |
| `src/lib/music`  | Pure functions for notes, frequencies, and string matching |
| `src/constants`  | Instrument and preset definitions                          |
| `src/types`      | Shared data types                                          |
| `e2e`            | Playwright tests and synthetic microphone audio            |

### Pitch analysis

The app captures 8,192 samples and estimates the fundamental frequency using YIN's difference function, cumulative mean normalization, a threshold of 0.12, and parabolic interpolation.
Block averaging and downsampling toward a minimum target rate of approximately 12 kHz reduce high-frequency noise and processing cost.
Readings with RMS below 0.003, confidence below 0.88, or frequencies outside the selected instrument and preset range are discarded.
Analysis runs every approximately 80 ms plus processing time, with up to about 12 UI updates per second.

A five-frame median suppresses isolated harmonic errors. Switching strings requires a candidate to have an advantage of more than 35 cents for three consecutive frames.
Three consecutive missed detections clear the reading. Changing settings, mode, or the selected string clears the history and waits 200 ms to discard older audio.
The app does not apply unconditional octave correction, because a higher string and a lower string's harmonic can have the same frequency.

### CI and deployment

GitHub Actions runs type checks, linting, formatting checks, unit tests, E2E tests, and builds.
With the repository's Pages source set to GitHub Actions, pushing to `main` runs `.github/workflows/pages.yaml` and deploys after validation.
The production base path is `/string-tuner/`. Pull requests are merged only when explicitly requested.
The PWA build's transitive `glob` dependency is constrained to the patched version 15 series using `overrides` to avoid known issues.

[Issue status](docs/issue-status.md) · [Validation and device checklist](docs/validation.md) · [UI plan](docs/ui-plan.md) (Japanese)
