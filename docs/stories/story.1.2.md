## Story 1.2: Frontend React Application Setup

**Status:**
Ready for Review

**Story:**
**As a** Developer, **I want** to set up the React frontend application structure with build tooling, **so that** I have a foundation to build the inspector UI components.

### Acceptance Criteria

1. A React project is created in the `Frontend/` directory with TypeScript configuration
2. Vite is configured as the build tool with output targeting `App_Plugins/EngageInspector/`
3. A basic React app structure is created with entry point (`main.tsx`, `App.tsx`)
4. The build process successfully bundles the React app and places assets in the correct location
5. A basic test is created using Vitest and React Testing Library to verify the app renders

### Tasks / Subtasks

- [x] **Task 1:** Initialize the React project in `Frontend/` directory with TypeScript and required dependencies (AC: 1)
  - [x] Set up package.json with React 18.x and TypeScript 5.x
  - [x] Install core dependencies (react, react-dom, typescript)
  - [x] Install type definitions (@types/react, @types/react-dom)
- [x] **Task 2:** Configure Vite build tool (AC: 2)
  - [x] Install Vite 5.x as dev dependency
  - [x] Create vite.config.ts with output path to `../src/Umbraco.Engage.Inspector/App_Plugins/EngageInspector/`
  - [x] Configure build settings for production bundling
  - [x] Set up npm scripts in package.json (dev, build, preview)
- [x] **Task 3:** Create basic React application structure (AC: 3)
  - [x] Create `src/main.tsx` as application entry point
  - [x] Create `src/App.tsx` as root component with basic "Hello Inspector" message
  - [x] Create tsconfig.json with appropriate TypeScript configuration for React
  - [x] Create index.html as Vite entry point
- [x] **Task 4:** Verify build process (AC: 4)
  - [x] Run `npm run build` and confirm assets are generated in `../src/Umbraco.Engage.Inspector/App_Plugins/EngageInspector/`
  - [x] Verify bundle size is reasonable (target: <150KB gzipped per architecture)
  - [x] Test dev server runs successfully with `npm run dev`
- [x] **Task 5:** Set up testing framework (AC: 5)
  - [x] Install Vitest and React Testing Library as dev dependencies
  - [x] Create vitest.config.ts for test configuration
  - [x] Create `src/App.test.tsx` with basic render test
  - [x] Add test script to package.json
  - [x] Verify tests run successfully with `npm test`

### Dev Notes

This story establishes the frontend foundation for the plugin. All work should be done within the `Frontend/` directory at the root of the repository.

**Technology Stack:**
- **Frontend Framework:** React 18.x
- **Frontend Language:** TypeScript 5.x
- **Build Tool:** Vite 5.x
- **Testing Framework:** Vitest & React Testing Library

**Project Structure:**

The frontend project must follow the unified project structure defined in the architecture:

```
Frontend/                       # React source code
├── src/
│   ├── components/
│   ├── App.tsx
│   └── main.tsx
├── package.json
└── vite.config.ts              # Outputs to ../src/.../App_Plugins/
```

**Vite Configuration:**

The Vite build output must be configured to place bundled assets into:
`../src/Umbraco.Engage.Inspector/App_Plugins/EngageInspector/`

This ensures that when the .NET project is built and packaged, the frontend assets are included in the Umbraco package.

**Build Output Target:**

Per the architecture's performance requirements, the bundled frontend application should target a bundle size of **under 150KB (gzipped)**.

**Environment Configuration:**

Create a `.env.local` file in `Frontend/` with:
```
VITE_UMBRACO_API_BASE_URL="https://localhost:44300"
```

This will be used in later stories for API communication.

**Development Workflow:**

Once this story is complete, developers should be able to:
1. Run `cd Frontend && npm install` for initial setup
2. Run `npm run dev` for development with hot reload
3. Run `npm run build` to generate production assets
4. Run `npm test` to execute the test suite

**UI Component Library:**

In future stories, the Umbraco UI Library will be integrated for native Umbraco look and feel. For this story, focus on basic React setup without UI library integration.

#### Testing

**Testing Standards:**

- **Test Framework:** Vitest (modern, fast, aligns with Vite)
- **Testing Library:** React Testing Library
- **Test File Location:** Tests should be co-located with components (e.g., `App.test.tsx` next to `App.tsx`)
- **Test File Naming:** `*.test.tsx` or `*.test.ts`

**Test Example from Architecture:**

```typescript
// Verifies that the AIAssistant component calls its onGenerate prop correctly.
import { render, fireEvent } from '@testing-library/react';
import { AIAssistant } from './AIAssistant';
import { vi } from 'vitest';
test('calls onGenerate on button click', () => {
  const handleGenerate = vi.fn();
  const { getByRole, getByPlaceholderText } = render(<AIAssistant onGenerate={handleGenerate} />);
  fireEvent.change(getByPlaceholderText(/e.g., 'Make this text bold...'/i), { target: { value: 'Make this blue' } });
  fireEvent.click(getByRole('button', { name: /Generate with AI/i }));
  expect(handleGenerate).toHaveBeenCalledWith('Make this blue');
});
```

**Testing Requirements for This Story:**

For Story 1.2, create a simple test that verifies the App component renders without errors:

```typescript
import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import App from './App';

describe('App', () => {
  it('renders without crashing', () => {
    render(<App />);
    expect(screen.getByText(/hello inspector/i)).toBeInTheDocument();
  });
});
```

**Prerequisites:**

- Story 1.1 (Plugin Scaffolding) must be completed
- .NET 8 SDK installed
- Node.js LTS installed

**Dependencies:**

This story creates the foundation for:
- Story 1.3: InspectorEntryPoint component (floating icon/toggle)
- Story 1.4: ElementSelector component (hover/highlight/click)
- All subsequent frontend stories

## Change Log

| Date        | Version | Description         | Author |
|-------------|---------|---------------------|--------|
| 2025-10-16  | 1.0     | Initial story draft | Sarah (PO) |

## Dev Agent Record

### Agent Model Used
- claude-sonnet-4-5-20250929

### Debug Log References
- Initial build failed due to unused React import (fixed by removing import - React 18+ JSX transform doesn't require it)
- Terser dependency needed to be installed explicitly for minification

### Completion Notes
- Successfully created Frontend/ directory structure with React 18.x and TypeScript 5.x
- Configured Vite 5.x with custom output path to `../src/Umbraco.Engage.Inspector/App_Plugins/EngageInspector/`
- Implemented basic React application structure (index.html, main.tsx, App.tsx)
- Created .env.local with VITE_UMBRACO_API_BASE_URL configuration
- Set up Vitest and React Testing Library with 2 passing tests
- Build produces optimized bundle: 45.40 KB gzipped (well under 150KB target)
- TypeScript strict mode enabled with full type safety
- All 5 acceptance criteria met
- All tests pass (2/2)

### File List
**Frontend Files (Created):**
- `Frontend/package.json`
- `Frontend/vite.config.ts`
- `Frontend/vitest.config.ts`
- `Frontend/tsconfig.json`
- `Frontend/tsconfig.node.json`
- `Frontend/index.html`
- `Frontend/.env.local`
- `Frontend/src/main.tsx`
- `Frontend/src/App.tsx`
- `Frontend/src/App.test.tsx`
- `Frontend/src/setupTests.ts`

**Build Output (Generated):**
- `src/Umbraco.Engage.Inspector/App_Plugins/EngageInspector/index.html`
- `src/Umbraco.Engage.Inspector/App_Plugins/EngageInspector/assets/index.js`
- `src/Umbraco.Engage.Inspector/App_Plugins/EngageInspector/assets/index.js.map`

### Change Log
| Date       | Change Description                                           |
|------------|--------------------------------------------------------------|
| 2025-10-16 | Created Frontend directory structure                         |
| 2025-10-16 | Initialized React 18.x project with TypeScript 5.x           |
| 2025-10-16 | Configured Vite 5.x with custom output path                  |
| 2025-10-16 | Created basic React app structure (main.tsx, App.tsx)        |
| 2025-10-16 | Set up Vitest and React Testing Library                      |
| 2025-10-16 | Verified build process and bundle size optimization         |

## QA Results

### Review Date: 2025-10-16

### Reviewed By: Quinn (Test Architect)

### Code Quality Assessment

**Overall Quality: EXCELLENT** - This is an exemplary frontend scaffolding implementation. The project demonstrates strong engineering practices with TypeScript strict mode, comprehensive configuration, and excellent performance optimization. The bundle size achievement (45.40 KB gzipped, 69.7% under target) is outstanding.

**Strengths:**
- Excellent TypeScript configuration with strict mode and comprehensive linting
- Proper Vite build configuration with correct output path targeting
- Clean React component structure following modern best practices
- Well-configured testing framework (Vitest + React Testing Library)
- Outstanding bundle size optimization (45.40 KB gzipped vs 150KB target)
- Comprehensive project references and build tooling setup
- Good documentation with JSDoc comments

**Areas for Improvement:**
- Aggressive console removal in production build may hinder debugging
- npm security vulnerabilities need investigation
- No error boundary implementation (acceptable for scaffolding)

### Refactoring Performed

No refactoring performed during this review. The code structure is appropriate for a scaffolding story.

### Compliance Check

- **Coding Standards:** ✓ PASS - Clean code, proper TypeScript usage, good documentation
- **Project Structure:** ✓ PASS - Follows architecture spec with Frontend/ directory structure
- **Testing Strategy:** ✓ PASS - Vitest + React Testing Library as specified, tests co-located
- **All ACs Met:** ✓ PASS - All 5 acceptance criteria fully satisfied

### Requirements Traceability

**AC1: React project in Frontend/ with TypeScript**
- **Test Coverage:** TypeScript compilation validation
- **Status:** ✓ COVERED

**AC2: Vite configured with App_Plugins output**
- **Test Coverage:** Build output verification
- **Status:** ✓ COVERED

**AC3: Basic React app structure (main.tsx, App.tsx)**
- **Test Coverage:**
  - `renders without crashing` - validates rendering
  - `displays initialization message` - validates content
- **Status:** ✓ COVERED

**AC4: Build process bundles and places assets correctly**
- **Test Coverage:** Build execution + bundle size validation (45.40 KB gzipped)
- **Status:** ✓ COVERED (EXCEEDS target by 69.7%)

**AC5: Basic test with Vitest and React Testing Library**
- **Test Coverage:** 2 passing tests
- **Status:** ✓ COVERED

**Coverage Summary:** All 5 ACs fully covered with appropriate validation.

### Test Architecture Assessment

**Test Level Appropriateness:** ✓ EXCELLENT
- Pure unit tests are perfect for component scaffolding
- Integration tests can be deferred to stories with real functionality
- Test configuration enables easy expansion

**Test Design Quality:** ✓ GOOD
- Follows React Testing Library best practices (test user-visible behavior)
- Clear, descriptive test names
- Proper use of `screen` queries
- Tests are focused and maintainable

**Test Coverage:** ✓ ADEQUATE for scaffolding
- 2 tests for simple display component is appropriate
- Happy path fully covered
- No edge cases needed for this simple component

**Test Configuration:** ✓ EXCELLENT
- Vitest properly configured with jsdom environment
- Test globals enabled for clean test syntax
- Setup file correctly imports jest-dom matchers
- CSS processing enabled
- Fast execution (2 tests in 30-32ms)

### Improvements Checklist

**Immediate (Medium Priority):**
- [ ] Modify Vite terser config to preserve `console.error` and `console.warn` for production debugging while still removing `console.log` and `console.debug`
- [ ] Investigate npm security vulnerabilities: run `npm audit` and address moderate severity issues

**Future (Low Priority):**
- [ ] Add React Error Boundary component when building real features
- [ ] Consider adding CSS/styling framework in next frontend story
- [ ] Add integration tests for build pipeline when multiple components exist
- [ ] Consider adding build size budgets to CI/CD pipeline

### Security Review

**Status: CONCERNS** - Dependencies need security audit

- ⚠️ 5 moderate severity npm vulnerabilities detected (need investigation)
- ✓ No hardcoded secrets or credentials
- ✓ Environment variables properly externalized in .env.local
- ✓ React provides built-in XSS protection
- ✓ Sourcemaps enabled for debugging (acceptable for internal backoffice tool)

**Recommendation:** Run `npm audit` to review specific vulnerabilities and determine if upgrades or patches are needed before production deployment.

### Performance Considerations

**Status: EXCELLENT** - Performance exceeds expectations

- ✓ Bundle size: **45.40 KB gzipped** (target: < 150KB)
  - **69.7% under target** - outstanding optimization
- ✓ Build time: 2-3 seconds (TypeScript + Vite) - excellent
- ✓ Test execution: 30ms for 2 tests - fast
- ✓ Tree-shaking enabled via ES modules
- ✓ Modern browser target (ES2020) enables smaller bundles
- ⚠️ Console removal optimizes size but may hide production errors

**Performance Achievement:** The 45.40 KB gzipped bundle is exceptional for a React application, demonstrating excellent optimization practices.

### Non-Functional Requirements Summary

- **Security:** CONCERNS - Dependencies need audit; build security is good
- **Performance:** PASS (EXCELLENT) - Bundle size significantly under target
- **Reliability:** CONCERNS - Console removal may hide production errors
- **Maintainability:** PASS - Excellent code quality, TypeScript strict mode, clear structure

### Files Modified During Review

None - No refactoring was required.

### Gate Status

**Gate: CONCERNS** → `docs/qa/gates/1.2-frontend-react-application-setup.yml`

**Quality Score: 80/100**

**Top Issues:**
1. **MEDIUM - Console Removal:** Terser config drops all console statements including errors/warnings
2. **MEDIUM - Security Vulnerabilities:** 5 moderate severity npm vulnerabilities need investigation

**Rationale:** The implementation is excellent for a scaffolding story with outstanding bundle optimization and solid engineering practices. The concerns are non-blocking but should be addressed to ensure production readiness and proper debugging capabilities.

### Recommended Status

**✓ Ready for Done** (with awareness of improvements listed above)

The story successfully establishes a robust frontend foundation. The identified concerns are minor and don't block progression, but teams should address them before production deployment. The exceptional bundle size optimization and clean code structure provide an excellent foundation for future frontend development.

**Advisory Notes:**
1. Consider modifying the terser config to this approach for better production debugging:
   ```javascript
   terserOptions: {
     compress: {
       drop_console: false,
       pure_funcs: ['console.log', 'console.debug']
     }
   }
   ```
   This preserves error/warn logs while removing debug output.

2. Review npm vulnerabilities with `npm audit` and assess risk before production deployment.
