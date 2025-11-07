# Adage Engage Inspector

A visual A/B test and personalization inspector for Umbraco Engage. This plugin enables content editors to visually select and configure content changes visually.  This creates JavaScript and CSS that are then saved into Umbraco Engage.  It also allows for using  with AI-powered assistance to create even more customized updates.

## Features

- **Visual Element Selection**: Click any element on your frontend to edit it
- **AI-Powered Code Generation**: Describe changes in natural language and let AI generate CSS and JavaScript
- **Real-Time Preview**: See changes instantly before saving
- **Multi-Element Support**: Edit multiple elements in a single session
- **A/B Testing Integration**: Seamlessly works with Umbraco Engage's A/B testing features
- **Personalization Support**: Configure personalized content variations visually
- **Clean Code Output**: Generates production-ready CSS and JavaScript with metadata

## Requirements

- Umbraco CMS 13.6.0 or higher
- Umbraco Engage 13.3.0 or higher
- .NET 8.0
- Gemini API key (for AI-powered features)

## Installation

Install the package via NuGet Package Manager:

```bash
dotnet add package Adage.Engage.Inspector
```

Or via the NuGet Package Manager UI in Visual Studio:

1. Right-click on your project
2. Select "Manage NuGet Packages"
3. Search for "Adage.Engage.Inspector"
4. Click "Install"

### InspectorLoader

Any page templates that want to use the inspector must load the scripts. The easiest way to do this is to add the following line to your main layout file (e.g., `Master.cshtml`):
```csharp
@using Adage.Engage.Inspector
@inject InspectorLoader InspectorLoader
...
@Html.Raw(InspectorLoader.RenderAll(HttpContext.Current))
```

## Configuration

### API Key Setup

The plugin requires a Gemini API key for AI-powered code generation features. Add the following to your `appsettings.json`:

```json
{
  "EngageInspector": {
    "GeminiApiKey": "YOUR_API_KEY_HERE"
  }
}
```

### Security Best Practices

**IMPORTANT:** Never commit API keys directly to source control.

#### For Development Environments

Use [.NET User Secrets](https://docs.microsoft.com/en-us/aspnet/core/security/app-secrets):

```bash
dotnet user-secrets set "EngageInspector:GeminiApiKey" "your-api-key-here"
```

#### For Production Environments

Use one of the following secure methods:

**Environment Variables:**
```bash
# Set as environment variable (double underscore syntax)
EngageInspector__GeminiApiKey=your-api-key-here
```

**Azure Key Vault:**
Configure Key Vault integration in your hosting environment and reference the secret.

**Other Configuration Providers:**
Any .NET configuration provider is supported (AWS Secrets Manager, HashiCorp Vault, etc.)

### Getting a Gemini API Key

1. Visit [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Sign in with your Google account
3. Create a new API key
4. Copy the key and configure it using one of the secure methods above

## Usage

### Accessing the Inspector

1. Navigate to an A/B test or personalization variant in preview mode
2. The Inspector panel will be available on the frontend page
3. Click "Select Element" to enter selection mode
4. Click any element on the page to start editing

### Manual Styling

1. Select an element
2. Go to the "Styles" tab
3. Use the property editors to modify CSS properties
4. Changes preview in real-time
5. Click "Apply" to commit changes
6. Click "Save" to persist to the database

### AI-Powered Editing

1. Select an element
2. Go to the "AI Assistant" tab
3. Describe your desired changes in natural language
   - Example: "Make this button larger and change the text color to blue"
   - Example: "Add a drop shadow and round the corners"
4. Click "Generate Code"
5. Review the generated CSS and JavaScript
6. Click "Apply Changes" to preview
7. Click "Save" to persist to the database

### Multi-Element Editing

1. Select and edit multiple elements in one session
2. The left panel shows all edited elements
3. Click any element in the list to edit it again
4. Use "Save" to save all changes at once

### Loading Previous Edits

1. Open the Inspector panel
2. Click "Load Previous Edits"
3. Previously saved changes will be loaded and applied
4. Continue editing or save additional changes

## Architecture

### Component Structure

- **Frontend**: React/TypeScript SPA built with Vite
- **Backend**: .NET 8.0 Web API controllers
- **Storage**: Changes saved to Umbraco Engage variation data
- **AI Integration**: Google Gemini API for code generation

### Files Generated

When you save changes, the plugin generates:

**CSS File**: Contains all visual styling changes with metadata comments for each element
```css
/* EL_ID: element-123 SEL: .button TYPE: manual */
.button {
  color: blue;
  font-size: 18px;
}
/* END EL_ID: element-123 */
```

**JavaScript File**: Contains JavaScript to apply styles dynamically and any AI-generated JavaScript
```javascript
/* EL_ID: element-123 SEL: .button TYPE: manual */
(function() {
  var element = document.querySelector('.button');
  if (element) {
    element.style.color = 'blue';
    element.style.fontSize = '18px';
  }
})();
/* END EL_ID: element-123 */
```

## Troubleshooting

### Inspector Panel Not Appearing

- Verify you're viewing an A/B test or personalization variant in preview mode
- Check browser console for JavaScript errors
- Ensure the `App_Plugins/EngageInspector` folder was copied during installation

### API Key Errors

- Verify your Gemini API key is correctly configured
- Check the application logs for detailed error messages
- Ensure your API key has sufficient quota

### Changes Not Saving

- Verify network connectivity
- Check browser console and server logs for errors
- Ensure proper permissions on the Umbraco Engage variation data

### Element Not Selectable

- Some elements may be behind overlays or have click handlers that prevent selection
- Try selecting a parent or child element
- Use browser DevTools to identify the element and manually enter the selector

## Support

- **Issues**: Report bugs or request features on [GitHub Issues](https://github.com/ageem123/adage-engage-inspector/issues)
- **Repository**: [github.com/ageem123/adage-engage-inspector](https://github.com/ageem123/adage-engage-inspector)
- **Author**: Mathieu Agee

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Changelog

### Version 0.5.0.1
- AI-powered CSS generation now properly saved to JavaScript output
- Enhanced CSS parsing for inline style application
- Bug fixes and stability improvements

### Version 0.5.0.0
- Initial release
- Visual element selection
- Manual CSS editing
- AI-powered code generation
- Multi-element support
- A/B testing and personalization integration
