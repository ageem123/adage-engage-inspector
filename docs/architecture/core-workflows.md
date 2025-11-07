# Core Workflows

### Workflow 1: Manual Style Edit and Save

1. User selects an element.
2. Changes color in color picker.
3. StyleEditor applies inline style for live preview.
4. User clicks "Save".
5. InspectorPanel sends compiled CSS to API.
6. API updates variation via EngageService.
7. Success returned, notification shown.

### Workflow 2: AI-Powered Code Generation

1. User enters prompt, clicks "Generate".
2. AIAssistant sends prompt & selector to API.
3. API calls GeminiService.
4. GeminiService calls Gemini API.
5. Raw code returned, parsed by GeminiService.
6. API returns generated code to frontend.
7. AIAssistant injects code for live preview.
