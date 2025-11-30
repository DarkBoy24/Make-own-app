import BaseAgent from './BaseAgent.js';
import { ARCHITECT_PROMPT, formatPrompt } from '../utils/prompts.js';
import path from 'path';

/**
 * Architect Agent - Designs application architecture
 */
export class ArchitectAgent extends BaseAgent {
  constructor(config = {}) {
    super('Architect', config);
  }

  async execute(context) {
    const { userPrompt, outputDir } = context;

    this.logger.info('Analyzing application requirements...');

    // Generate architecture using AI
    const prompt = formatPrompt(ARCHITECT_PROMPT, { userPrompt });
    const architecture = await this.generateJSON(prompt);

    this.logger.info(`Architecture designed for: ${architecture.appName}`);
    this.logger.debug('Architecture:', architecture);

    // Create project directories
    const fileGen = this.createFileGenerator(outputDir);
    await this.createDirectoryStructure(fileGen, architecture);

    // Create initial configuration files
    await this.createInitialFiles(fileGen, architecture);

    return {
      architecture,
      appName: architecture.appName,
      techStack: architecture.techStack,
      features: architecture.features,
      apiEndpoints: architecture.apiEndpoints,
      dataModels: architecture.dataModels,
    };
  }

  async createDirectoryStructure(fileGen, architecture) {
    const dirs = [];

    // Add frontend directories
    if (architecture.directoryStructure.frontend) {
      dirs.push(...architecture.directoryStructure.frontend);
    }

    // Add backend directories
    if (architecture.directoryStructure.backend) {
      dirs.push(...architecture.directoryStructure.backend);
    }

    // Add shared directories
    if (architecture.directoryStructure.shared) {
      dirs.push(...architecture.directoryStructure.shared);
    }

    await fileGen.createDirectories(dirs);
    this.logger.info(`Created ${dirs.length} directories`);
  }

  async createInitialFiles(fileGen, architecture) {
    const files = {};

    // Create package.json for frontend
    if (architecture.techStack.frontend) {
      files['package.json'] = this.generatePackageJson(architecture);
    }

    // Create backend package.json
    if (architecture.techStack.backend === 'express') {
      files['backend/package.json'] = this.generateBackendPackageJson(architecture);
    }

    // Create Python requirements.txt
    if (architecture.techStack.backend === 'fastapi') {
      files['backend/requirements.txt'] = this.generateRequirementsTxt(architecture);
    }

    // Create .env.example
    files['.env.example'] = this.generateEnvExample(architecture);

    // Create .gitignore
    files['.gitignore'] = this.generateGitignore();

    await fileGen.createFiles(files);
    this.logger.info(`Created ${Object.keys(files).length} initial configuration files`);
  }

  generatePackageJson(architecture) {
    const { appName, techStack } = architecture;
    
    const pkg = {
      name: appName,
      version: '1.0.0',
      description: architecture.description,
      private: true,
      scripts: {},
      dependencies: {},
      devDependencies: {},
    };

    // Add dependencies based on tech stack
    if (techStack.frontend === 'react') {
      pkg.dependencies = {
        'react': '^18.2.0',
        'react-dom': '^18.2.0',
        'react-router-dom': '^6.20.0',
      };
      pkg.devDependencies = {
        'vite': '^5.0.0',
        '@vitejs/plugin-react': '^4.2.0',
      };
      pkg.scripts = {
        'dev': 'vite',
        'build': 'vite build',
        'preview': 'vite preview',
        'test': 'vitest',
      };
    } else if (techStack.frontend === 'nextjs') {
      pkg.dependencies = {
        'next': '^14.0.0',
        'react': '^18.2.0',
        'react-dom': '^18.2.0',
      };
      pkg.scripts = {
        'dev': 'next dev',
        'build': 'next build',
        'start': 'next start',
        'lint': 'next lint',
        'test': 'jest',
      };
    }

    // Add auth dependencies if JWT
    if (techStack.authentication === 'jwt') {
      pkg.dependencies['jsonwebtoken'] = '^9.0.2';
      pkg.dependencies['bcryptjs'] = '^2.4.3';
    }

    return JSON.stringify(pkg, null, 2);
  }

  generateBackendPackageJson(architecture) {
    const { appName } = architecture;
    
    return JSON.stringify({
      name: `${appName}-backend`,
      version: '1.0.0',
      type: 'module',
      scripts: {
        'start': 'node src/index.js',
        'dev': 'nodemon src/index.js',
        'test': 'jest',
      },
      dependencies: {
        'express': '^4.18.2',
        'cors': '^2.8.5',
        'dotenv': '^16.3.1',
        'mongoose': architecture.techStack.database === 'mongodb' ? '^8.0.0' : undefined,
        'pg': architecture.techStack.database === 'postgresql' ? '^8.11.3' : undefined,
        'jsonwebtoken': '^9.0.2',
        'bcryptjs': '^2.4.3',
      },
      devDependencies: {
        'nodemon': '^3.0.1',
        'jest': '^29.7.0',
      },
    }, null, 2);
  }

  generateRequirementsTxt(architecture) {
    const requirements = [
      'fastapi==0.104.1',
      'uvicorn==0.24.0',
      'pydantic==2.5.0',
      'python-dotenv==1.0.0',
    ];

    if (architecture.techStack.database === 'mongodb') {
      requirements.push('pymongo==4.6.0');
    } else if (architecture.techStack.database === 'postgresql') {
      requirements.push('psycopg2-binary==2.9.9');
      requirements.push('sqlalchemy==2.0.23');
    }

    if (architecture.techStack.authentication === 'jwt') {
      requirements.push('pyjwt==2.8.0');
      requirements.push('passlib==1.7.4');
    }

    return requirements.join('\n');
  }

  generateEnvExample(architecture) {
    const lines = [
      '# Database Configuration',
    ];

    if (architecture.techStack.database === 'mongodb') {
      lines.push('MONGODB_URI=mongodb://localhost:27017/dbname');
    } else if (architecture.techStack.database === 'postgresql') {
      lines.push('DATABASE_URL=postgresql://user:password@localhost:5432/dbname');
    }

    lines.push('');
    lines.push('# Authentication');
    lines.push('JWT_SECRET=your-secret-key-here');
    lines.push('JWT_EXPIRATION=7d');
    
    lines.push('');
    lines.push('# Server');
    lines.push('PORT=3000');
    lines.push('NODE_ENV=development');

    return lines.join('\n');
  }

  generateGitignore() {
    return `node_modules/
.env
.env.local
dist/
build/
*.log
.DS_Store
coverage/
.vscode/
.idea/
__pycache__/
*.pyc
.pytest_cache/`;
  }
}

export default ArchitectAgent;
