# Security and Performance

### Security Requirements

- **Backend:** Gemini API key stored securely using .NET secret management. All API endpoints protected by Umbraco backoffice authentication.
- **Frontend:** No sensitive keys stored on the client.

### Performance Optimization

- **Lazy Loading:** React app loads after user clicks "Inspect" icon.
- **Bundle Size:** Target bundle size for frontend app is under 150KB (gzipped).
