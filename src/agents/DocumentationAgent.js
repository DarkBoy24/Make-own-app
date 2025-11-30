import BaseAgent from './BaseAgent.js';
import { DOCUMENTATION_PROMPT, formatPrompt } from '../utils/prompts.js';

/**
 * Documentation Agent - Creates README and API documentation
 */
export class DocumentationAgent extends BaseAgent {
  constructor(config = {}) {
    super('Documentation', config);
  }

  async execute(context) {
    const { architecture, outputDir } = context;
    const fileGen = this.createFileGenerator(outputDir);

    this.logger.info('Generating documentation...');

    const allFiles = {};

    // Generate README
    const readme = await this.generateREADME(architecture);
    allFiles['README.md'] = readme;

    // Generate API documentation
    const apiDocs = await this.generateAPIDocs(architecture);
    allFiles['docs/API.md'] = apiDocs;

    // Generate contributing guide
    allFiles['CONTRIBUTING.md'] = this.generateContributingGuide();

    // Write all files
    await fileGen.createFiles(allFiles);

    this.logger.info(`Generated ${Object.keys(allFiles).length} documentation files`);

    return {
      filesCreated: Object.keys(allFiles).length,
      files: Object.keys(allFiles),
    };
  }

  async generateREADME(architecture) {
    const prompt = formatPrompt(DOCUMENTATION_PROMPT, {
      architecture: JSON.stringify(architecture, null, 2),
      techStack: JSON.stringify(architecture.techStack, null, 2),
      features: architecture.features.join(', '),
    });

    const response = await this.generateJSON(prompt);
    return response.files['README.md'] || this.generateBasicREADME(architecture);
  }

  generateBasicREADME(architecture) {
    const { appName, description, techStack, features } = architecture;

    return `# ${appName}

${description}

## 🚀 Features

${features.map(f => `- ${f}`).join('\n')}

## 🛠️ Tech Stack

- **Frontend:** ${techStack.frontend}
- **Backend:** ${techStack.backend}
- **Database:** ${techStack.database}
- **Authentication:** ${techStack.authentication}

## 📋 Prerequisites

- Node.js 18+ (for frontend and Express backend)
- Python 3.9+ (for FastAPI backend)
- ${techStack.database === 'mongodb' ? 'MongoDB' : techStack.database === 'postgresql' ? 'PostgreSQL' : 'SQLite'}

## 🔧 Installation

### Frontend

\`\`\`bash
npm install
\`\`\`

### Backend

\`\`\`bash
cd backend
npm install  # For Express
# OR
pip install -r requirements.txt  # For FastAPI
\`\`\`

## ⚙️ Configuration

Create a \`.env\` file in the root directory:

\`\`\`env
${techStack.database === 'mongodb' ? 'MONGODB_URI=mongodb://localhost:27017/dbname' : 'DATABASE_URL=postgresql://localhost:5432/dbname'}
JWT_SECRET=your-secret-key
PORT=3000
NODE_ENV=development
\`\`\`

## 🚀 Running the Application

### Development Mode

\`\`\`bash
# Frontend
npm run dev

# Backend (in another terminal)
cd backend
npm run dev  # Express
# OR
uvicorn main:app --reload  # FastAPI
\`\`\`

### Production Mode

\`\`\`bash
# Build frontend
npm run build

# Start backend
cd backend
npm start  # Express
# OR
uvicorn main:app --host 0.0.0.0 --port 8000  # FastAPI
\`\`\`

## 🧪 Testing

\`\`\`bash
# Run all tests
npm test

# Run tests with coverage
npm test -- --coverage
\`\`\`

## 📚 API Documentation

See [API Documentation](docs/API.md) for detailed API endpoint information.

## 🤝 Contributing

Please read [CONTRIBUTING.md](CONTRIBUTING.md) for details on our code of conduct and the process for submitting pull requests.

## 📝 License

This project is licensed under the MIT License.

## 📧 Contact

For questions or support, please open an issue in the repository.
`;
  }

  async generateAPIDocs(architecture) {
    const endpoints = architecture.apiEndpoints || [];

    let docs = `# API Documentation

Base URL: \`http://localhost:3001/api\`

## Authentication

Most endpoints require authentication using JWT tokens.

Include the token in the Authorization header:

\`\`\`
Authorization: Bearer <your_token>
\`\`\`

## Endpoints

`;

    // Group endpoints by resource
    const grouped = {};
    for (const endpoint of endpoints) {
      const resource = endpoint.path.split('/')[2] || 'General';
      if (!grouped[resource]) grouped[resource] = [];
      grouped[resource].push(endpoint);
    }

    for (const [resource, resourceEndpoints] of Object.entries(grouped)) {
      docs += `\n### ${resource.charAt(0).toUpperCase() + resource.slice(1)}\n\n`;

      for (const endpoint of resourceEndpoints) {
        docs += `#### ${endpoint.method} ${endpoint.path}\n\n`;
        docs += `${endpoint.description}\n\n`;
        
        if (endpoint.method === 'POST' || endpoint.method === 'PUT') {
          docs += `**Request Body:**\n\n\`\`\`json\n{\n  "example": "data"\n}\n\`\`\`\n\n`;
        }

        docs += `**Response:**\n\n\`\`\`json\n{\n  "success": true,\n  "data": {}\n}\n\`\`\`\n\n`;
        docs += `---\n\n`;
      }
    }

    return docs;
  }

  generateContributingGuide() {
    return `# Contributing Guide

Thank you for your interest in contributing!

## Development Setup

1. Fork the repository
2. Clone your fork
3. Install dependencies
4. Create a feature branch
5. Make your changes
6. Write/update tests
7. Ensure all tests pass
8. Submit a pull request

## Code Style

- Use ESLint and Prettier for code formatting
- Follow existing code conventions
- Write meaningful commit messages

## Testing

- Write tests for new features
- Ensure all tests pass before submitting PR
- Aim for good test coverage

## Pull Request Process

1. Update README if needed
2. Update documentation
3. Link any related issues
4. Request review from maintainers

## Code of Conduct

Be respectful, inclusive, and professional in all interactions.
`;
  }
}

export default DocumentationAgent;
