# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

## [1.1.0] - 2026-12-16

### Added

- First version of the Cowboy (electric bikes) integration, created from the Gladys JavaScript template.
- Cowboy cloud client (sign-in with the Cowboy account, automatic re-sign-in) and one bike device: battery, remaining range, battery health, total distance, total riding time and last trip.
- Scene triggers `battery_low` and `trip_finished`, scene action `refresh_bike`, and the `bike_status` dashboard widget.
- `test_connection` configuration action (button in the Configuration screen) to check the Cowboy account.
- Descriptions and texts in English, French, German and Spanish.

### Removed

- The template demo code (demo devices, weather provider, demo scene entries and widget).

[Unreleased]: https://github.com/gboulvin/gladys-cowboy-electric-bikes/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/gboulvin/gladys-cowboy-electric-bikes/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-cowboy-electric-bikes/releases/tag/v1.1.0
