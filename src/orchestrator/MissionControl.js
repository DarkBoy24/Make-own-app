import PQueue from 'p-queue';
import logger from '../utils/logger.js';
import path from 'path';
import fs from 'fs-extra';

// Import all agents
import ArchitectAgent from '../agents/ArchitectAgent.js';
import FrontendAgent from '../agents/FrontendAgent.js';
import BackendAgent from '../agents/BackendAgent.js';
import TestingAgent from '../agents/TestingAgent.js';
import ValidationAgent from '../agents/ValidationAgent.js';
import DocumentationAgent from '../agents/DocumentationAgent.js';

/**
 * Mission Control - Orchestrates all agents to build an application
 */
export class MissionControl {
  constructor(config = {}) {
    this.config = config;
    this.agents = {};
    this.results = {};
    this.context = {};
    this.queue = new PQueue({ concurrency: 2 }); // Run max 2 agents in parallel
    
    this.initializeAgents();
  }

  initializeAgents() {
    const agentConfig = this.config.agents || {};

    this.agents = {
      architect: new ArchitectAgent(agentConfig.architect),
      frontend: new FrontendAgent(agentConfig.frontend),
      backend: new BackendAgent(agentConfig.backend),
      testing: new TestingAgent(agentConfig.testing),
      validation: new ValidationAgent(agentConfig.validation),
      documentation: new DocumentationAgent(agentConfig.documentation),
    };

    logger.info('Initialized all agents');
  }

  /**
   * Main orchestration method - builds entire app from prompt
   */
  async buildApp(userPrompt, options = {}) {
    logger.info('🚀 Starting application generation...');
    logger.info(`User prompt: ${userPrompt}`);

    try {
      // Step 1: Prepare output directory
      const outputDir = await this.prepareOutputDirectory(userPrompt, options);
      this.context.outputDir = outputDir;
      this.context.userPrompt = userPrompt;

      logger.info(`Output directory: ${outputDir}`);

      // Step 2: Run Architect Agent (must run first)
      logger.info('\n📐 Phase 1: Architecture Design');
      const architectResult = await this.runAgent('architect', this.context);
      this.results.architect = architectResult;
      this.context.architecture = architectResult.architecture;

      // Step 3: Run Frontend and Backend Agents in parallel
      logger.info('\n💻 Phase 2: Code Generation (Frontend + Backend in parallel)');
      await this.runAgentsInParallel(['frontend', 'backend'], this.context);

      // Step 4: Run Testing Agent
      logger.info('\n🧪 Phase 3: Test Generation');
      const testingResult = await this.runAgent('testing', this.context);
      this.results.testing = testingResult;

      // Step 5: Run Validation Agent
      logger.info('\n✅ Phase 4: Validation and Auto-Fix');
      const validationResult = await this.runAgent('validation', this.context);
      this.results.validation = validationResult;

      if (!validationResult.success) {
        logger.warn('⚠️  Validation completed with issues');
      }

      // Step 6: Run Documentation Agent
      logger.info('\n📚 Phase 5: Documentation');
      const docResult = await this.runAgent('documentation', this.context);
      this.results.documentation = docResult;

      // Step 7: Generate final report
      const report = this.generateReport();
      await this.saveReport(outputDir, report);

      logger.info('\n✨ Application generation completed!');
      logger.info(`📁 Output location: ${outputDir}`);

      return {
        success: validationResult.success,
        outputDir,
        results: this.results,
        report,
      };

    } catch (error) {
      logger.error('Application generation failed:', { error: error.message, stack: error.stack });
      throw error;
    }
  }

  /**
   * Run a single agent
   */
  async runAgent(agentName, context) {
    const agent = this.agents[agentName];
    if (!agent) {
      throw new Error(`Agent not found: ${agentName}`);
    }

    logger.info(`Running ${agentName} agent...`);
    const startTime = Date.now();

    try {
      const result = await agent.run(context);
      const duration = Date.now() - startTime;
      
      logger.info(`✓ ${agentName} completed in ${duration}ms`);
      return result;

    } catch (error) {
      logger.error(`✗ ${agentName} failed:`, { error: error.message });
      throw error;
    }
  }

  /**
   * Run multiple agents in parallel
   */
  async runAgentsInParallel(agentNames, context) {
    const tasks = agentNames.map(name => 
      this.queue.add(() => this.runAgent(name, context))
    );

    const results = await Promise.all(tasks);
    
    agentNames.forEach((name, index) => {
      this.results[name] = results[index];
    });

    return results;
  }

  /**
   * Prepare output directory for generated app
   */
  async prepareOutputDirectory(userPrompt, options) {
    const baseDir = options.outputDir || path.join(process.cwd(), 'generated-apps');
    await fs.ensureDir(baseDir);

    // Create app-specific directory
    const appName = options.appName || this.generateAppName(userPrompt);
    const appDir = path.join(baseDir, appName);

    // If directory exists, add timestamp
    if (await fs.pathExists(appDir)) {
      const timestamp = new Date().getTime();
      return path.join(baseDir, `${appName}-${timestamp}`);
    }

    await fs.ensureDir(appDir);
    return appDir;
  }

  /**
   * Generate app name from prompt
   */
  generateAppName(prompt) {
    // Extract likely app name from prompt or generate one
    const words = prompt.toLowerCase()
      .replace(/[^a-z0-9\s]/g, '')
      .split(' ')
      .filter(w => !['a', 'an', 'the', 'create', 'make', 'build', 'app', 'application'].includes(w))
      .slice(0, 3);

    return words.join('-') || 'generated-app';
  }

  /**
   * Generate final report
   */
  generateReport() {
    const report = {
      timestamp: new Date().toISOString(),
      status: this.results.validation?.success ? 'SUCCESS' : 'COMPLETED_WITH_WARNINGS',
      architecture: this.results.architect?.architecture,
      phases: {
        architect: {
          status: 'completed',
          filesCreated: this.results.architect ? 'architecture defined' : 'failed',
        },
        frontend: {
          status: 'completed',
          filesCreated: this.results.frontend?.filesCreated || 0,
        },
        backend: {
          status: 'completed',
          filesCreated: this.results.backend?.filesCreated || 0,
        },
        testing: {
          status: 'completed',
          filesCreated: this.results.testing?.filesCreated || 0,
        },
        validation: {
          status: this.results.validation?.success ? 'passed' : 'failed',
          attempts: this.results.validation?.attempts || 0,
          details: this.results.validation?.results,
        },
        documentation: {
          status: 'completed',
          filesCreated: this.results.documentation?.filesCreated || 0,
        },
      },
      summary: {
        totalFiles: Object.values(this.results).reduce((sum, r) => sum + (r.filesCreated || 0), 0),
        validationPassed: this.results.validation?.success || false,
      },
    };

    return report;
  }

  /**
   * Save report to output directory
   */
  async saveReport(outputDir, report) {
    const reportPath = path.join(outputDir, 'GENERATION_REPORT.json');
    await fs.writeJSON(reportPath, report, { spaces: 2 });
    logger.info(`Report saved to: ${reportPath}`);
  }

  /**
   * Get current status
   */
  getStatus() {
    return {
      agents: Object.entries(this.agents).map(([name, agent]) => ({
        name,
        ...agent.getStatus(),
      })),
      results: this.results,
    };
  }
}

export default MissionControl;
