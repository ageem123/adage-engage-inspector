# Deployment Architecture

### Deployment Strategy

- Packaged as a standard Umbraco Package (.nupkg or .zip).
- CI/CD pipeline builds frontend, injects assets into .NET project, builds and packs final package.

### CI/CD Pipeline (Example)

- GitHub Actions workflow automates:
  - Setup .NET and Node.js
  - Build Frontend (`npm run build`)
  - Build and Package Backend (`dotnet pack`)
  - Run Tests
