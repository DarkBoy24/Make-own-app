import AIProvider from '../utils/aiProvider.js';
import { createAgentLogger } from '../utils/logger.js';
import FileGenerator from '../utils/fileGenerator.js';

/**
 * Base Agent class - all agents inherit from this
 */
export class BaseAgent {
  constructor(name, config = {}) {
    this.name = name;
    this.config = config;
    this.logger = createAgentLogger(name);
    this.aiProvider = new AIProvider(config.aiConfig);
    this.status = 'idle'; // idle, running, completed, failed
    this.result = null;
    this.error = null;
  }

  /**
   * Execute the agent's task
   * Must be implemented by child classes
   */
  async execute(context) {
    throw new Error(`Agent ${this.name} must implement execute() method`);
  }

  /**
   * Run the agent
   */
  async run(context) {
    this.logger.info(`Starting agent: ${this.name}`);
    this.status = 'running';

    try {
      this.result = await this.execute(context);
      this.status = 'completed';
      this.logger.info(`Agent ${this.name} completed successfully`);
      return this.result;
    } catch (error) {
      this.status = 'failed';
      this.error = error;
      this.logger.error(`Agent ${this.name} failed:`, { error: error.message });
      throw error;
    }
  }

  /**
   * Generate AI response
   */
  async generateAI(prompt, options = {}) {
    this.logger.debug('Requesting AI generation');
    const response = await this.aiProvider.generate(prompt, options);
    return response;
  }

  /**
   * Generate and extract JSON from AI
   */
  async generateJSON(prompt, options = {}) {
    const response = await this.generateAI(prompt, options);
    return this.aiProvider.extractJSON(response);
  }

  /**
   * Create file generator for output directory
   */
  createFileGenerator(outputDir) {
    return new FileGenerator(outputDir);
  }

  /**
   * Get agent status
   */
  getStatus() {
    return {
      name: this.name,
      status: this.status,
      result: this.result,
      error: this.error ? this.error.message : null,
    };
  }

  /**
   * Reset agent state
   */
  reset() {
    this.status = 'idle';
    this.result = null;
    this.error = null;
  }
}

export default BaseAgent;
