# Umbraco Engage Inspector Tool Fullstack Architecture Document

## Introduction

This document outlines the complete fullstack architecture for the Umbraco Engage Inspector Tool, including backend systems, frontend implementation, and their integration. It serves as the single source of truth for AI-driven development, ensuring consistency across the entire technology stack. This unified approach combines what would traditionally be separate backend and frontend architecture documents, streamlining the development process for modern fullstack applications where these concerns are increasingly intertwined.

## Starter Template or Existing Project

- The project will be built as a package for the Umbraco CMS, following established conventions and project structure for creating installable backoffice extensions.
- The backend will be a .NET library that hooks into Umbraco.
- The frontend will be a React application designed to be bundled and injected into pages managed by Umbraco.

## Change Log

| Date       | Version | Description             | Author           |
|------------|---------|------------------------|------------------|
| 2025-10-15 | 1.0     | Initial architecture draft | Winston (Architect) |

## High Level Architecture

### Technical Summary

- **Hybrid architecture:** A client-side React application is dynamically injected onto a web page rendered by Umbraco CMS.
- **Sensitive operations:** Calls to the Gemini API and saving data to Umbraco Engage are proxied through a dedicated .NET API controller running within the Umbraco backoffice.
- **Security:** All credentials and business logic remain on the server, while the client provides a rich, interactive experience.

### Platform and Infrastructure Choice

- **Platform:** Plugin for Umbraco CMS; backend code runs within the Umbraco application's process.
- **Key Services:**
  - Umbraco Backoffice: User authentication and API endpoint hosting.
  - Umbraco Engage API: Reading and writing A/B test variation data.
- **Deployment Host and Regions:** Deployed to the user's existing Umbraco hosting environment.

## Repository Structure

- **Structure:** Monorepo.
- **Rationale:** .NET backend and React frontend are tightly coupled; simplifies development and versioning.

## Architectural Patterns

- **Plugin Architecture:** Extension that integrates into and enhances Umbraco.
- **Client-Side Injection:** Frontend UI is loaded and mounted dynamically onto the DOM.
- **Secure API Gateway Pattern:** .NET backend controller acts as a secure proxy, protecting sensitive API keys.
- **Observer Pattern:** MutationObserver watches the DOM for dynamic content, ensuring compatibility with React, Vue, Angular.

## Tech Stack

| Category             | Technology         | Version | Purpose                              | Rationale                                 |
|----------------------|-------------------|---------|--------------------------------------|-------------------------------------------|
| Backend Language     | C#                | 12.0    | Core logic for API controllers       | Standard for .NET development             |
| Backend Framework    | .NET              | 8.0     | Umbraco package development          | Required for modern Umbraco               |
| Frontend Language    | TypeScript        | 5.x     | Frontend application logic           | Type safety for robust frontend           |
| Frontend Framework   | React             | 18.x    | Building the inspector UI            | Popular for interactive UIs               |
| API Style            | REST              | N/A     | Frontend & backend communication     | Standard for Umbraco API Controllers      |
| Database             | Inherited         | N/A     | Persisting A/B test data             | Uses site's existing Umbraco database     |
| Authentication       | Umbraco Backoffice| N/A     | Securing API endpoints               | Leverages Umbraco's security model        |
| Build Tool (FE)      | Vite              | 5.x     | Dev server & bundling for React      | Fast performance for dev experience       |
| UI Component Library | Umbraco UI Library| Latest  | Inspector panel UI                   | Native look and feel in Umbraco           |
| Backend Testing      | xUnit             | Latest  | Unit testing .NET controllers        | Flexible for .NET                         |
| Frontend Testing     | Vitest & React Testing Library | Latest | Unit & integration testing for React | Modern, fast, aligns with Vite            |

## Data Models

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

## Components

### Frontend Components (React)

- **InspectorEntryPoint:** Renders floating icon, toggles "Inspection Mode".
- **ElementSelector:** Detects element hovers, highlights, captures clicks.
- **InspectorPanel:** Main UI container for editing tools, tabs, actions.
- **StyleEditor:** UI controls for CSS manipulation.
- **AIAssistant:** AI prompt UI, backend communication for code generation.

### Backend Components (.NET)

- **EngageInspectorApiController:** Secure entry point for frontend requests.
- **GeminiService:** Logic for communicating with Gemini API.
- **EngageService:** Wrapper for Umbraco Engage API.

## External APIs

### Gemini API

- **Purpose:** Process natural language prompts, generate CSS/JavaScript.
- **Documentation:** https://ai.google.dev/docs
- **Base URL:** https://generativelanguage.googleapis.com/
- **Authentication:** API Key (server-side only)
- **Key Endpoint:** POST v1beta/models/gemini-pro:generateContent

## Core Workflows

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

## API Specification

### REST API Specification

```yaml
openapi: 3.0.0
info:
  title: Umbraco Engage Inspector API
  version: "1.0.0"
  description: API for the Engage Inspector plugin to save A/B test variations and generate code via Gemini.
servers:
  - url: /umbraco/api/EngageInspector/
    description: Umbraco API Controller Base Path
paths:
  /save:
    post:
      summary: Save CSS and JS to an A/B test variation
      security:
        - umbracoAuth: []
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/EngageVariationPayload'
      responses:
        '200':
          description: Successfully saved the variation.
  /generate:
    post:
      summary: Generate code from a natural language prompt
      security:
        - umbracoAuth: []
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/GeminiRequestPayload'
      responses:
        '200':
          description: Successfully generated code.
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/GeminiResponsePayload'
  /healthcheck:
    get:
      summary: Health check endpoint
      responses:
        '200':
          description: Service is running.
components:
  schemas:
    EngageVariationPayload:
      type: object
      properties:
        id: { type: string }
        css: { type: string }
        javascript: { type: string }
    GeminiRequestPayload:
      type: object
      properties:
        prompt: { type: string }
        elementSelector: { type: string }
    GeminiResponsePayload:
      type: object
      properties:
        css: { type: string }
        javascript: { type: string }
  securitySchemes:
    umbracoAuth:
      type: http
      scheme: cookie
```

## Database Schema

- Not applicable. The plugin uses the existing Umbraco CMS and Umbraco Engage package schema.

## Unified Project Structure

```
Umbraco.Engage.Inspector/
├── src/
│   └── Umbraco.Engage.Inspector/
│       ├── App_Plugins/
│       │   └── EngageInspector/      # Vite's build output
│       ├── Controllers/
│       │   └── EngageInspectorApiController.cs
│       ├── Services/
│       │   ├── GeminiService.cs
│       │   └── EngageService.cs
│       └── Umbraco.Engage.Inspector.csproj
├── Frontend/                       # React source code
│   ├── src/
│   │   ├── components/
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── package.json
│   └── vite.config.ts              # Outputs to ../src/.../App_Plugins/
├── README.md
└── Umbraco.Engage.Inspector.sln
```

## Development Workflow

### Local Development Setup

- Requires .NET 8 SDK, Node.js LTS, and a local Umbraco instance.

```bash
# Initial Setup
dotnet restore Umbraco.Engage.Inspector.sln
cd Frontend && npm install

# Run (in separate terminals)
cd Frontend && npm run dev
dotnet watch run --project src/Umbraco.Engage.Inspector/Umbraco.Engage.Inspector.csproj
```

### Environment Configuration

- Backend `.env` file in `src/Umbraco.Engage.Inspector/`:  
  `GEMINI_API_KEY="your_secret_gemini_api_key"`
- Frontend `.env.local` file in `Frontend/`:  
  `VITE_UMBRACO_API_BASE_URL="https://localhost:44300"`

## Deployment Architecture

### Deployment Strategy

- Packaged as a standard Umbraco Package (.nupkg or .zip).
- CI/CD pipeline builds frontend, injects assets into .NET project, builds and packs final package.

### CI/CD Pipeline (Example)

- GitHub Actions workflow automates:
  - Setup .NET and Node.js
  - Build Frontend (`npm run build`)
  - Build and Package Backend (`dotnet pack`)
  - Run Tests

## Security and Performance

### Security Requirements

- **Backend:** Gemini API key stored securely using .NET secret management. All API endpoints protected by Umbraco backoffice authentication.
- **Frontend:** No sensitive keys stored on the client.

### Performance Optimization

- **Lazy Loading:** React app loads after user clicks "Inspect" icon.
- **Bundle Size:** Target bundle size for frontend app is under 150KB (gzipped).

## Testing Strategy

### Testing Pyramid

- **Unit Tests:** xUnit for backend C#, Vitest/React Testing Library for frontend TypeScript/React.
- **Integration Tests:** Verify backend service interactions.
- **Manual Validation:** Final testing by installing the package in a real Umbraco instance.

### Test Examples

#### Frontend Component Test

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

#### Backend API Test

```csharp
// Verifies the /generate endpoint returns a success status.
public class ApiControllerTests
{
    [Fact]
    public async Task Generate_WithValidPrompt_ReturnsOkResult()
    {
        var mockGeminiService = new Mock<IGeminiService>();
        mockGeminiService.Setup(s => s.GenerateCodeAsync(It.IsAny<GeminiRequestPayload>()))
            .ReturnsAsync(new GeminiResponsePayload { Css = "color: blue;" });
        var controller = new EngageInspectorApiController(mockGeminiService.Object);
        var result = await controller.Generate(new GeminiRequestPayload { Prompt = "test", ElementSelector = "#test" });
        Assert.IsType<OkObjectResult>(result);
    }
}
```
