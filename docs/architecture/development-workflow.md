# Development Workflow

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
