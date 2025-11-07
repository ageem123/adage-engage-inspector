# Data Models

### EngageVariationPayload

Defines the JSON structure to update an A/B test variation via Umbraco Engage API.

```typescript
export interface EngageVariationPayload {
  id: string;         // The ID of the A/B test variation
  css: string;        // CSS rules to apply
  javascript: string; // JavaScript to execute
}
```

### GeminiRequestPayload

Data sent from React frontend to backend API controller for AI-generated changes.

```typescript
export interface GeminiRequestPayload {
  prompt: string;           // User's natural language prompt
  elementSelector: string;  // Stable CSS selector for target element
}
```

### GeminiResponsePayload

Structured response from backend controller after Gemini API call.

```typescript
export interface GeminiResponsePayload {
  css?: string;        // Generated CSS code block
  javascript?: string; // Generated JavaScript code block
}
```
