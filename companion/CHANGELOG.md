# Changelog

All notable changes to this module are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this module uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [2.0.0]

Requires Companion 5.1 or later. Existing buttons keep working.

### Added

- Inputs, outputs and presets can come from variables.
- Hostnames can be used as the address.

### Changed

- Moved to the current Companion module API.
- The password is stored as a secret.
- The status no longer switches to a warning every minute while the connection is checked.

### Fixed

- Logging in to a switcher with a password. A wrong or missing password now shows in the status.

## [1.0.9]

- Last release for Companion 2.
