# Technical Assumptions

- **Repository Structure:** Monorepo. The entire plugin, including its .NET backend components and frontend assets, will be managed within a single Git repository.
- **Service Architecture:** The plugin will be architected as an integrated package within the existing Umbraco application. It will consist of:
  - **Backend Components (.NET):** Controllers to handle secure API calls to Gemini and to interface with the Umbraco Engage services.
  - **Frontend Components (React):** A client-side application that is injected onto the page to provide the inspection and editing UI.
