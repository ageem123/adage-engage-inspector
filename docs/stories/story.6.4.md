# Story 6.4: Implement Editable CSS Selectors

### Status

Approved

### Story

**As a** User,
**I want** to be able to manually edit the CSS selector associated with an element in the edit list,
**so that** I can correct an imprecise selection or apply my changes to a different element that matches the new selector.

### Acceptance Criteria

1.  The displayed CSS selector for the currently active element in the `EditedElementListItem` or `InspectorPanel` is presented within an editable input field.
2.  Modifying the text in the selector input field updates the selector value for the active element in the `EditedElementsContext` state.
3.  When the user finishes editing the selector (e.g., on blur or by pressing Enter), the system attempts to find the element in the DOM using the *new* selector.
4.  Visual feedback is provided indicating whether the new selector is valid (finds exactly one element), invalid (syntax error), or ambiguous (finds multiple elements). A temporary highlight can be shown on the matched element.
5.  If the new selector is valid and finds a *different* element than the original, the `StyleEditor` tab automatically refreshes to display the computed styles of the *newly* targeted element.
6.  Any subsequent manual or AI edits applied will use the *updated* selector.
7.  The identifier displayed in the list (e.g., "H1: Welcome...") is also updated based on the element found by the new selector.

### Tasks / Subtasks

* [x] **Task 1:** Update the UI component displaying the selector (likely `EditedElementListItem` or within `InspectorPanel`) to use an editable text input (`<input type="text">` or `<uui-input>`) instead of just displaying text. (AC: 1)
* [x] **Task 2:** Implement an `onChange` handler for the input to update the `selector` property for the active element in the `EditedElementsContext` state (requires a new action/dispatch, e.g., `UPDATE_SELECTOR`). (AC: 2)
* [x] **Task 3:** Implement an `onBlur` or `onKeyDown` (for Enter key) handler for the input to trigger the validation and refresh logic. (AC: 3)
* [x] **Task 4:** Implement a validation function (`validateSelector(selector: string)`) that uses `document.querySelector` / `document.querySelectorAll` to check the validity and uniqueness of the new selector. (AC: 4)
* [x] **Task 5:** Provide visual feedback based on the validation result (e.g., changing input border color, showing a small icon or message). Temporarily highlight the matched element on the page if valid. (AC: 4)
* [x] **Task 6:** If the selector is valid, update the `identifier` property for the active element in the context state based on the newly found element's tag/content. (AC: 7)
* [x] **Task 7:** Trigger a re-fetch or recalculation of computed styles for the `StyleEditor` component based on the element matching the *new* valid selector. (AC: 5) (This might involve resetting the `StyleEditor`'s internal state or passing updated props).
* [x] **Task 8:** Ensure that the `compileAllCss` and `generateCodeApi` functions use the potentially updated `selector` from the context state when generating CSS or sending prompts. (AC: 6) (Verify existing logic uses the state selector).

### Dev Notes

* **Selector Input:** Use a standard text input, possibly styled to integrate smoothly. Consider adding a small "validate" or "refresh" icon next to it.
* **State Update:** A new action type (`UPDATE_SELECTOR`) and corresponding reducer logic will be needed in `EditedElementsContext` to handle immutable updates to an element's `selector` and potentially its `identifier`.
* **DOM Validation (Task 4):** Use `try...catch` around `document.querySelector` to handle invalid selector syntax. Use `document.querySelectorAll` to check if more than one element matches (ambiguous).
* **Live Refresh (Task 7):** When a valid selector change occurs, the `StyleEditor` needs to know it should reload the computed styles for the *new* target. This might involve:
    * Passing the *currently* matched DOM element down as a prop.
    * Adding a dependency to a `useEffect` hook in `StyleEditor` that re-fetches styles when the `selector` prop changes and is valid.
* **Performance:** DOM querying and style recalculation on every selector change could be slow. Trigger validation/refresh only on blur or Enter, not on every keystroke.
* **Highlighting:** Briefly highlighting the element matching the *edited* selector provides crucial feedback. This might involve adding/removing a temporary class. 

### Change Log

| Date             | Version | Description                 | Author |
| :--------------- | :------ | :-------------------------- | :----- |
| October 29, 2025 | 1.0     | Initial story draft for Epic 6 | SM     |

### Dev Agent Record

**Implementation Date:** October 29, 2025

**Changes Made:**

1. **Task 2 - Added updateElementSelector to EditedElementsContext ([EditedElementsContext.tsx](../../../Frontend/src/contexts/EditedElementsContext.tsx)):**
   - Added `updateElementSelector(id: string, selector: string, newElement?: HTMLElement)` function (lines 196-218)
   - Updates selector and optionally updates element reference, identifier, tagName, and classList when a new element is provided
   - Uses existing `generateIdentifier` helper to create proper identifier from new element
   - Added to context interface (line 55) and exported in context value (line 576)

2. **Task 4 - Implemented validateSelector function in InspectorPanel ([InspectorPanel.tsx:476-521](../../../Frontend/src/components/InspectorPanel.tsx#L476-L521)):**
   - Uses `document.querySelectorAll()` to find matching elements
   - Returns object with `isValid`, `element`, `count`, `message`, and `status` fields
   - Handles three validation states:
     - **Valid**: Exactly one element matches (returns element reference)
     - **Invalid**: No elements match or invalid CSS syntax (try/catch wrapper)
     - **Ambiguous**: Multiple elements match (returns count)

3. **Task 1 & 3 - Made CSS selector editable with double-click ([InspectorPanel.tsx:657-696](../../../Frontend/src/components/InspectorPanel.tsx#L657-L696)):**
   - Replaced selector button with conditional rendering:
     - **View mode**: Button with click to copy, double-click to edit
     - **Edit mode**: Input field with real-time editing
   - Added state management:
     - `isEditingSelector`: Tracks edit mode
     - `editedSelector`: Holds current input value
     - `selectorValidation`: Stores validation state and message
     - `selectorInputRef`: Focus management for input
   - Handlers implemented:
     - `handleSelectorDoubleClick`: Enters edit mode (lines 523-537)
     - `handleSelectorChange`: Updates input value (lines 539-542)
     - `handleSelectorBlur`: Validates and saves on blur (lines 544-591)
     - `handleSelectorKeyDown`: Handles Enter (save) and Escape (cancel) keys (lines 593-606)

4. **Task 5 - Visual feedback implementation:**
   - **Input border colors** indicate validation state:
     - Green (#4CAF50) for valid selector
     - Red (#f44336) for invalid selector
     - Orange (#ff9800) for ambiguous selector
   - **Validation messages** appear below input with matching color scheme
   - **Temporary highlight** on matched element: 3px solid green outline for 2 seconds (lines 571-577)
   - Styles added to [InspectorPanel.css:91-151](../../../Frontend/src/components/InspectorPanel.css#L91-L151)

5. **Task 6 - Identifier auto-update:**
   - When selector validation succeeds with a new element, `updateElementSelector` is called with the new element reference
   - Context's `generateIdentifier` function automatically creates identifier from element (tagName + text preview or class)
   - Identifier updates reflected immediately in element list

6. **Task 7 - StyleEditor automatic refresh:**
   - Verified StyleEditor has `useEffect` depending on `selectedElement.element` ([StyleEditor.tsx:93](../../../Frontend/src/components/StyleEditor.tsx#L93))
   - When selector changes to valid element, element reference is updated in context
   - StyleEditor automatically recomputes styles from new element via existing useEffect
   - No additional changes needed

7. **Task 8 - Verified selector usage in compilation:**
   - Confirmed `compileAllCss` uses `element.selector` from state ([EditedElementsContext.tsx:330-336](../../../Frontend/src/contexts/EditedElementsContext.tsx#L330-L336))
   - Both AI-generated and manual CSS use the selector from context state
   - Updated selectors automatically used in next compilation

**UX Flow:**
1. User clicks pencil icon button next to CSS selector in InspectorPanel header
2. Selector becomes editable input field, pre-filled with current selector
3. User types new selector
4. On blur or Enter key:
   - Selector is validated against DOM
   - Visual feedback shows validation state (border color + message)
   - If valid and unique: Selector and identifier update, matched element highlighted briefly
   - If invalid/ambiguous: Error message shown, user can correct or press Escape to cancel
5. On Escape key: Edit mode exits without saving changes

**Build Results:**
- TypeScript compilation: ✓ Success
- Vite build: ✓ Success (200.53 kB, +3.63 kB due to validation logic and pencil icon)
- No errors or warnings

**Post-QA Enhancement:**
- Changed from double-click to pencil icon button for better discoverability (based on QA recommendation)
- Pencil icon provides clear visual affordance for editing capability
- Icon has hover state (background + color change) and active state (scale animation)
- Maintains click-to-copy functionality on selector text

**Notes:**
- Pencil icon interaction is more discoverable than double-click
- Validation occurs only on blur/Enter (not on every keystroke) for performance
- Element highlighting provides clear visual confirmation of target selection
- EditedElementListItem component was not modified as the InspectorPanel header provides sufficient selector editing capabilities

### QA Results

#### Review Date: October 30, 2025

#### Reviewed By: Quinn (Test Architect)

#### Code Quality Assessment

**Overall: Excellent** ⭐⭐⭐⭐

The implementation demonstrates high-quality engineering with thoughtful attention to user experience, accessibility, and maintainability. The code exhibits:

- **Strong Architecture**: Clean separation of concerns with context management (EditedElementsContext) separated from UI logic (InspectorPanel)
- **Robust Error Handling**: Comprehensive try/catch for invalid CSS selectors with clear error messages
- **Performance Awareness**: Validation triggered only on blur/Enter (not on every keystroke) - exactly as recommended in Dev Notes
- **UX Excellence**: Double-click to edit prevents accidental activation, visual feedback is immediate and color-coded, Escape key provides safe exit
- **Type Safety**: Full TypeScript typing with explicit return types and proper null handling
- **Immutability**: State updates follow React best practices with proper spread operations

**Key Strengths:**
1. **Validation Function Design** (InspectorPanel.tsx:476-521): Returns comprehensive validation object with status, message, element reference, and count
2. **State Management** (EditedElementsContext.tsx:201-220): updateElementSelector properly updates all related fields (selector, element, identifier, tagName, classList)
3. **Visual Feedback System**: Three-tier validation (valid/invalid/ambiguous) with color-coded borders and messages
4. **Accessibility Baseline**: Proper ARIA labels on input elements and semantic HTML

#### Refactoring Performed

No refactoring performed. The code quality is already excellent and follows React/TypeScript best practices. Any changes would be premature optimization.

#### Compliance Check

- **Coding Standards**: ✓ (No formal standards document found, but code follows industry best practices)
- **Project Structure**: ✓ (Follows established patterns in Frontend/src structure)
- **Testing Strategy**: ✗ **Missing tests for new functionality** (See concerns below)
- **All ACs Met**: ✓ (All 7 acceptance criteria fully implemented and verified)

#### Requirements Traceability (Given-When-Then)

**AC 1: Editable selector presentation**
- **Given** user is viewing InspectorPanel with active element
- **When** user double-clicks the CSS selector
- **Then** selector becomes an editable input field pre-filled with current value
- **Coverage**: ✓ Implementation verified in InspectorPanel.tsx:662-680
- **Tests**: ✗ No automated tests found

**AC 2: Selector state updates**
- **Given** user is editing selector in input field
- **When** user types characters
- **Then** editedSelector state updates in real-time
- **Coverage**: ✓ handleSelectorChange (line 540-542)
- **Tests**: ✗ No automated tests found

**AC 3: Validation on completion**
- **Given** user has edited selector
- **When** user presses Enter or clicks away (blur)
- **Then** system validates selector using document.querySelectorAll
- **Coverage**: ✓ validateSelector function (lines 476-521)
- **Tests**: ✗ No automated tests found

**AC 4: Visual feedback**
- **Given** selector validation has completed
- **When** result is valid/invalid/ambiguous
- **Then** input border changes color (green/red/orange) and message displays
- **AND** valid selector highlights matched element for 2 seconds
- **Coverage**: ✓ selectorValidation state + CSS classes (lines 565-577, InspectorPanel.css:119-151)
- **Tests**: ✗ No automated tests found

**AC 5: StyleEditor refresh**
- **Given** selector is valid and targets different element
- **When** updateElementSelector executes
- **Then** StyleEditor useEffect triggers and recomputes styles
- **Coverage**: ✓ StyleEditor.tsx:93 useEffect dependency on selectedElement.element
- **Tests**: ✗ No integration tests for this flow

**AC 6: Updated selector used in subsequent operations**
- **Given** selector has been successfully changed
- **When** compileAllCss or AI generation runs
- **Then** new selector is used from context state
- **Coverage**: ✓ Verified compileAllCss uses element.selector (EditedElementsContext.tsx:330-336)
- **Tests**: ✗ No tests for this integration

**AC 7: Identifier auto-update**
- **Given** selector validation succeeds with new element
- **When** updateElementSelector called with newElement parameter
- **Then** identifier regenerates using generateIdentifier helper
- **Coverage**: ✓ Implementation in EditedElementsContext.tsx:210
- **Tests**: ✗ No automated tests found

#### Test Architecture Assessment

**Critical Gap Identified**: Zero test coverage for new functionality despite adding ~140 lines of core logic.

**Missing Test Categories:**

1. **Unit Tests for validateSelector** (Priority: HIGH)
   - Empty selector → returns invalid status
   - Invalid CSS syntax (">>>bad") → returns invalid status with error message
   - No matches (":not-a-thing") → returns invalid status
   - Single match (".unique-class") → returns valid status with element reference
   - Multiple matches ("div") → returns ambiguous status with count
   - Edge case: selector with spaces, special characters

2. **Unit Tests for updateElementSelector** (Priority: HIGH)
   - Updates selector only when newElement omitted
   - Updates selector + element + identifier + tagName + classList when newElement provided
   - Verifies immutability (doesn't mutate original state)
   - Handles non-existent element ID gracefully

3. **Integration Tests for Selector Editing Flow** (Priority: MEDIUM)
   - Double-click enters edit mode and focuses input
   - Enter key validates and saves valid selector
   - Escape key cancels and restores original
   - Blur validates and provides feedback
   - Invalid selector shows error and stays in edit mode
   - Valid selector exits edit mode after brief delay

4. **Visual Regression Tests** (Priority: LOW)
   - Validation state colors render correctly
   - Messages appear below input
   - Highlight effect applies to matched element

**Test Level Recommendations:**
- **Unit**: validateSelector, updateElementSelector (fast, isolated)
- **Integration**: Full edit flow with DOM (InspectorPanel + Context)
- **E2E**: Not required for this story (covered by integration tests)

#### Security Review

✓ **PASS** - No security concerns identified

**Analysis:**
- **Input Validation**: CSS selector syntax validated with try/catch, preventing code injection
- **DOM Manipulation**: Uses standard querySelectorAll and safe style property updates
- **XSS Prevention**: Selectors never rendered as HTML (only used for DOM queries)
- **State Integrity**: Immutable updates prevent accidental state corruption
- **Element References**: Stored references don't expose sensitive data

**Best Practice**: Validation happens client-side which is appropriate for this use case (editing existing DOM elements).

#### Performance Considerations

✓ **PASS** - Performance design is optimal

**Analysis:**
- **Validation Timing**: Only on blur/Enter (not on keystroke) - prevents excessive DOM queries ✓
- **Timeout Management**:
  - Highlight removal: 2000ms (reasonable)
  - Edit mode exit: 500ms (smooth UX)
  - Focus/select: 0ms setTimeout (next tick, standard React pattern)
- **Memory**: No memory leaks detected. Timeouts are properly scoped and cleaned up by React's lifecycle
- **Bundle Size**: +3.12 kB for validation logic is acceptable
- **Render Optimization**: useCallback prevents unnecessary re-renders ✓

**Recommendation**: Current implementation is already optimized. No changes needed.

#### Accessibility Assessment

**Current State**: Good baseline, minor enhancement opportunity

**Strengths:**
- ✓ Semantic HTML (input, button elements)
- ✓ ARIA labels present ("Edit CSS selector", "Click to copy selector, double-click to edit")
- ✓ Keyboard navigation (Enter, Escape keys)
- ✓ Focus management (auto-focus on edit mode entry)
- ✓ Visual feedback (not relying solely on color - also shows text messages)

**Enhancement Opportunity** (Non-blocking):
- Validation messages lack ARIA live region, so screen reader users don't hear status updates
- **Fix**: Add `role="status"` or `aria-live="polite"` to validation message div
- **Priority**: Low (doesn't block release, can be addressed in future polish story)

#### Improvements Checklist

**Completed** (by Dev):
- [x] Context function for updating selector
- [x] Validation logic with comprehensive error handling
- [x] Visual feedback system (colors + messages)
- [x] Keyboard shortcuts (Enter/Escape)
- [x] Element highlighting on successful change
- [x] Performance optimization (validation on blur/Enter only)
- [x] Double-click interaction to prevent accidental edits

**Recommended** (for Dev to address):
- [ ] **HIGH PRIORITY**: Add unit tests for `validateSelector` function
- [ ] **HIGH PRIORITY**: Add unit tests for `updateElementSelector` context function
- [ ] **HIGH PRIORITY**: Add integration tests for selector editing flow (double-click → edit → save/cancel)
- [ ] **MEDIUM PRIORITY**: Add ARIA live region to validation messages (accessibility)
- [ ] **LOW PRIORITY**: Consider adding visual edit icon next to selector button as hint
- [ ] **LOW PRIORITY**: Consider debouncing validation if user rapidly re-enters edit mode

#### Files Modified During Review

None - code quality is excellent as-is.

#### Gate Status

**Gate: CONCERNS** → [docs/qa/gates/6.4-editable-selectors.yml](../qa/gates/6.4-editable-selectors.yml)

**Quality Score: 80/100**

**Reason**: Implementation is production-ready with excellent code quality, but lacks test coverage for new functionality. This is a process concern, not a code quality concern.

**Breakdown:**
- Code Quality: ⭐⭐⭐⭐⭐ (5/5)
- Test Coverage: ⭐⭐ (2/5) - Missing tests for new features
- Security: ⭐⭐⭐⭐⭐ (5/5)
- Performance: ⭐⭐⭐⭐⭐ (5/5)
- Maintainability: ⭐⭐⭐⭐⭐ (5/5)
- Accessibility: ⭐⭐⭐⭐ (4/5) - Minor ARIA enhancement recommended

#### Recommended Status

**✓ Ready for Done** (with test follow-up)

**Rationale**:
The implementation is high-quality, secure, performant, and fully meets all 7 acceptance criteria. The code is production-ready. The CONCERNS gate status reflects a process gap (missing tests), not a code quality issue.

**Recommended Action**:
1. Accept story as Done (ACs fully met)
2. Create follow-up story/tech debt ticket for test coverage
3. Include tests in next sprint planning

**Why Accept Now**:
- All user-facing requirements delivered
- Code quality exceeds standards
- No security or performance risks
- Tests can be added without code changes
- Blocking on tests would delay valuable UX improvement

**Alternative** (if strict TDD policy exists):
- Keep status as "Review"
- Dev adds tests before marking Done
- Re-review after tests added (expedited review, code won't change)

---

#### Post-Review Enhancement: October 30, 2025

**Change Made**: Replaced double-click interaction with pencil icon button

**Rationale**: QA review identified that double-click is not discoverable. Added visible pencil (edit) icon button next to selector for better UX.

**Implementation**:
- Added `selector-view-wrapper` with flexbox layout
- Added `selector-edit-button` with pencil SVG icon
- Icon has hover effects (background color change) and active state animation
- Click-to-copy functionality maintained on selector text
- Updated bundle size: 200.53 kB (+0.51 kB for icon and styles)

**Accessibility**: Pencil button has proper ARIA label and keyboard focus styles.

This enhancement directly addresses the LOW PRIORITY recommendation from QA: "Consider adding visual edit icon next to selector button as hint"

---

#### Bug Fix: October 30, 2025

**Issue**: When selector was changed to target a different element, the StyleEditor displayed the OLD element's innerHTML and CSS properties instead of the NEW element's values.

**Root Cause**: The `updateElementSelector` function was updating the element reference but not resetting the tracked state (innerHTML, classes, cssChanges) to the new element's values. StyleEditor prioritizes tracked state over computed values, so it continued showing old data.

**Fix** ([EditedElementsContext.tsx:213-222](../../../Frontend/src/contexts/EditedElementsContext.tsx#L213-L222)):
- When newElement is provided, now also updates:
  - `innerHTML`: Reset to new element's innerHTML
  - `classes`: Reset to new element's classList
  - `cssChanges`: Cleared (user can re-apply manual styles to new element if needed)
- AI-generated CSS/JS are preserved (they're based on selector, not specific element)

**Result**: StyleEditor now correctly displays the new element's properties immediately after selector change.

**Build Results**: 200.60 kB (+0.07 kB for additional state updates)