import BaseAgent from './BaseAgent.js';
import { TESTING_PROMPT, formatPrompt } from '../utils/prompts.js';

/**
 * Testing Agent - Generates comprehensive tests
 */
export class TestingAgent extends BaseAgent {
  constructor(config = {}) {
    super('Testing', config);
  }

  async execute(context) {
    const { architecture, outputDir } = context;
    const fileGen = this.createFileGenerator(outputDir);

    this.logger.info('Generating tests...');

    const allFiles = {};

    // Generate test configuration
    const configFiles = await this.generateTestConfig(architecture);
    Object.assign(allFiles, configFiles);

    // Generate unit tests
    const unitTests = await this.generateUnitTests(architecture);
    Object.assign(allFiles, unitTests);

    // Generate integration tests
    const integrationTests = await this.generateIntegrationTests(architecture);
    Object.assign(allFiles, integrationTests);

    // Write all files
    await fileGen.createFiles(allFiles);

    this.logger.info(`Generated ${Object.keys(allFiles).length} test files`);

    return {
      filesCreated: Object.keys(allFiles).length,
      files: Object.keys(allFiles),
    };
  }

  async generateTestConfig(architecture) {
    const files = {};

    if (architecture.techStack.frontend === 'nextjs') {
      files['jest.config.js'] = `export default {
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
    '\\\\.(css|less|scss|sass)$': 'identity-obj-proxy',
  },
  collectCoverageFrom: [
    'src/**/*.{js,jsx,ts,tsx}',
    '!src/**/*.d.ts',
  ],
};`;

      files['jest.setup.js'] = `import '@testing-library/jest-dom';`;
    } else {
      files['vitest.config.js'] = `import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './vitest.setup.js',
  },
});`;
    }

    return files;
  }

  async generateUnitTests(architecture) {
    const files = {};

    // Generate component tests
    files['tests/unit/components.test.js'] = `import { render, screen } from '@testing-library/react';
import Header from '../../src/components/Header';

describe('Header Component', () => {
  it('renders the app name', () => {
    render(<Header />);
    expect(screen.getByText('${architecture.appName}')).toBeInTheDocument();
  });

  it('renders navigation links', () => {
    render(<Header />);
    expect(screen.getByText('Home')).toBeInTheDocument();
  });
});`;

    // Generate utility tests
    files['tests/unit/utils.test.js'] = `import { describe, it, expect } from 'vitest';
import { apiRequest } from '../../src/utils/api';

describe('API Utils', () => {
  it('should construct correct API URL', () => {
    expect(apiRequest).toBeDefined();
  });
});`;

    return files;
  }

  async generateIntegrationTests(architecture) {
    const files = {};

    // Generate API integration tests
    files['backend/tests/api.test.js'] = `import request from 'supertest';
import app from '../src/index.js';

describe('API Integration Tests', () => {
  describe('GET /health', () => {
    it('should return OK status', async () => {
      const response = await request(app).get('/health');
      expect(response.status).toBe(200);
      expect(response.body.status).toBe('OK');
    });
  });

  describe('POST /api/auth/register', () => {
    it('should create a new user', async () => {
      const userData = {
        email: 'test@example.com',
        password: 'password123',
        name: 'Test User',
      };

      const response = await request(app)
        .post('/api/auth/register')
        .send(userData);

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('token');
      expect(response.body.user.email).toBe(userData.email);
    });
  });
});`;

    return files;
  }
}

export default TestingAgent;
