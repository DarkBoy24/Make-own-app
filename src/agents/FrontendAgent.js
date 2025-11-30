import BaseAgent from './BaseAgent.js';
import { FRONTEND_PROMPT, formatPrompt } from '../utils/prompts.js';

/**
 * Frontend Agent - Generates React/Next.js frontend code
 */
export class FrontendAgent extends BaseAgent {
  constructor(config = {}) {
    super('Frontend', config);
  }

  async execute(context) {
    const { architecture, outputDir } = context;
    const fileGen = this.createFileGenerator(outputDir);

    this.logger.info('Generating frontend components...');

    const allFiles = {};

    // Generate components for each feature
    for (const feature of architecture.features) {
      this.logger.info(`Generating UI for feature: ${feature}`);
      const files = await this.generateFeatureComponent(architecture, feature);
      Object.assign(allFiles, files);
    }

    // Generate navigation/routing
    const routingFiles = await this.generateRouting(architecture);
    Object.assign(allFiles, routingFiles);

    // Generate layout components
    const layoutFiles = await this.generateLayout(architecture);
    Object.assign(allFiles, layoutFiles);

    // Generate API client
    const apiFiles = await this.generateAPIClient(architecture);
    Object.assign(allFiles, apiFiles);

    // Write all files
    await fileGen.createFiles(allFiles);

    this.logger.info(`Generated ${Object.keys(allFiles).length} frontend files`);

    return {
      filesCreated: Object.keys(allFiles).length,
      files: Object.keys(allFiles),
    };
  }

  async generateFeatureComponent(architecture, feature) {
    const componentName = this.featureToComponentName(feature);
    const techStack = architecture.techStack.frontend;

    const prompt = formatPrompt(FRONTEND_PROMPT, {
      architecture: JSON.stringify(architecture, null, 2),
      componentName,
      techStack,
    });

    const response = await this.generateJSON(prompt);
    return response.files || {};
  }

  async generateRouting(architecture) {
    const techStack = architecture.techStack.frontend;
    
    if (techStack === 'nextjs') {
      // Next.js uses file-based routing
      return this.generateNextJSRouting(architecture);
    } else {
      // React with React Router
      return this.generateReactRouting(architecture);
    }
  }

  async generateNextJSRouting(architecture) {
    const files = {};

    // Generate app/layout.js
    files['src/app/layout.js'] = `export const metadata = {
  title: '${architecture.appName}',
  description: '${architecture.description}',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}`;

    // Generate app/page.js
    files['src/app/page.js'] = `export default function Home() {
  return (
    <main>
      <h1>Welcome to ${architecture.appName}</h1>
      <p>${architecture.description}</p>
    </main>
  );
}`;

    return files;
  }

  async generateReactRouting(architecture) {
    const files = {};

    files['src/App.jsx'] = `import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import './App.css';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;`;

    files['src/main.jsx'] = `import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);`;

    return files;
  }

  async generateLayout(architecture) {
    const files = {};

    // Generate Header component
    files['src/components/Header.jsx'] = `import './Header.css';

export default function Header() {
  return (
    <header className="header">
      <div className="container">
        <h1 className="logo">${architecture.appName}</h1>
        <nav>
          <a href="/">Home</a>
        </nav>
      </div>
    </header>
  );
}`;

    files['src/components/Header.css'] = `.header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 1rem 0;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 1rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.logo {
  margin: 0;
  font-size: 1.5rem;
}

nav a {
  color: white;
  text-decoration: none;
  margin-left: 2rem;
  transition: opacity 0.3s;
}

nav a:hover {
  opacity: 0.8;
}`;

    // Generate base CSS
    files['src/index.css'] = `* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
  background: linear-gradient(to bottom, #f8f9fa, #e9ecef);
  min-height: 100vh;
  color: #333;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
}

button {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  cursor: pointer;
  font-size: 1rem;
  transition: transform 0.2s, box-shadow 0.2s;
}

button:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

input, textarea {
  width: 100%;
  padding: 0.75rem;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  font-size: 1rem;
  transition: border-color 0.3s;
}

input:focus, textarea:focus {
  outline: none;
  border-color: #667eea;
}`;

    return files;
  }

  async generateAPIClient(architecture) {
    const files = {};

    files['src/utils/api.js'] = `const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

export async function apiRequest(endpoint, options = {}) {
  const url = \`\${API_BASE_URL}\${endpoint}\`;
  
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  };

  // Add auth token if available
  const token = localStorage.getItem('token');
  if (token) {
    config.headers['Authorization'] = \`Bearer \${token}\`;
  }

  try {
    const response = await fetch(url, config);
    
    if (!response.ok) {
      throw new Error(\`API error: \${response.statusText}\`);
    }

    return await response.json();
  } catch (error) {
    console.error('API request failed:', error);
    throw error;
  }
}

export const api = {
  get: (endpoint) => apiRequest(endpoint, { method: 'GET' }),
  post: (endpoint, data) => apiRequest(endpoint, { method: 'POST', body: JSON.stringify(data) }),
  put: (endpoint, data) => apiRequest(endpoint, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (endpoint) => apiRequest(endpoint, { method: 'DELETE' }),
};

export default api;`;

    return files;
  }

  featureToComponentName(feature) {
    // Convert "user authentication" -> "UserAuthentication"
    return feature
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join('');
  }
}

export default FrontendAgent;
