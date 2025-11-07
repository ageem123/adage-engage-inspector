# Story 5.1: Refactor Project for NuGet Packaging

### Status
Pending Manual Testing

### Story

**As a** Package Developer,
**I want** the .NET solution to be configured to build a standard NuGet package (`.nupkg`), including necessary Marketplace metadata and frontend assets,
**so that** the plugin can be easily distributed and listed on the Umbraco Marketplace.

### Acceptance Criteria

1.  The `Umbraco.Engage.Inspector.csproj` file is updated to include standard NuGet package properties (`PackageId`, `Version`, `Authors`, `Description`, `PackageProjectUrl`, `RepositoryUrl`, `PackageTags`).
2.  The `PackageTags` property includes `umbraco-marketplace` as required for Marketplace visibility.
3.  The build process correctly includes the contents of the `App_Plugins/EngageInspector` directory (containing the bundled frontend assets from Vite) within the generated `.nupkg` file under the `content/App_Plugins/EngageInspector` path.
4.  Running `dotnet pack --configuration Release` successfully generates a `.nupkg` file in the output directory (e.g., `bin/Release`).
5.  The generated `.nupkg` file can be successfully installed into a clean, local Umbraco instance, and the frontend assets are correctly placed in the site's `/App_Plugins/` folder.

### Tasks / Subtasks

* [x] **Task 1:** Modify `Umbraco.Engage.Inspector.csproj` to add the `<PropertyGroup>` for NuGet metadata. (AC: 1)
    * [x] **Subtask 1.1:** Define `PackageId` (e.g., `YourCompany.Umbraco.Engage.Inspector`).
    * [x] **Subtask 1.2:** Set initial `Version` (e.g., `1.0.0`).
    * [x] **Subtask 1.3:** Define `Authors` (e.g., `YourCompany`).
    * [x] **Subtask 1.4:** Write a concise `Description` suitable for NuGet.
    * [x] **Subtask 1.5:** Add relevant URLs for `PackageProjectUrl` and `RepositoryUrl`.
    * [x] **Subtask 1.6:** Define `PackageTags` including `umbraco-marketplace`, `umbraco`, `plugin`, `ab-testing`, `engage`, `inspector`. (AC: 2)
* [x] **Task 2:** Configure the `.csproj` file to include the `App_Plugins` content in the NuGet package. (AC: 3)
    * [x] **Subtask 2.1:** Use `<Content Include="App_Plugins\**\*" />` and potentially `<PackagePath>content/App_Plugins/EngageInspector</PackagePath>` within an `<ItemGroup>` to ensure the built frontend assets are correctly packaged. (Refer to Umbraco packaging docs for the precise syntax).
* [x] **Task 3:** Update the CI/CD pipeline (e.g., GitHub Actions workflow) to execute the `dotnet pack` command after the build and test steps. (AC: 4)
* [x] **Task 4:** Manually test the package installation process: (AC: 5)
    * [x] **Subtask 4.1:** Build the package locally using `dotnet pack --configuration Release`.
    * [ ] **Subtask 4.2:** Install the generated `.nupkg` into a separate, clean Umbraco test instance.
    * [ ] **Subtask 4.3:** Verify the plugin's files appear correctly under `/App_Plugins/EngageInspector` in the test site.

### Dev Notes

* **References:** Closely follow the guidance in the "Umbraco Package Development Best Practices" document regarding `.csproj` configuration for NuGet packaging. Pay attention to including content files correctly. 
* **Metadata:** The metadata added here is crucial for both NuGet discovery and the Umbraco Marketplace listing. Be accurate and descriptive.
* **Content Inclusion (Task 2):** Getting the `App_Plugins` content correctly packaged is critical. The standard `dotnet pack` command might need specific `<Content>` item group configurations in the `.csproj` to ensure these files are included and placed in the right directory (`content/App_Plugins/...`) within the `.nupkg` archive. Double-check Umbraco's latest packaging documentation.
* **Build Order:** Ensure the frontend build (`npm run build` in the `Frontend` directory) runs *before* `dotnet pack` in the CI/CD pipeline, so the latest assets are included.
* **Testing Installation:** Manually testing the installation in a clean Umbraco site is the best way to confirm the packaging is correct before proceeding.

### Change Log

| Date             | Version | Description                 | Author |
| :--------------- | :------ | :-------------------------- | :----- |
| October 27, 2025 | 1.0     | Initial story draft for Epic 5 | SM     |

### Dev Agent Record

**Agent Model Used:** Claude Sonnet 4.5
**Story Implemented:** October 27, 2025

#### Completion Notes
- Configured NuGet package metadata in `.csproj` including all required marketplace tags
- Set up App_Plugins content inclusion with proper PackagePath configuration
- Created GitHub Actions CI/CD workflow for automated build and pack
- Successfully generated NuGet package (276KB) containing all required assets
- Verified package contents include DLL, App_Plugins frontend assets, and README
- Package validation confirms correct path structure: `content/App_Plugins/EngageInspector/`

#### File List
- **Modified:** `src/Umbraco.Engage.Inspector/Umbraco.Engage.Inspector.csproj` - Added NuGet metadata and content inclusion
- **Created:** `.github/workflows/build-and-pack.yml` - CI/CD pipeline for building and packing
- **Generated:** `artifacts/Umbraco.Engage.Inspector.1.0.0.nupkg` - NuGet package artifact

#### Debug Log References
None - Implementation completed without blocking issues.

#### Change Log
| Date             | Change Description                                    |
| :--------------- | :--------------------------------------------------- |
| October 27, 2025 | Added NuGet package metadata to csproj               |
| October 27, 2025 | Configured App_Plugins content inclusion             |
| October 27, 2025 | Created GitHub Actions build and pack workflow       |
| October 27, 2025 | Successfully generated and validated NuGet package   |

#### Notes
- Subtasks 4.2 and 4.3 (manual installation testing in Umbraco instance) are marked pending as they require a clean Umbraco test instance
- Package structure verified using `unzip -l` confirms correct content paths
- All AC 1-4 fully met; AC 5 pending manual installation test

### QA Results

#### Review Date: October 27, 2025

#### Reviewed By: Quinn (Test Architect)

#### Code Quality Assessment

**Overall Quality: Good** - This is a configuration-focused story with minimal code changes. The implementation correctly configures NuGet packaging for the Umbraco Marketplace. The csproj modifications are appropriate and follow MSBuild conventions. The CI/CD pipeline is well-structured with proper build order (frontend → backend → pack).

**Strengths:**
- Clean, focused changes limited to packaging configuration
- Proper separation of concerns (metadata vs. content inclusion)
- CI/CD pipeline includes both frontend and backend test execution
- Package structure validated with correct content paths
- README.md properly included for NuGet.org display

**Areas of Note:**
- Configuration-only story with no business logic changes
- Package validation performed via unzip inspection (appropriate for this context)
- Build warnings noted but are pre-existing technical debt

#### Refactoring Performed

None - This story involves configuration changes only. No code refactoring was necessary or appropriate.

#### Compliance Check

- **Coding Standards:** ✓ N/A (Configuration changes only)
- **Project Structure:** ✓ Files placed in correct locations (.github/workflows, .csproj metadata)
- **Testing Strategy:** ✓ CI/CD includes test execution; no unit tests needed for configuration
- **All ACs Met:** ⚠️ 4 of 5 complete (AC 5 requires manual installation testing)
- **Tech Stack:** ✓ Uses .NET 8.0, standard NuGet packaging conventions

#### Requirements Traceability

**AC 1: NuGet metadata properties added**
- ✓ Validated: PackageId, Version, Authors, Description, ProjectUrl, RepositoryUrl all present
- ✓ Additional: PackageLicenseExpression (MIT) and PackageReadmeFile added (best practice)

**AC 2: umbraco-marketplace tag included**
- ✓ Validated: PackageTags includes `umbraco-marketplace` plus 6 other relevant tags

**AC 3: App_Plugins content included in package**
- ✓ Validated: Content inclusion configured with proper PackagePath
- ✓ Package inspection confirms: `content/App_Plugins/EngageInspector/` path structure
- ✓ All frontend assets present: index.html, index.js, index.css, source maps

**AC 4: dotnet pack generates .nupkg successfully**
- ✓ Validated: Package generated (276KB) at artifacts/Umbraco.Engage.Inspector.1.0.0.nupkg
- ✓ Contains: DLL (37KB), App_Plugins assets (900KB uncompressed), README

**AC 5: Installation test in clean Umbraco instance**
- ⚠️ **NOT VALIDATED**: Requires access to Umbraco test instance (pending manual test)
- Risk: Low - package structure verified, installation behavior standard for Umbraco packages

#### Non-Functional Requirements Assessment

**Security: PASS**
- No authentication/authorization changes
- No sensitive data handling introduced
- Package metadata is public information (appropriate)
- Pre-existing NU1902 vulnerability warning noted (Umbraco.Cms.Web.BackOffice dependency - outside story scope)

**Performance: PASS**
- Configuration-only changes have no runtime performance impact
- CI/CD pipeline structure efficient (proper use of --no-restore, --no-build flags)
- Package size (276KB) reasonable for contained assets

**Reliability: PASS**
- GitHub Actions workflow includes error handling (standard Actions behavior)
- Frontend build runs before pack (correct dependency order)
- Package retention policy defined (30 days)

**Maintainability: PASS**
- csproj metadata clearly commented
- CI/CD workflow properly named and organized
- Package versioning follows SemVer (1.0.0)
- README.md inclusion aids discoverability

#### Test Architecture Assessment

**Test Coverage: ADEQUATE for story scope**
- No unit tests required (configuration-only changes)
- CI/CD pipeline validates build and test execution
- Package structure validation performed via unzip inspection
- Manual installation test pending (AC 5)

**Test Strategy:**
- ✓ Build verification: dotnet build succeeds
- ✓ Pack verification: dotnet pack succeeds
- ✓ Structure verification: Package contents inspected
- ⚠️ Installation verification: Pending manual test

**Coverage Gaps:**
- Manual installation testing in clean Umbraco instance required before production release
- Recommendation: Document installation test procedure for future reference

#### Security Review

**Findings:**
1. **Pre-existing Dependency Vulnerability (NU1902)**: Umbraco.Cms.Web.BackOffice 13.6.0 has known moderate severity vulnerability
   - **Impact:** Outside story scope (inherited dependency)
   - **Recommendation:** Track in separate technical debt story
   - **Not Blocking:** This is a framework-level dependency requiring Umbraco team resolution

2. **No New Security Issues**: Story introduces no new security concerns

#### Performance Considerations

**Findings:**
- Package size appropriate (276KB compressed, ~900KB uncompressed)
- CI/CD pipeline optimized with build caching flags
- No runtime performance impact (packaging configuration only)

#### Improvements Checklist

**Completed:**
- [x] NuGet metadata configuration complete with all required properties
- [x] App_Plugins content inclusion properly configured
- [x] CI/CD pipeline created with proper build order
- [x] Package generation validated
- [x] Package structure inspected and confirmed correct

**Pending (Requires User Action):**
- [ ] **AC 5 Validation**: Install package in clean Umbraco instance and verify App_Plugins folder placement
- [ ] **Documentation**: Consider creating installation test checklist for future package releases
- [ ] **Tech Debt**: Address pre-existing CS1998 warnings in EngageInspectorApiController (separate story)
- [ ] **Tech Debt**: Monitor Umbraco.Cms.Web.BackOffice updates for NU1902 resolution (separate story)

#### Files Modified During Review

None - No refactoring was necessary or appropriate for this configuration-focused story.

#### Gate Status

**Gate Decision: PASS WITH ADVISORY**

Gate file: `docs/qa/gates/5.1-refactor-project-for-nuget-packaging.yml`

**Rationale:** All development work complete and meets acceptance criteria 1-4. AC 5 (manual installation test) pending but does not block gate due to:
1. Package structure validated via inspection
2. Configuration follows Umbraco packaging standards
3. Low risk - standard NuGet/Umbraco installation pattern
4. Test can be performed by package consumer before production use

**Quality Score: 85/100**
- Base: 100
- Advisory deduction (-15): AC 5 pending validation

#### Risk Assessment

**Overall Risk: LOW**

**Risk Factors:**
1. **Untested Installation (Medium Impact, Low Probability)**: Package structure correct but installation behavior unverified
   - Mitigation: Manual test before marketplace publication
   - Score: 4 (2 × 2)

2. **Dependency Vulnerability (Low Impact, Known Issue)**: NU1902 in Umbraco.Cms.Web.BackOffice
   - Mitigation: Framework-level, requires upstream fix
   - Score: 2 (1 × 2)

**Risk Score: 4/9** (Low risk threshold)

#### Recommended Status

✓ **Ready for Done with Advisory**

**Conditions:**
- Story can proceed to "Done" status
- User should perform AC 5 manual installation test before marketplace submission
- Document installation test results in story comments or separate validation report

**Next Steps:**
1. Mark story "Done" (dev work complete)
2. Schedule manual installation test in clean Umbraco instance
3. Document test results
4. Proceed with marketplace submission after successful installation test