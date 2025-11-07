# Unified Project Structure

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
