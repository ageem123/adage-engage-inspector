## Story 3.3: EngageService and Save Integration - Persist Changes to Umbraco Engage

**Status:**
Approved

**Story:**
**As a** Content Editor, **I want** my style changes and AI-generated code to be saved to the Umbraco Engage A/B test variation, **so that** my modifications persist and affect the live A/B test.

### Acceptance Criteria

1. EngageService class implements communication with Umbraco Engage API
2. Service accepts variation ID, CSS, and JavaScript as input for saving
3. Service constructs appropriate request payload matching Umbraco Engage API format
4. Service handles Umbraco Engage API responses and returns success/failure status
5. Service implements error handling for API failures, unauthorized access, and invalid data
6. EngageInspectorApiController implements /save endpoint according to API specification
7. /save endpoint accepts EngageVariationPayload (id, css, javascript) via POST
8. /save endpoint validates input payload before processing
9. /save endpoint returns appropriate success response (200) or error responses
10. Endpoint requires Umbraco backoffice authentication
11. InspectorPanel component accumulates all changes (manual + AI-generated) for saving
12. InspectorPanel Save button triggers API call to /save endpoint with accumulated changes
13. InspectorPanel displays success notification after successful save
14. InspectorPanel displays user-friendly error messages on save failure per NFR5
15. Save functionality works for both StyleEditor changes (Epic 2) and AIAssistant changes (Epic 3)
16. Unit tests verify EngageService functionality with mocked Umbraco Engage API
17. Integration tests verify complete save flow from frontend to backend

### Tasks / Subtasks

- [ ] **Task 1:** Create EngageService class structure (AC: 1, 2)
  - [ ] Create `src/Umbraco.Engage.Inspector/Services/EngageService.cs`
  - [ ] Create `src/Umbraco.Engage.Inspector/Services/IEngageService.cs` interface
  - [ ] Define method signature: `Task<SaveResult> SaveVariationAsync(string variationId, string css, string javascript)`
  - [ ] Set up dependency injection configuration for service registration
  - [ ] Add HttpClient injection for API calls to Umbraco Engage

- [ ] **Task 2:** Implement Umbraco Engage API request construction (AC: 2, 3)
  - [ ] Research Umbraco Engage API endpoint structure and authentication
  - [ ] Create request payload models matching Umbraco Engage API format
  - [ ] Construct payload with variation ID, CSS, and JavaScript
  - [ ] Set appropriate headers (Content-Type, authentication)
  - [ ] Format request according to Umbraco Engage API specification

- [ ] **Task 3:** Implement Umbraco Engage API response handling (AC: 4)
  - [ ] Create response models: `SaveResult` with `Success` and `ErrorMessage` properties
  - [ ] Parse Umbraco Engage API response structure
  - [ ] Handle successful save responses (200, 204)
  - [ ] Extract error details from failure responses
  - [ ] Return structured SaveResult to caller

- [ ] **Task 4:** Implement comprehensive error handling (AC: 5, 9, 14)
  - [ ] Handle HTTP error responses (400, 401, 404, 500, etc.)
  - [ ] Handle timeout scenarios
  - [ ] Handle invalid variation ID (404)
  - [ ] Handle unauthorized access (401, 403)
  - [ ] Handle validation errors (400)
  - [ ] Return user-friendly error messages per NFR5
  - [ ] Log errors appropriately for debugging

- [ ] **Task 5:** Create /save API endpoint (AC: 6, 7, 8, 9)
  - [ ] Add SaveVariation action method to EngageInspectorApiController.cs
  - [ ] Define route: POST /umbraco/api/EngageInspector/save
  - [ ] Create request DTO: EngageVariationPayload (id: string, css: string, javascript: string)
  - [ ] Implement input validation (required fields, valid format)
  - [ ] Inject IEngageService into controller
  - [ ] Call EngageService.SaveVariationAsync in controller action
  - [ ] Return 200 OK on success, appropriate error codes on failure

- [ ] **Task 6:** Implement authentication and authorization (AC: 10)
  - [ ] Apply [Authorize] attribute to /save endpoint
  - [ ] Verify Umbraco backoffice authentication is enforced
  - [ ] Test unauthorized access returns 401
  - [ ] Test authorized users can access endpoint
  - [ ] Ensure user has permissions to modify A/B test variations

- [ ] **Task 7:** Update InspectorPanel to accumulate changes (AC: 11)
  - [ ] Add state to track accumulated CSS changes
  - [ ] Add state to track accumulated JavaScript changes
  - [ ] Update onChange handler to accumulate StyleEditor CSS
  - [ ] Update onChange handler to accumulate AIAssistant CSS and JavaScript
  - [ ] Merge multiple CSS rules from different sources correctly
  - [ ] Handle conflicts between StyleEditor and AIAssistant changes

- [ ] **Task 8:** Implement Save button functionality in InspectorPanel (AC: 12, 13, 14)
  - [ ] Update App.tsx handleSave to call save API endpoint
  - [ ] Create save API service function in apiService.ts
  - [ ] Pass accumulated CSS and JavaScript to save endpoint
  - [ ] Include variation ID in save request (TODO: determine how to get variation ID)
  - [ ] Show loading state on Save button during API call
  - [ ] On success, display success notification/toast
  - [ ] On success, clear dirty state
  - [ ] On failure, display error message
  - [ ] On failure, keep changes and allow retry

- [ ] **Task 9:** Implement notification/feedback UI (AC: 13, 14)
  - [ ] Create notification component or use existing Umbraco notification system
  - [ ] Display success message: "Changes saved successfully to A/B test variation"
  - [ ] Display error messages based on error type:
    - Network error: "Unable to save changes. Please check your connection."
    - 401 Unauthorized: "You are not authorized to save changes. Please log in again."
    - 404 Not Found: "A/B test variation not found. Please refresh and try again."
    - 500 Server Error: "An error occurred while saving. Please try again."
    - General: "Failed to save changes. Please try again."
  - [ ] Auto-dismiss success notifications after 3-5 seconds
  - [ ] Allow manual dismissal of error notifications
  - [ ] Style notifications with Umbraco design tokens

- [ ] **Task 10:** Create unit tests for EngageService (AC: 16)
  - [ ] Create `tests/Umbraco.Engage.Inspector.Tests/Services/EngageServiceTests.cs`
  - [ ] Mock HttpClient responses for Umbraco Engage API
  - [ ] Test successful save flow
  - [ ] Test error handling scenarios (API errors, timeouts, invalid responses)
  - [ ] Test payload construction
  - [ ] Test authentication handling

- [ ] **Task 11:** Create integration tests for /save endpoint (AC: 17)
  - [ ] Add tests to `tests/Umbraco.Engage.Inspector.Tests/Controllers/EngageInspectorApiControllerTests.cs`
  - [ ] Test end-to-end save flow with mocked Umbraco Engage API
  - [ ] Test request/response payload structure
  - [ ] Test authentication enforcement
  - [ ] Test input validation
  - [ ] Test error response formats

- [ ] **Task 12:** Test integration with StyleEditor (AC: 15)
  - [ ] Create manual test scenario: modify styles → save → verify
  - [ ] Test CSS from StyleEditor is correctly sent to API
  - [ ] Test Save button enables after StyleEditor changes
  - [ ] Test successful save clears dirty state
  - [ ] Test error handling displays appropriately

- [ ] **Task 13:** Test integration with AIAssistant (AC: 15)
  - [ ] Create manual test scenario: generate AI code → apply → save → verify
  - [ ] Test CSS and JavaScript from AIAssistant are correctly sent to API
  - [ ] Test Save button enables after AIAssistant changes
  - [ ] Test both CSS and JavaScript are saved together
  - [ ] Test successful save clears dirty state

- [ ] **Task 14:** Test combined StyleEditor + AIAssistant workflow (AC: 15)
  - [ ] Test scenario: modify styles manually → generate AI code → save both
  - [ ] Verify CSS from both sources is merged correctly
  - [ ] Test that later changes override earlier ones appropriately
  - [ ] Test that JavaScript from AI is preserved alongside manual CSS

- [ ] **Task 15:** Handle variation ID resolution (AC: 12)
  - [ ] Determine how to obtain current A/B test variation ID
  - [ ] Option 1: Get from URL parameters
  - [ ] Option 2: Get from Umbraco context
  - [ ] Option 3: Require user to select variation in UI
  - [ ] Implement chosen approach
  - [ ] Document variation ID source in dev notes

### Dev Notes

This story implements the **EngageService** backend integration and **Save functionality**, completing both Epic 2 (Manual Style Editor) and Epic 3 (Gemini AI Integration). This addresses **FR8** (save function to update A/B test variation) from the PRD.

**Technology Stack:**
- **Backend Language:** C# 12.0
- **Backend Framework:** .NET 8.0
- **Frontend Framework:** React 18.x
- **Frontend Language:** TypeScript 5.x
- **Authentication:** Umbraco Backoffice
- **Testing Framework:** xUnit (backend), Vitest (frontend)

**Existing System Integration:**

**Integrates with:**
- Umbraco Engage API (external system for A/B test management)
- EngageInspectorApiController (existing at Controllers/EngageInspectorApiController.cs)
- InspectorPanel component (Frontend/src/components/InspectorPanel.tsx)
- App.tsx handleSave callback
- StyleEditor component (from Epic 2, Story 2.1)
- AIAssistant component (from Epic 3, Story 3.2)

**Technology:**
- .NET 8.0 with C# 12.0 for backend service
- React 18.x with TypeScript for frontend integration
- HttpClient for API communication
- Fetch API for frontend HTTP requests

**Follows pattern:**
- Similar service pattern to GeminiService (Story 3.1)
- Standard .NET API controller pattern
- Component state management with React hooks
- API service pattern in apiService.ts

**Touch points:**
- EngageInspectorApiController.cs at [src/Umbraco.Engage.Inspector/Controllers/EngageInspectorApiController.cs](src/Umbraco.Engage.Inspector/Controllers/EngageInspectorApiController.cs)
- InspectorPanel.tsx at [Frontend/src/components/InspectorPanel.tsx](Frontend/src/components/InspectorPanel.tsx)
- App.tsx handleSave at [Frontend/src/App.tsx](Frontend/src/App.tsx:65)
- apiService.ts (new file from Story 3.2)

**Umbraco Engage API Integration:**

**IMPORTANT NOTE:** The exact Umbraco Engage API endpoint structure needs to be confirmed during implementation. This story assumes a RESTful API pattern, but the actual implementation may need adjustment based on the real Umbraco Engage API documentation.

**Assumed API Structure:**
```
POST /umbraco/engage/api/variations/{id}
Content-Type: application/json
Authorization: Bearer {token} or Cookie-based

{
  "css": "string",
  "javascript": "string"
}
```

**Alternative approach if API differs:**
- Review Umbraco Engage documentation
- Adjust EngageService implementation accordingly
- Update payload structure to match actual API

**EngageService Interface:**

```csharp
public interface IEngageService
{
    Task<SaveResult> SaveVariationAsync(string variationId, string css, string javascript);
}

public class SaveResult
{
    public bool Success { get; set; }
    public string? ErrorMessage { get; set; }
    public int? StatusCode { get; set; }
}
```

**EngageService Implementation Pattern:**

```csharp
public class EngageService : IEngageService
{
    private readonly HttpClient _httpClient;
    private readonly ILogger<EngageService> _logger;

    public EngageService(HttpClient httpClient, ILogger<EngageService> logger)
    {
        _httpClient = httpClient;
        _logger = logger;
    }

    public async Task<SaveResult> SaveVariationAsync(string variationId, string css, string javascript)
    {
        try
        {
            var payload = new
            {
                css = css ?? string.Empty,
                javascript = javascript ?? string.Empty
            };

            var response = await _httpClient.PostAsJsonAsync(
                $"/umbraco/engage/api/variations/{variationId}",
                payload
            );

            if (response.IsSuccessStatusCode)
            {
                return new SaveResult { Success = true };
            }

            var errorMessage = await GetErrorMessage(response);
            return new SaveResult
            {
                Success = false,
                ErrorMessage = errorMessage,
                StatusCode = (int)response.StatusCode
            };
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error saving variation {VariationId}", variationId);
            return new SaveResult
            {
                Success = false,
                ErrorMessage = "An error occurred while saving changes."
            };
        }
    }
}
```

**API Controller Endpoint:**

```csharp
[Authorize]
[HttpPost]
[Route("save")]
public async Task<IActionResult> SaveVariation([FromBody] EngageVariationPayload request)
{
    // Validate input
    if (string.IsNullOrWhiteSpace(request.Id))
    {
        return BadRequest(new { error = "Variation ID is required" });
    }

    // Call EngageService
    var result = await _engageService.SaveVariationAsync(
        request.Id,
        request.Css ?? string.Empty,
        request.Javascript ?? string.Empty
    );

    if (!result.Success)
    {
        var statusCode = result.StatusCode ?? 500;
        return StatusCode(statusCode, new { error = result.ErrorMessage });
    }

    return Ok(new { message = "Changes saved successfully" });
}
```

**Frontend API Service (apiService.ts):**

```typescript
export interface SaveVariationRequest {
  id: string;
  css: string;
  javascript: string;
}

export async function saveVariation(
  id: string,
  css: string,
  javascript: string
): Promise<void> {
  const response = await fetch('/umbraco/api/EngageInspector/save', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      id,
      css,
      javascript,
    }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || `Save failed: ${response.status}`);
  }
}
```

**InspectorPanel State Management:**

```typescript
// Add to InspectorPanel state
const [accumulatedCss, setAccumulatedCss] = useState<string>('');
const [accumulatedJavascript, setAccumulatedJavascript] = useState<string>('');
const [isSaving, setIsSaving] = useState(false);
const [saveError, setSaveError] = useState<string | null>(null);

// Handler for StyleEditor changes
const handleStyleChange = (css: CSSProperties) => {
  // Convert CSSProperties to CSS string
  const cssString = convertToCSS(css, selectedElement.selector);
  setAccumulatedCss(cssString);
  setIsDirty(true);
};

// Handler for AIAssistant changes
const handleAIChange = (css: string, javascript: string) => {
  setAccumulatedCss(css);
  setAccumulatedJavascript(javascript);
  setIsDirty(true);
};

// Save handler
const handleSave = async () => {
  setIsSaving(true);
  setSaveError(null);

  try {
    await saveVariation(variationId, accumulatedCss, accumulatedJavascript);

    // Success
    showSuccessNotification('Changes saved successfully');
    setIsDirty(false);
  } catch (error) {
    // Error
    setSaveError(getUserFriendlyErrorMessage(error));
  } finally {
    setIsSaving(false);
  }
};
```

**Variation ID Resolution Strategy:**

The variation ID is needed to save changes to the correct A/B test. There are several possible approaches:

**Option 1: URL Parameter (Recommended)**
- Pass variation ID as query parameter when opening inspector
- Example: `?variationId=abc-123`
- Store in InspectorPanel state on mount
- Most straightforward and explicit

**Option 2: Umbraco Context**
- Retrieve from Umbraco's current context/page
- Requires integration with Umbraco's client-side context API
- More implicit but less manual setup

**Option 3: User Selection**
- Add variation selector dropdown in UI
- Fetch available variations from API
- Let user choose which variation to save to
- Most flexible but adds UI complexity

**Recommended: Option 1** for MVP - Pass variation ID via URL parameter or configuration when inspector is initialized.

**Error Message Mapping (NFR5):**

Map error responses to user-friendly messages:
- 400 Bad Request: "Invalid data provided. Please check your changes and try again."
- 401 Unauthorized: "You are not authorized to save changes. Please log in again."
- 403 Forbidden: "You do not have permission to modify this A/B test variation."
- 404 Not Found: "A/B test variation not found. Please refresh the page and try again."
- 500 Server Error: "An error occurred while saving changes. Please try again."
- Network Error: "Unable to save changes. Please check your internet connection."
- Timeout: "Save request timed out. Please try again."
- Generic: "Failed to save changes. Please try again."

**Success Notification:**

Display a success message after saving:
- Message: "Changes saved successfully to A/B test variation"
- Style: Green/success color with checkmark icon
- Auto-dismiss after 3-5 seconds
- Position: Top-right corner (toast notification pattern)

**Prerequisites:**
- Story 1.5 (InspectorPanel Component) completed
- Story 2.1 (StyleEditor Component) completed or in progress
- Story 3.2 (AIAssistant Component) completed or in progress
- Access to Umbraco Engage API documentation

**Out of Scope for this Story:**
- Reverting saved changes (undo functionality)
- Saving change history or versions
- Preview of saved changes on live site
- Bulk save of multiple variations

#### Testing

**Testing Standards:**
- **Backend Framework:** xUnit
- **Frontend Framework:** Vitest & React Testing Library
- **Backend Test Location:** `tests/Umbraco.Engage.Inspector.Tests/Services/EngageServiceTests.cs`
- **Frontend Test Location:** `Frontend/src/components/InspectorPanel.test.tsx` (update existing)
- **Mocking:** Moq for backend HttpClient, MSW or fetch mock for frontend

**Test Coverage Requirements:**

1. **EngageService Unit Tests:**
   - Successful save returns Success = true
   - API error (400, 401, 404, 500) returns appropriate SaveResult
   - Network timeout returns error result
   - Payload is correctly formatted with id, css, javascript
   - Empty CSS/JavaScript strings are handled correctly
   - Authentication headers are included in request

2. **Controller Integration Tests:**
   - POST /save with valid payload returns 200
   - POST /save with missing variation ID returns 400
   - Unauthorized request returns 401
   - EngageService error propagates appropriate HTTP status
   - Response format matches API specification

3. **Frontend Integration Tests:**
   - saveVariation function calls correct endpoint
   - Request payload includes id, css, javascript
   - Successful save resolves promise
   - Failed save rejects promise with error message
   - Error messages are user-friendly

4. **InspectorPanel Integration Tests:**
   - Save button is disabled when not dirty
   - Save button is enabled when changes are made
   - Clicking Save calls saveVariation API
   - Loading state displays during save
   - Success notification displays on successful save
   - Error message displays on failed save
   - Dirty state clears after successful save
   - Dirty state persists after failed save (allows retry)

5. **End-to-End Workflow Tests (Manual):**
   - StyleEditor changes → Save → verify API called correctly
   - AIAssistant changes → Apply → Save → verify API called correctly
   - StyleEditor + AIAssistant changes → Save → verify both saved
   - Save failure → fix issue → retry → success

## Change Log

| Date        | Version | Description         | Author |
|-------------|---------|---------------------|--------|
| 2025-10-16  | 1.0     | Initial story draft | Sarah (PO) |

## Dev Agent Record

_(To be populated by the development agent)_

## QA Results

_(To be populated by the QA agent)_
