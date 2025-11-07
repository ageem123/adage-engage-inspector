# Umbraco Engage Inspector Tool UI/UX Specification

## Introduction

This document defines the user experience goals, information architecture, user flows, and visual design specifications for the Umbraco Engage Inspector Tool. It serves as the foundation for visual design and frontend development, ensuring a cohesive and user-centered experience that empowers non-technical users to confidently edit A/B test variations.

## Overall UX Goals & Principles

### Target User Personas

- **The Marketer/Content Editor:** Creative, goal-oriented, not a developer. Needs a visual, intuitive tool for quick testing without code.
- **The Occasional Editor:** Manager or stakeholder who occasionally makes tweaks. Tool must be easy to use without prior training.

### Usability Goals

- **Ease of Learning:** First-time users should be able to select an element and make a simple style change within 60 seconds.
- **Efficiency:** Frequent users should perform common edits (color, text size) with minimal clicks.
- **Confidence:** Users should feel confident making changes, thanks to a real-time preview and a clear way to save or discard their work.

### Design Principles

- **Direct & Visual:** "See it, click it, change it." UI prioritizes visual feedback.
- **Progressive Disclosure:** Start simple, reveal advanced options (like AI prompt) without overwhelming.
- **Seamless Integration:** Tool should feel native to Umbraco backoffice.
- **Immediate Feedback:** Every action results in immediate, obvious visual response.

## Change Log

| Date       | Version | Description    | Author      |
|------------|---------|----------------|-------------|
| 2025-10-15 | 1.0     | Initial draft  | Sally (UX)  |

## Information Architecture (IA)

### Site Map / Screen Inventory

The tool exists in a few key states rather than having multiple pages. The user's journey flows between these states on the page they are currently viewing.

### Navigation Structure

- **Primary Navigation:** Persistent icon/button toggles Inspection Mode.
- **Secondary Navigation:** Editing panel contains tabbed sections for "Styles" and "AI Assistant".
- **Breadcrumb Strategy:** Not applicable, but editing panel displays info about the selected element (e.g., H2: .css-selector).

## User Flows

### Manually Editing Element Styles

**User Goal:** Change visual appearance of a page element using direct controls and save to an A/B test.

**Entry Points:** Clicking the main "Inspect" icon.

**Success Criteria:** New CSS is saved to the A/B test variation, user receives confirmation.

**Edge Cases & Error Handling:**

- **Overridden Styles:** Warn if style change isn't visible due to CSS specificity.
- **Save Failure:** Show error if backend fails to save; keep changes active for retry.

### Editing with AI Assistant

**User Goal:** Describe a change in natural language, have AI generate code, save result to A/B test.

**Entry Points:** After selecting an element, navigate to "AI Assistant" tab.

**Success Criteria:** AI-generated code is saved, element updated as described.

**Edge Cases & Error Handling:**

- **AI API Failure:** Show error if Gemini API is unavailable.
- **Invalid Code:** Warn if AI returns unusable code.
- **Dangerous JavaScript:** Remind users to be cautious; "Discard" button reverts changes.

## Wireframes & Mockups

**Primary Design Files:** [Link to Figma/Sketch/XD Project - To Be Created]

### Key Screen Layouts

#### Inspector Entry Point

- Floating action button (FAB) in fixed position (e.g., bottom-right).
- Icon changes color when active.
- Sole entry/exit point for the tool.

#### Editing Panel

- Floating, repositionable panel (~300-350px wide).
- **Header:** Selected element tag and "Close" button.
- **Tab Navigation:** "Styles" and "AI Assistant".
- **Content Area:** Controls for active tab.
- **Footer:** "Save" and "Discard" buttons ("Save" disabled until changes made).

#### "Styles" Tab Layout

- Collapsible sections for related properties (e.g., "Typography", "Spacing", "Background").
- Color picker, numeric input with unit selector, visual spacing control.

#### "AI Assistant" Tab Layout

- Prompt text area with placeholder.
- "Generate with AI" button.
- Loading/feedback area for spinner or messages.

## Component Library / Design System

- **Design System Approach:** Strictly adhere to Umbraco UI Library.
- **Core Components:** Inspector Panel, Tab Button, Style Control, Action Button.

## Branding & Style Guide

### Visual Identity

- **Brand Guidelines:** Use Umbraco UI Library design tokens.

#### Color Palette

| Color Type | Hex Code                        | Usage                          |
|------------|---------------------------------|--------------------------------|
| Primary    | var(--umb-color-interactive)    | Main buttons ("Save"), active tabs |
| Secondary  | var(--umb-color-surface)        | Panel background               |
| Accent     | var(--umb-color-focus)          | Element highlighting, focus rings |
| Success    | var(--umb-color-positive)       | Success notifications          |
| Warning    | var(--umb-color-warning)        | Warnings and important notices |
| Error      | var(--umb-color-danger)         | Error messages                 |
| Neutral    | var(--umb-color-text)           | Body text, labels, borders     |

### Typography

- **Primary:** var(--umb-font-family) (from Umbraco UI Library)
- **Type Scale:** Use standard Umbraco type scale for headers, body text, labels.

### Iconography

- Use icons from Umbraco Icon Library.

### Spacing & Layout

- Use Umbraco's spacing variables (e.g., var(--umb-spacing-4)).

## Accessibility Requirements

- **Compliance Target:** WCAG 2.1 Level AA
- **Visual:** Color contrast, focus indicators.
- **Interaction:** Keyboard navigation, screen reader support, touch targets.
- **Content:** Alternative text for icons, form labels.

**Testing Strategy:** Automated checks and manual testing (Axe DevTools, keyboard-only, screen reader).

## Responsiveness Strategy

### Breakpoints

| Breakpoint | Min Width | Target Devices              |
|------------|-----------|----------------------------|
| Mobile     | 320px     | Small to large smartphones |
| Tablet     | 768px     | Portrait/landscape tablets |
| Desktop    | 1024px    | Laptops, desktop monitors  |

### Adaptation Patterns

- **Desktop:** Floating, draggable editing panel.
- **Tablet/Mobile:** Panel docks to bottom as fixed drawer.
- **Navigation:** Tab-based navigation consistent across breakpoints.
- **Content Priority:** All controls available on all screen sizes.
- **Interaction:** Draggable handle hidden on touch devices.

## Animation & Micro-interactions

- **Motion Principles:** Purposeful, subtle, quick (<200ms), respect prefers-reduced-motion.
- **Key Animations:** Inspector toggle, element highlight, panel appearance, loading spinner.

## Performance Considerations

- **Initial Load:** <150KB gzipped.
- **Interaction Response:** <100ms.
- **Animation FPS:** 60 FPS.
- **Design Strategies:** Lazy loading, minimal bundle size, efficient live preview.

## Next Steps

### Immediate Actions

- Review completed UI/UX Specification with stakeholders.
- Begin high-fidelity mockups/prototypes in design tool.
- Handoff document to Architect for frontend architecture design.

### Design Handoff Checklist

- [x] All user flows documented
- [x] Component inventory complete
- [x] Accessibility requirements defined
- [x] Responsive strategy clear
- [x] Brand guidelines incorporated
- [x] Performance goals established

