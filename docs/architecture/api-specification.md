# API Specification

### REST API Specification

```yaml
openapi: 3.0.0
info:
  title: Umbraco Engage Inspector API
  version: "1.0.0"
  description: API for the Engage Inspector plugin to save A/B test variations and generate code via Gemini.
servers:
  - url: /umbraco/api/EngageInspector/
    description: Umbraco API Controller Base Path
paths:
  /save:
    post:
      summary: Save CSS and JS to an A/B test variation
      security:
        - umbracoAuth: []
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/EngageVariationPayload'
      responses:
        '200':
          description: Successfully saved the variation.
  /generate:
    post:
      summary: Generate code from a natural language prompt
      security:
        - umbracoAuth: []
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/GeminiRequestPayload'
      responses:
        '200':
          description: Successfully generated code.
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/GeminiResponsePayload'
  /healthcheck:
    get:
      summary: Health check endpoint
      responses:
        '200':
          description: Service is running.
components:
  schemas:
    EngageVariationPayload:
      type: object
      properties:
        id: { type: string }
        css: { type: string }
        javascript: { type: string }
    GeminiRequestPayload:
      type: object
      properties:
        prompt: { type: string }
        elementSelector: { type: string }
    GeminiResponsePayload:
      type: object
      properties:
        css: { type: string }
        javascript: { type: string }
  securitySchemes:
    umbracoAuth:
      type: http
      scheme: cookie
```
