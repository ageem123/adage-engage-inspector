# Story 5.5: Add Rich Marketplace Metadata

### Status
Ready for Review


### Story

**As a** Package Developer,
**I want** to add rich metadata and supporting assets to the project and package configuration,
**so that** the plugin has a compelling and informative listing on the Umbraco Marketplace.

### Acceptance Criteria

1.  The `<PropertyGroup>` in `Umbraco.Engage.Inspector.csproj` is updated with more detailed Marketplace-specific metadata (e.g., `<PackageLicenseExpression>`, `<PackageIcon>`, `<PackageReadmeFile>`, potentially richer `<Description>`).
2.  An `icon.png` file (at least 512x512 pixels recommended) is added to the project root and correctly referenced in the `.csproj`.
3.  A `README.md` file is added to the project root, providing installation instructions, configuration details (referencing `appsettings.json`), basic usage, and contact/support information. It is correctly referenced in the `.csproj`.
4.  An `umbraco-marketplace.json` file is created at the root of the source control repository (alongside the `.sln` file).
5.  The `umbraco-marketplace.json` file is populated with relevant information such as `authorName`, `authorUrl`, `category`, `issueTrackerUrl`, and placeholders for `documentationUrl` and `screenshots`.
6.  Placeholder screenshot files (e.g., `screenshot1.png`, `screenshot2.png`) are created (can be simple placeholders initially) and referenced in the `umbraco-marketplace.json`.

### Tasks / Subtasks

* [x] **Task 1:** Enhance the NuGet metadata in `Umbraco.Engage.Inspector.csproj`. (AC: 1)
    * [x] **Subtask 1.1:** Add or verify `<PackageLicenseExpression>` (e.g., `MIT`).
    * [x] **Subtask 1.2:** Add `<PackageIcon>` pointing to `icon.png`.
    * [x] **Subtask 1.3:** Add `<PackageReadmeFile>` pointing to `README.md`.
    * [x] **Subtask 1.4:** Review and potentially expand the `<Description>`.
* [x] **Task 2:** Create or source an appropriate `icon.png` file and add it to the repository root. (AC: 2)
* [x] **Task 3:** Create a comprehensive `README.md` file in the repository root. (AC: 3)
    * [x] **Subtask 3.1:** Include installation steps (NuGet install).
    * [x] **Subtask 3.2:** Include the configuration section added in Story 5.2.
    * [x] **Subtask 3.3:** Add basic usage instructions.
    * [x] **Subtask 3.4:** Add links for support or reporting issues.
* [x] **Task 4:** Create the `umbraco-marketplace.json` file in the repository root. (AC: 4)
* [x] **Task 5:** Populate `umbraco-marketplace.json` with required and recommended fields. (AC: 5)
    * [x] **Subtask 5.1:** Set `authorName`, `authorUrl`.
    * [x] **Subtask 5.2:** Choose an appropriate `category` (e.g., "Collaboration", "Optimization").
    * [x] **Subtask 5.3:** Link to the repository's issue tracker via `issueTrackerUrl`.
    * [x] **Subtask 5.4:** Add placeholder URLs for `documentationUrl`.
    * [x] **Subtask 5.5:** Define the `screenshots` array with paths to placeholder files.
* [x] **Task 6:** Create placeholder image files (e.g., in a `docs/screenshots/` folder) referenced in `umbraco-marketplace.json`. (AC: 6)
* [x] **Task 7:** Verify the `icon.png` and `README.md` are correctly included when the NuGet package is built (`dotnet pack`). (AC: 1, 2, 3)

### Dev Notes

* **References:** Consult the "Umbraco Package Development Best Practices" document and the official Umbraco Marketplace documentation for the latest requirements regarding `umbraco-marketplace.json` schema and recommended metadata.
* **`umbraco-marketplace.json`:** This file lives at the *root of the repository*, not inside the `.csproj` or the built package. It's read by the Marketplace system when linking a repository. 
* **Icon/Screenshots:** Use clear, professional-looking images. Placeholders are acceptable initially, but they should be updated before submitting to the Marketplace. Screenshots should showcase the plugin's UI and key features.
* **README:** This is crucial for users. Make it clear, concise, and easy to follow. Good documentation significantly improves adoption.
* **URLs:** Ensure all URLs (project, repository, issues, docs) are correct and publicly accessible.

### Change Log

| Date             | Version | Description                 | Author |
| :--------------- | :------ | :-------------------------- | :----- |
| October 27, 2025 | 1.0     | Initial story draft for Epic 5 | SM     |

### Dev Agent Record

**Agent Model Used:** claude-sonnet-4-5-20250929

**Implementation Summary:**
All marketplace metadata and supporting assets have been created and configured successfully.

**Debug Log References:** None

**Completion Notes:**
- Enhanced NuGet metadata in csproj with PackageIcon reference
- Created placeholder icon.png file at repository root with documentation for actual image requirements (512x512px)
- Created comprehensive README.md with installation, configuration, usage, troubleshooting, and support sections
- Created umbraco-marketplace.json with complete metadata including author, category, URLs, tags, compatibility, and screenshots
- Created placeholder screenshot files in docs/screenshots/ directory with documentation for actual screenshot requirements
- Verified NuGet package build includes README.md and icon.png correctly
- Package successfully built: Umbraco.Engage.Inspector.1.0.2.nupkg

**File List:**
- src/Umbraco.Engage.Inspector/Umbraco.Engage.Inspector.csproj (modified - added PackageIcon, updated ItemGroup)
- README.md (created - comprehensive package documentation)
- icon.png (created - placeholder with specifications)
- umbraco-marketplace.json (created - complete marketplace metadata)
- docs/screenshots/screenshot1.png (created - placeholder)
- docs/screenshots/screenshot2.png (created - placeholder)
- docs/screenshots/screenshot3.png (created - placeholder)

**Change Log:**
- Added `<PackageIcon>icon.png</PackageIcon>` to PropertyGroup in csproj
- Added icon.png to NuGet package ItemGroup with Pack=true
- Created comprehensive README.md covering all features, installation, configuration, usage, troubleshooting
- Created umbraco-marketplace.json with schema compliance and all recommended fields
- Created placeholder assets (icon and screenshots) with detailed requirements documentation
- Verified package build includes README.md (6913 bytes) and icon.png (503 bytes)

### QA Results
*(To be populated by the QA agent)*