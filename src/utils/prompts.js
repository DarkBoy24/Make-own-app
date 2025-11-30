/**
 * AI Prompt templates for each agent
 */

export const ARCHITECT_PROMPT = `You are an expert software architect. Analyze the following application idea and create a comprehensive technical architecture.

Application Idea: {userPrompt}

Provide a JSON response with the following structure:
{
  "appName": "kebab-case-name",
  "description": "Brief description",
  "techStack": {
    "frontend": "react|nextjs|vite-react",
    "backend": "express|fastapi",
    "database": "mongodb|postgresql|sqlite",
    "authentication": "jwt|oauth"
  },
  "features": ["feature1", "feature2"],
  "directoryStructure": {
    "frontend": ["src/", "src/components/", "src/pages/", "public/"],
    "backend": ["src/", "src/routes/", "src/models/", "src/middleware/"],
    "shared": ["tests/", "docs/"]
  },
  "apiEndpoints": [
    {"method": "GET|POST|PUT|DELETE", "path": "/api/...", "description": "..."}
  ],
  "dataModels": [
    {"name": "ModelName", "fields": {"fieldName": "type"}}
  ]
}

Be specific and comprehensive. Design for production quality.`;

export const FRONTEND_PROMPT = `You are an expert frontend developer. Create React/Next.js components and pages based on this architecture.

Architecture: {architecture}
Component to create: {componentName}
Tech Stack: {techStack}

Generate complete, production-ready code with:
- Proper imports and exports
- State management (useState, useEffect as needed)
- Error handling
- Loading states
- Responsive design with CSS
- TypeScript types if applicable
- Comments for complex logic

Return a JSON object:
{
  "files": {
    "relative/path/to/file.jsx": "complete file content",
    "relative/path/to/styles.css": "complete css content"
  }
}`;

export const BACKEND_PROMPT = `You are an expert backend developer. Create server-side code based on this architecture.

Architecture: {architecture}
Component to create: {componentName}
Tech Stack: {techStack}

Generate production-ready backend code with:
- RESTful API routes
- Input validation
- Error handling middleware
- Database models with proper schemas
- Authentication/authorization
- Environment variable usage
- Security best practices

Return a JSON object:
{
  "files": {
    "relative/path/to/file.js": "complete file content"
  }
}`;

export const TESTING_PROMPT = `You are an expert QA engineer. Write comprehensive tests for this application.

Architecture: {architecture}
Code Context: {codeContext}
Tech Stack: {techStack}

Generate test files with:
- Unit tests for components/functions
- Integration tests for API endpoints
- E2E tests for critical user flows
- Test fixtures and mocks
- Good test coverage
- Clear test descriptions

Return a JSON object:
{
  "files": {
    "tests/unit/component.test.js": "complete test file",
    "tests/integration/api.test.js": "complete test file"
  }
}`;

export const VALIDATION_FIX_PROMPT = `You are an expert debugger. Fix the following error in the codebase.

Error Type: {errorType}
Error Message: {errorMessage}
Stack Trace: {stackTrace}
File Context: {fileContext}

Analyze the error and provide a fix. Return a JSON object:
{
  "diagnosis": "Explanation of the error",
  "fix": {
    "filePath": "relative/path/to/file",
    "changes": [
      {
        "line": 42,
        "oldCode": "const x = undefined;",
        "newCode": "const x = null;",
        "reason": "Explanation"
      }
    ]
  },
  "preventionAdvice": "How to prevent this in future"
}`;

export const DOCUMENTATION_PROMPT = `You are a technical writer. Create comprehensive documentation for this application.

Architecture: {architecture}
Tech Stack: {techStack}
Features: {features}

Generate:
1. README.md with:
   - Project overview
   - Features list
   - Tech stack
   - Installation instructions
   - Usage guide
   - Environment variables
   - API documentation
   - Contributing guidelines

2. API_DOCS.md with:
   - All endpoints
   - Request/response examples
   - Authentication details

Return a JSON object:
{
  "files": {
    "README.md": "complete markdown content",
    "API_DOCS.md": "complete markdown content"
  }
}`;

/**
 * Format a prompt with variables
 */
export function formatPrompt(template, variables) {
  let formatted = template;
  for (const [key, value] of Object.entries(variables)) {
    const placeholder = `{${key}}`;
    const replacement = typeof value === 'object' ? JSON.stringify(value, null, 2) : value;
    formatted = formatted.replace(new RegExp(placeholder, 'g'), replacement);
  }
  return formatted;
}
