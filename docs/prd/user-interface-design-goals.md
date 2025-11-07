# User Interface Design Goals

### Overall UX Vision

The user experience must be simple, direct, and visual. A non-technical user should feel empowered to "point, click, and change" elements on the page without needing to understand the underlying code. The interface should provide immediate, real-time feedback for every action, making the editing process feel interactive and intuitive.

### Key Interaction Paradigms

- **Mode Toggle:** A clear, easily accessible button to turn "Inspection Mode" on and off.
- **Visual Selection:** When in inspection mode, hovering over page elements should display an outline. Clicking an element selects it and opens the editing panel.
- **Contextual Panel:** A floating or docked panel appears when an element is selected. It should be unobtrusive, allowing the user to see their changes on the page, but also easy to interact with.
- **Direct Controls:** Basic style changes (color, size) should use simple visual controls like color pickers and sliders.
- **Live Preview:** All changes, whether from direct controls or the AI prompt, must reflect on the page instantly.

### Core Screens and Views

This is a single-page tool, but it will have several states or "views":

- **Default View:** The page as it normally appears, with a visible entry point to start the inspector.
- **Inspection View:** The page is active for selection, with elements highlighting on hover.
- **Editing View:** An element is selected, and the editing panel is visible with its controls.

### Accessibility: WCAG AA

The tool should meet WCAG 2.1 Level AA standards to ensure it is usable by people with disabilities.

### Branding

The plugin's UI should adopt the official Umbraco backoffice design system (colors, typography, icons) to ensure it feels like a native part of the Umbraco ecosystem.

### Target Device and Platforms: Web Responsive

The primary experience will be on desktop browsers where A/B testing is typically configured. However, the tool should be functional on tablet devices.
