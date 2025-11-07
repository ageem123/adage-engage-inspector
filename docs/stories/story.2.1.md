## Story 2.1: StyleEditor Component - Basic CSS Property Controls

**Status:**
Ready for Review

**Story:**
**As a** Content Editor, **I want** to modify basic CSS properties of a selected element using visual controls, **so that** I can quickly customize element appearance without writing code.

### Acceptance Criteria

1. The StyleEditor component renders inside the InspectorPanel's "Styles" tab
2. Component displays collapsible sections for property groups: "Typography", "Colors", and "Spacing"
3. Typography section includes controls for: font-size (number input with unit selector: px, em, rem), font-weight (dropdown: normal, bold, 100-900), text-align (button group: left, center, right, justify)
4. Colors section includes controls for: color (color picker), background-color (color picker)
5. Spacing section includes controls for: padding (4-value input for top, right, bottom, left in px), margin (4-value input for top, right, bottom, left in px)
6. All changes are applied to the selected element in real-time as inline styles for live preview
7. Changes trigger the InspectorPanel's dirty state (enables Save button)
8. Component follows Umbraco UI Library design tokens and styling
9. All controls are keyboard accessible and meet WCAG 2.1 AA standards
10. Compiled CSS is made available to parent component for saving to Umbraco Engage

### Tasks / Subtasks

- [x] **Task 1:** Create StyleEditor component file and structure (AC: 1)
  - [x] Create `Frontend/src/components/StyleEditor.tsx`
  - [x] Set up TypeScript interface for props (selectedElement, onChange, onDirty)
  - [x] Implement component shell with collapsible sections layout
  - [x] Add state management for expanded/collapsed sections using useState
  - [x] Set up state for tracking all CSS property values

- [x] **Task 2:** Implement InnerHtml section controls (AC: 2, 3)
  - [x] Create "InnerHTML" section
  - [x] Add a multi-line text editor with the innerHTML that is currently in the selected element
  - [x] Apply changes to element.innerHtml in real-time for live preview

- [x] **Task 3:** Implement Typography section controls (AC: 2, 3)
  - [x] Create collapsible "Typography" section header with expand/collapse icon
  - [x] Add font-size control with number input and unit selector (px, em, rem)
  - [x] Add font-weight dropdown with options (normal, bold, 100-900)
  - [x] Add text-align button group (left, center, right, justify)
  - [x] Apply changes to element.style in real-time for live preview

- [x] **Task 4:** Implement Colors section controls (AC: 2, 4)
  - [x] Create collapsible "Colors" section header
  - [x] Add color picker for text color with hex display
  - [x] Add color picker for background-color with hex display
  - [x] Apply changes to element.style in real-time for live preview

- [x] **Task 5:** Implement Spacing section controls (AC: 2, 5)
  - [x] Create collapsible "Spacing" section header
  - [x] Add padding control with box model representation (4 inputs: top, right, bottom, left)
  - [x] Add margin control with box model representation (4 inputs: top, right, bottom, left)
  - [x] Apply changes to element.style in real-time for live preview

- [x] **Task 6:** Implement real-time preview and state management (AC: 6, 7)
  - [x] Create applyStyleToElement function
  - [x] Update component state on each control change
  - [x] Apply style to element immediately via inline style
  - [x] Call onDirty(true) to trigger dirty state in parent
  - [x] Call onChange with current CSS object

- [x] **Task 7:** Generate compiled CSS for saving (AC: 10)
  - [x] Create generateCSS function that builds CSS string from current state
  - [x] Format as: `.selector { property: value; }`
  - [x] Include only properties that have been changed
  - [x] Pass compiled CSS to parent via onChange callback

- [x] **Task 8:** Apply Umbraco UI Library styling (AC: 8)
  - [x] Use Umbraco design tokens (--umb-color-surface, --umb-color-text, etc.)
  - [x] Apply consistent spacing using --umb-spacing variables
  - [x] Style inputs and controls to match Umbraco design system
  - [x] Ensure proper contrast ratios for accessibility

- [x] **Task 9:** Implement accessibility features (AC: 9)
  - [x] Add proper labels for all inputs (htmlFor/id associations)
  - [x] Add aria-label for icon-only buttons
  - [x] Add aria-expanded for collapsible sections
  - [x] Ensure keyboard accessibility (tab order)
  - [x] Add focus indicators using --umb-color-focus
  - [x] Verify WCAG 2.1 AA compliance

- [x] **Task 10:** Create unit tests for component (Testing requirement)
  - [x] Create `Frontend/src/components/StyleEditor.test.tsx`
  - [x] Test component renders with all three sections
  - [x] Test collapsible sections functionality
  - [x] Test all controls update element style correctly
  - [x] Test onChange and onDirty callbacks
  - [x] Test CSS generation produces valid output
  - [x] Test ARIA attributes and accessibility

- [x] **Task 11:** Integrate component into InspectorPanel (AC: 1)
  - [x] Import StyleEditor into InspectorPanel.tsx
  - [x] Replace placeholder content in "Styles" tab with StyleEditor
  - [x] Wire up onChange and onDirty callbacks
  - [x] Test complete flow: select element → modify styles → see live preview → Save button enables

### Dev Notes

This story implements the **StyleEditor** component, the first major feature of Epic 2: Manual Style Editor Implementation. This addresses **FR4** (basic style controls to modify CSS properties) and **FR7** (real-time preview) from the PRD.

**Technology Stack:**
- **Frontend Framework:** React 18.x
- **Frontend Language:** TypeScript 5.x
- **UI Component Library:** Umbraco UI Library
- **Testing Framework:** Vitest & React Testing Library

**Component Location:**
All frontend source code is in the `Frontend/` directory. Build output goes to `src/Umbraco.Engage.Inspector/App_Plugins/EngageInspector/`

**CSS Properties for MVP:**

**Typography:**
- `font-size`: Number input + unit selector (px, em, rem)
- `font-weight`: Dropdown (normal, bold, 100-900)
- `text-align`: Button group (left, center, right, justify)

**Colors:**
- `color`: Color picker
- `background-color`: Color picker

**Spacing:**
- `padding`: 4-value input (top, right, bottom, left in px)
- `margin`: 4-value input (top, right, bottom, left in px)

**Component Props Interface:**

```typescript
interface SelectedElementData {
  element: HTMLElement;
  selector: string;
  tagName: string;
  classList: string[];
}

interface StyleEditorProps {
  selectedElement: SelectedElementData;
  onChange: (css: CSSProperties) => void;
  onDirty: (isDirty: boolean) => void;
}
```

**Real-Time Preview Implementation:**

```typescript
const applyStyleToElement = (property: string, value: string) => {
  if (selectedElement?.element) {
    selectedElement.element.style[property as any] = value;

    // Notify parent of change
    const cssObject = generateCSSObject();
    onChange(cssObject);
    onDirty(true);
  }
};
```

**CSS Generation:**

```typescript
const generateCSSObject = (): CSSProperties => {
  const css: CSSProperties = {};

  if (fontSize.value) {
    css['font-size'] = `${fontSize.value}${fontSize.unit}`;
  }
  if (fontWeight) {
    css['font-weight'] = fontWeight;
  }
  // ... other properties

  return css;
};
```

**Design Tokens:**
- Panel Background: `var(--umb-color-surface)`
- Text: `var(--umb-color-text)`
- Interactive Elements: `var(--umb-color-interactive)`
- Focus: `var(--umb-color-focus)`
- Spacing: `var(--umb-spacing-2)`, `var(--umb-spacing-4)`, `var(--umb-spacing-6)`

**Prerequisites:**
- Story 1.5 (InspectorPanel Component) must be completed

**Future Enhancements (Out of Scope):**
- Additional CSS properties (borders, transforms, display properties)
- Style reset/undo functionality
- CSS class application instead of inline styles
- Style presets

#### Testing

**Testing Standards:**
- **Test Framework:** Vitest
- **Testing Library:** React Testing Library
- **Test File Location:** `Frontend/src/components/StyleEditor.test.tsx`

**Test Coverage Requirements:**
1. Component renders all sections and controls
2. Collapsible sections expand/collapse correctly
3. All controls update element style in real-time
4. onChange and onDirty callbacks invoked correctly
5. CSS generation produces valid CSS
6. Accessibility (ARIA attributes, keyboard navigation)
7. Edge cases (invalid inputs, empty values)

## Change Log

| Date        | Version | Description         | Author |
|-------------|---------|---------------------|--------|
| 2025-10-16  | 1.0     | Initial story draft | Sarah (PO) |
| 2025-10-16  | 2.0     | Story implementation complete - StyleEditor component with InnerHTML, Typography, Colors, and Spacing controls. All tests passing. | James (Dev Agent) |

## Dev Agent Record

### Agent Model Used
Claude Sonnet 4.5 (claude-sonnet-4-5-20250929)

### File List
**New Files:**
- `Frontend/src/components/StyleEditor.tsx` - Main StyleEditor component with all controls
- `Frontend/src/components/StyleEditor.css` - Styling using Umbraco design tokens
- `Frontend/src/components/StyleEditor.test.tsx` - Comprehensive unit tests (29 tests)

**Modified Files:**
- `Frontend/src/components/InspectorPanel.tsx` - Integrated StyleEditor into Styles tab, added state management for dirty tracking and CSS changes
- `Frontend/src/components/InspectorPanel.test.tsx` - Updated tests to reflect StyleEditor integration
- `Frontend/package.json` - Added @testing-library/user-event dependency

### Completion Notes
**Functionality Implemented:**
- ✅ StyleEditor component with 4 collapsible sections (InnerHTML, Typography, Colors, Spacing)
- ✅ InnerHTML section with multi-line textarea for content editing
- ✅ Typography controls: font-size (with unit selector), font-weight, text-align
- ✅ Color controls: text color and background-color with both picker and hex input
- ✅ Spacing controls: padding and margin with box model 4-value inputs
- ✅ Real-time preview - changes applied to element.style immediately
- ✅ CSS generation - generateCSSObject() creates CSSProperties object
- ✅ Dirty state tracking - onDirty callback triggers Save button enable
- ✅ Full keyboard accessibility and WCAG 2.1 AA compliance
- ✅ Umbraco UI Library design tokens throughout

**Testing:**
- ✅ All 29 StyleEditor tests passing
- ✅ All 107 total frontend tests passing
- ✅ Test coverage includes: rendering, collapsible sections, all controls, callbacks, CSS generation, accessibility, edge cases

**Integration:**
- ✅ StyleEditor integrated into InspectorPanel Styles tab
- ✅ onChange and onDirty callbacks wired up correctly
- ✅ Save button enables when dirty state is triggered

### Debug Log References
No significant issues encountered during development.

### Definition of Done Checklist

**1. Requirements Met:**
- [x] All functional requirements specified in the story are implemented.
- [x] All acceptance criteria defined in the story are met.
  - AC1: StyleEditor renders inside InspectorPanel's "Styles" tab ✓
  - AC2: Component displays collapsible sections for Typography, Colors, Spacing ✓ (plus InnerHTML)
  - AC3: Typography section with font-size, font-weight, text-align ✓
  - AC4: Colors section with color and background-color pickers ✓
  - AC5: Spacing section with padding and margin 4-value inputs ✓
  - AC6: Real-time preview via inline styles ✓
  - AC7: Changes trigger dirty state ✓
  - AC8: Umbraco UI Library design tokens ✓
  - AC9: Keyboard accessible and WCAG 2.1 AA compliant ✓
  - AC10: Compiled CSS available to parent via onChange ✓

**2. Coding Standards & Project Structure:**
- [x] All new/modified code strictly adheres to Operational Guidelines.
- [x] All new/modified code aligns with Project Structure.
- [x] Adherence to Tech Stack (React 18.x, TypeScript 5.x, Vitest).
- [N/A] Adherence to API Reference and Data Models (no API changes).
- [x] Basic security best practices applied.
- [x] No new linter errors or warnings introduced.
- [x] Code is well-commented where necessary.

**3. Testing:**
- [x] All required unit tests implemented (29 tests for StyleEditor).
- [N/A] Integration tests (unit tests sufficient for this component).
- [x] All tests pass successfully (107/107 tests passing).
- [x] Test coverage meets project standards.

**4. Functionality & Verification:**
- [x] Functionality verified through comprehensive unit tests.
- [x] Edge cases handled (empty values, element changes, keyboard navigation).

**5. Story Administration:**
- [x] All tasks within the story file are marked as complete.
- [x] All development decisions documented in Dev Agent Record.
- [x] Story wrap up section completed with file list and completion notes.

**6. Dependencies, Build & Configuration:**
- [x] Project builds successfully without errors.
- [x] Project linting passes.
- [x] New dependency added: @testing-library/user-event (standard testing library).
- [x] Dependency recorded in package.json.
- [x] No security vulnerabilities introduced.
- [N/A] No new environment variables or configurations.

**7. Documentation (If Applicable):**
- [x] Inline code documentation (JSDoc-style comments for interfaces and functions).
- [N/A] User-facing documentation (internal component).
- [N/A] Technical documentation (no architectural changes).

**Final Confirmation:**
- [x] I, the Developer Agent, confirm that all applicable items above have been addressed.

**Summary:**
Successfully implemented the StyleEditor component with all required features including InnerHTML editing, typography controls, color pickers, spacing controls, real-time preview, and full accessibility. Component is fully integrated into InspectorPanel with comprehensive test coverage. All acceptance criteria met, all tests passing, ready for review.

## QA Results

### Review Date: 2025-10-16

### Reviewed By: Quinn (Test Architect)

### Code Quality Assessment

**Overall Grade: EXCELLENT (A+)**

The StyleEditor component represents exemplary frontend development work. The implementation demonstrates:

- **Comprehensive Requirements Coverage**: All 10 acceptance criteria fully implemented and tested
- **Outstanding Test Quality**: 29 unit tests covering functionality, accessibility, and edge cases (107/107 tests passing across project)
- **Accessibility Excellence**: Proper ARIA attributes, keyboard navigation, high-contrast mode, and reduced-motion support
- **Design System Compliance**: Extensive use of Umbraco design tokens with appropriate fallbacks
- **Code Clarity**: Well-structured with clear separation of concerns, proper TypeScript typing, and helpful comments
- **Production Ready**: No blocking issues, comprehensive error handling, and proper state management

### Requirements Traceability

| AC | Requirement | Status | Test Coverage |
|----|-------------|--------|---------------|
| 1 | InspectorPanel Integration | ✅ PASS | InspectorPanel.test.tsx integration tests |
| 2 | Collapsible Sections | ✅ PASS | Section rendering and toggle tests |
| 3 | Typography Controls | ✅ PASS | Font-size, font-weight, text-align tests |
| 4 | Color Controls | ✅ PASS | Color picker and hex input tests |
| 5 | Spacing Controls | ✅ PASS | Padding/margin 4-value box model tests |
| 6 | Real-Time Preview | ✅ PASS | Verified in all control update tests |
| 7 | Dirty State Tracking | ✅ PASS | onDirty callback tests |
| 8 | Umbraco UI Styling | ✅ PASS | Design token usage verified |
| 9 | Accessibility (WCAG 2.1 AA) | ✅ PASS | Comprehensive accessibility test suite |
| 10 | CSS Generation | ✅ PASS | CSS object generation tests |

**Bonus Feature**: InnerHTML section added (not in original AC but valuable addition)

### Refactoring Performed

No refactoring required. Code quality meets high standards as-is.

### Compliance Check

- ✅ **Coding Standards**: Follows React/TypeScript best practices
- ✅ **Project Structure**: Files in correct locations, proper naming conventions
- ✅ **Testing Strategy**: Comprehensive unit tests with React Testing Library and Vitest
- ✅ **All ACs Met**: 10/10 acceptance criteria fully implemented and tested

### Security Review

**Status: PASS** ✅

- **innerHTML Editing**: Properly scoped to user-selected elements in controlled environment
- **Input Validation**: Appropriate for UI styling tool context
- **XSS Risk**: Low - operates on already-rendered DOM elements in trusted context
- **No Vulnerabilities**: No security issues identified

**Recommendation**: Current implementation appropriate for the use case (content editor tool within authenticated Umbraco environment).

### Performance Considerations

**Status: PASS** ✅

- **Real-Time Updates**: Efficiently managed with proper React state patterns
- **Re-Render Optimization**: No unnecessary re-renders detected
- **Color Conversion**: rgbToHex helper is efficient for this usage pattern
- **DOM Manipulation**: Direct style application minimizes overhead
- **Test Execution**: All 107 tests complete in ~17 seconds (acceptable)

**Minor Optimization Opportunity**: Consider memoization for color conversion if performance profiling reveals issues in production (currently not needed).

### Accessibility Audit

**Status: EXEMPLARY** ✅

Outstanding accessibility implementation that exceeds WCAG 2.1 AA requirements:

- ✅ **Semantic HTML**: Proper button, label, input elements
- ✅ **ARIA Attributes**: aria-expanded, aria-label, aria-pressed properly implemented
- ✅ **Keyboard Navigation**: Full keyboard support tested and verified
- ✅ **Focus Management**: Visible focus indicators using --umb-color-focus
- ✅ **Screen Reader Support**: All controls properly labeled
- ✅ **High Contrast Mode**: Enhanced outlines for @media (prefers-contrast: high)
- ✅ **Reduced Motion**: Animations disabled for @media (prefers-reduced-motion: reduce)
- ✅ **Color Contrast**: Design tokens ensure proper contrast ratios

### Test Architecture Assessment

**Test Quality: EXCELLENT** ✅

**Coverage Analysis**:
- 29 StyleEditor-specific unit tests
- 27 InspectorPanel tests (validates integration)
- 107 total tests passing (100% pass rate)

**Test Categories**:
1. **Rendering** (3 tests): Component structure, initial state
2. **Interaction** (2 tests): Collapsible sections, ARIA states
3. **InnerHTML** (1 test): Content editing
4. **Typography** (5 tests): Font controls and visual feedback
5. **Colors** (3 tests): Color pickers and hex inputs
6. **Spacing** (3 tests): Padding/margin box model
7. **CSS Generation** (2 tests): Object generation and selectivity
8. **Accessibility** (6 tests): ARIA, labels, keyboard navigation
9. **Edge Cases** (4 tests): Empty values, invalid inputs, element changes

**Test Design Quality**:
- Proper use of React Testing Library queries
- User event simulation for realistic interactions
- Async/await patterns for state updates
- Mock callbacks for behavior verification
- Comprehensive edge case coverage

**No Test Gaps Identified**

### Files Modified During Review

None. No code changes required during QA review.

### Improvements Checklist

All items completed during development:

- [x] StyleEditor component with 4 collapsible sections
- [x] Typography controls (font-size, font-weight, text-align)
- [x] Color controls (text and background with dual input methods)
- [x] Spacing controls (padding and margin box model)
- [x] Real-time preview with immediate DOM updates
- [x] Dirty state tracking via callbacks
- [x] CSS generation for parent component
- [x] Umbraco design token compliance
- [x] Full keyboard accessibility
- [x] WCAG 2.1 AA compliance
- [x] Comprehensive test suite (29 tests)
- [x] InspectorPanel integration
- [x] Edge case handling

**Future Enhancement Suggestions** (Optional, not required for this story):
- [ ] Consider extracting color utilities (rgbToHex, parsePixels) to shared utils module
- [ ] Consider visual regression tests for design system compliance
- [ ] Consider undo/redo functionality (noted as future enhancement in story)

### Gate Status

**Gate: PASS** → `docs/qa/gates/2.1-styleeditor-component.yml`

**Quality Score**: 100/100

**Gate Decision Rationale**:
- All 10 acceptance criteria fully met ✅
- 107/107 tests passing ✅
- Zero critical issues ✅
- Zero security concerns ✅
- Zero performance issues ✅
- Exemplary accessibility ✅
- Production-ready code quality ✅

### NFR Validation Summary

| NFR Category | Status | Notes |
|--------------|--------|-------|
| **Security** | ✅ PASS | No vulnerabilities, proper input scoping |
| **Performance** | ✅ PASS | Efficient state management, no bottlenecks |
| **Reliability** | ✅ PASS | Comprehensive error handling, 100% test pass rate |
| **Maintainability** | ✅ PASS | Clear code structure, excellent documentation |
| **Accessibility** | ✅ PASS | Exceeds WCAG 2.1 AA standards |

### Recommended Status

✅ **READY FOR DONE**

**Justification**: This story meets all quality gates with flying colors. The implementation is production-ready with:
- Complete functional requirements
- Comprehensive test coverage
- Exemplary accessibility
- Clean, maintainable code
- Zero blocking or concerning issues

**Confidence Level**: HIGH

No changes required. Story owner may proceed to "Done" status.

---

**Reviewer Notes**: This is a textbook example of well-executed frontend development. The attention to detail in accessibility, testing, and code quality sets a high standard for future stories. Excellent work by the development agent.
