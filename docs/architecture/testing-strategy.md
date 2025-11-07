# Testing Strategy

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
