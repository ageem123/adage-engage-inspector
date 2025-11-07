# Tech Stack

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
