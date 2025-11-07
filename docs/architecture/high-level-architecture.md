# High Level Architecture

### Technical Summary

- **Hybrid architecture:** A client-side React application is dynamically injected onto a web page rendered by Umbraco CMS.
- **Sensitive operations:** Calls to the Gemini API and saving data to Umbraco Engage are proxied through a dedicated .NET API controller running within the Umbraco backoffice.
- **Security:** All credentials and business logic remain on the server, while the client provides a rich, interactive experience.

### Platform and Infrastructure Choice

- **Platform:** Plugin for Umbraco CMS; backend code runs within the Umbraco application's process.
- **Key Services:**
  - Umbraco Backoffice: User authentication and API endpoint hosting.
  - Umbraco Engage API: Reading and writing A/B test variation data.
- **Deployment Host and Regions:** Deployed to the user's existing Umbraco hosting environment.
