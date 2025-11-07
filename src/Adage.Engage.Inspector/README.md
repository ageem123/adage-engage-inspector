# Adage Engage Inspector

**Version: 0.5.0.1** (Beta)

A visual inspector tool for Umbraco Engage (formerly uMarketingSuite) that enables front-end editing of A/B test variations and personalization content through an intuitive interface.

> ⚠️ **Beta Release**: This is a pre-release version (0.5.0.0) and may contain bugs or incomplete features. Use with caution in production environments.

## Features

- 🎨 Visual element selection and styling
- 🤖 AI-powered style generation using Google Gemini
- 💾 Automatic save to Umbraco Engage variations
- 🔄 Auto-load previously saved edits
- 📱 Responsive design with modern UI
- ⚡ Conditional loading (only when needed)

## Installation

1. Install the NuGet package in your Umbraco project:
```bash
dotnet add package Adage.Engage.Inspector
```

2. The package automatically registers itself via the `EngageInspectorComposer`.

## Configuration

Add the following section to your `appsettings.json` to customize the inspector behavior:

```json
{
  "EngageInspector": {
    "GeminiApiKey": "YOUR_GEMINI_API_KEY_HERE",
    "ABTestVariantParameterName": "engagePreviewAbTestVariantId",
    "PersonalizationParameterName": "engagePreviewAppliedPersonalizationId",
    "AssetsBasePath": "/app_plugins/EngageInspector",
    "MountPointDataAttribute": "data-adage-engage-inspector"
  }
}
```

### Configuration Properties

| Property | Description | Default Value |
|----------|-------------|---------------|
| `GeminiApiKey` | Google Gemini API key for AI-powered style generation | `""` (empty) |
| `ABTestVariantParameterName` | Query string parameter that triggers inspector for A/B test variants | `"engagePreviewAbTestVariantId"` |
| `PersonalizationParameterName` | Query string parameter that triggers inspector for personalization | `"engagePreviewAppliedPersonalizationId"` |
| `AssetsBasePath` | Base path where inspector CSS/JS assets are located. Use `/` for root-relative paths. The `~` token is supported and will be resolved to the application's base path. | `"/app_plugins/EngageInspector"` |
| `MountPointDataAttribute` | HTML data attribute used for the inspector mount point | `"data-adage-engage-inspector"` |

## Usage

### Adding Inspector to Your Views

The inspector automatically loads when specific query string parameters are present. Add it to your Razor views (typically `Master.cshtml` or layout files):

#### Option 1: Using Static Methods (Recommended for Razor Views)

```csharp
@using Adage.Engage.Inspector.Services;

<body>
    <!-- Mount point for inspector UI (place near top of body) -->
    @InspectorLoader.Render_MountPoint(Context)

    <!-- Your page content here -->

    <!-- Inspector scripts (place before </body>) -->
    @InspectorLoader.Render_Scripts(Context)
</body>
```

#### Option 2: Using Dependency Injection (Controllers/Services)

```csharp
public class MyController : Controller
{
    private readonly InspectorLoader _loader;

    public MyController(InspectorLoader loader)
    {
        _loader = loader;
    }

    public IActionResult Index()
    {
        // Check if inspector should load
        if (_loader.ShouldLoadInspector(HttpContext))
        {
            // Custom logic when inspector is active
        }

        return View();
    }
}
```

#### Option 3: Render All at Once

```csharp
@using Adage.Engage.Inspector.Services;

<!-- Renders both mount point and scripts -->
@InspectorLoader.Render_All(Context)
```

#### Option 4: Custom Paths/Attributes

```csharp
@using Adage.Engage.Inspector.Services;

<!-- Override default paths at runtime -->
@InspectorLoader.Render_MountPoint(Context)
@InspectorLoader.Render_Scripts(Context, basePath: "/custom/path")
```

### How It Works

The inspector only loads when one of the following query parameters is present:

- `?engagePreviewAbTestVariantId=123` - For A/B test variant preview
- `?engagePreviewAppliedPersonalizationId=456` - For personalization preview

**Without these parameters**, the inspector adds **no HTML** to your page - keeping it clean for regular visitors.

**With parameters**, it dynamically injects:
1. A mount point `<div>` for the React application
2. CSS and JavaScript references for the inspector UI

### Example URLs

```
# Regular page (inspector NOT loaded)
https://example.com/page

# A/B test preview (inspector LOADED)
https://example.com/page?engagePreviewAbTestVariantId=abc-123

# Personalization preview (inspector LOADED)
https://example.com/page?engagePreviewAppliedPersonalizationId=def-456
```

## API Reference

### InspectorLoader Static Methods

#### `Render_MountPoint(HttpContext context, string? dataAttribute = null)`
Renders the mount point div where the inspector UI loads.

**Parameters:**
- `context` - The current HTTP context
- `dataAttribute` - Optional custom data attribute (overrides config)

**Returns:** `HtmlString` - Empty if query params not present, otherwise the mount point div

---

#### `Render_Scripts(HttpContext context, string? basePath = null)`
Renders the CSS and JavaScript references.

**Parameters:**
- `context` - The current HTTP context
- `basePath` - Optional custom assets path (overrides config)

**Returns:** `HtmlString` - Empty if query params not present, otherwise script/link tags

---

#### `Render_All(HttpContext context, bool renderMountPoint = true, bool renderScripts = true, string? basePath = null)`
Convenience method that renders both mount point and scripts.

**Parameters:**
- `context` - The current HTTP context
- `renderMountPoint` - Include mount point div (default: true)
- `renderScripts` - Include script/CSS references (default: true)
- `basePath` - Optional custom assets path

**Returns:** `HtmlString` - Combined HTML or empty string

---

#### `ShouldLoad(HttpContext context)`
Checks if inspector should load based on query parameters.

**Parameters:**
- `context` - The current HTTP context

**Returns:** `bool` - True if appropriate query params are present

### InspectorLoader Instance Methods

When using dependency injection, the same methods are available as instance methods (without the `Render_` prefix):

```csharp
public class InspectorLoader
{
    public bool ShouldLoadInspector(HttpContext context);
    public HtmlString RenderMountPoint(HttpContext context, string? dataAttribute = null);
    public HtmlString RenderScripts(HttpContext context, string? basePath = null);
    public HtmlString RenderAll(HttpContext context, ...);
}
```

## Frontend Development

The inspector frontend is built with React and TypeScript.

### Development Setup

```bash
cd Frontend
npm install
npm run dev
```

### Build for Production

```bash
cd Frontend
npm run build
```

Build output is automatically copied to:
- `src/Adage.Engage.Inspector/App_Plugins/EngageInspector/assets/`
- `src/AdageRedesign/App_Plugins/EngageInspector/assets/`

## AI-Powered Features

The inspector includes AI-powered style generation using Google Gemini. To enable:

1. Get a Gemini API key from [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Add it to your configuration:

```json
{
  "EngageInspector": {
    "GeminiApiKey": "YOUR_API_KEY_HERE"
  }
}
```

3. Use natural language to describe styling changes (e.g., "make this button blue with rounded corners")

## Troubleshooting

### Inspector Not Loading

1. **Check query parameters** - Ensure URL contains `engagePreviewAbTestVariantId` or `engagePreviewAppliedPersonalizationId`
2. **Verify mount point** - Check that `InspectorLoader.Render_MountPoint()` is called in your view
3. **Verify scripts** - Check that `InspectorLoader.Render_Scripts()` is called before `</body>`
4. **Check browser console** - Look for JavaScript errors
5. **Verify asset paths** - Ensure `AssetsBasePath` in config points to correct location

### Custom Configuration Not Working

1. **Check appsettings.json** - Verify `EngageInspector` section is properly formatted
2. **Restart application** - Configuration changes require app restart
3. **Check configuration binding** - Ensure `EngageInspectorComposer` is registered

### AI Features Not Working

1. **Verify API key** - Check `GeminiApiKey` in configuration
2. **Check quota** - Ensure you haven't exceeded Gemini API limits
3. **Network access** - Verify server can reach `https://generativelanguage.googleapis.com/`

## Architecture

```
Adage.Engage.Inspector/
├── Services/
│   ├── InspectorLoader.cs       # Conditional loading logic
│   ├── EngageService.cs         # Umbraco Engage API integration
│   └── GenCode.cs               # AI code generation
├── Controllers/
│   └── EngageInspectorApiController.cs  # REST API endpoints
├── Configuration/
│   └── EngageInspectorSettings.cs       # Configuration model
├── App_Plugins/
│   └── EngageInspector/
│       └── assets/              # Built frontend assets
└── Frontend/                    # React/TypeScript source
    ├── src/
    │   ├── App.tsx
    │   ├── components/
    │   ├── contexts/
    │   └── services/
    └── package.json
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests and build
5. Submit a pull request

### License

Copyright &copy; [Lee Kelleher](https://leekelleher.com).

All source code is licensed under the [Mozilla Public License](../LICENSE).

## Support

For issues and questions:
- GitHub Issues: https://github.com/ageem123/adage-engage-inspector/issues
