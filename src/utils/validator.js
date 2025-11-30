import { execa } from 'execa';
import fs from 'fs-extra';
import path from 'path';
import logger from './logger.js';

/**
 * Code validation utilities
 */
export class Validator {
  constructor(projectPath) {
    this.projectPath = projectPath;
  }

  /**
   * Run npm install
   */
  async installDependencies() {
    try {
      logger.info('Installing dependencies...');
      const { stdout } = await execa('npm', ['install'], {
        cwd: this.projectPath,
        timeout: 300000, // 5 minutes
      });
      logger.info('Dependencies installed successfully');
      return { success: true, output: stdout };
    } catch (error) {
      logger.error('Dependency installation failed:', { error: error.message });
      return { success: false, error: error.message, output: error.stdout };
    }
  }

  /**
   * Run linter
   */
  async runLinter() {
    try {
      logger.info('Running linter...');
      
      // Check if ESLint config exists
      const eslintConfigPath = path.join(this.projectPath, '.eslintrc.json');
      const hasEslintConfig = await fs.pathExists(eslintConfigPath);
      
      if (!hasEslintConfig) {
        logger.warn('No ESLint config found, skipping linting');
        return { success: true, output: 'Skipped - no config' };
      }

      const { stdout } = await execa('npx', ['eslint', '.', '--format=json'], {
        cwd: this.projectPath,
        reject: false,
      });

      const results = JSON.parse(stdout);
      const errorCount = results.reduce((sum, file) => sum + file.errorCount, 0);
      const warningCount = results.reduce((sum, file) => sum + file.warningCount, 0);

      logger.info(`Linting complete: ${errorCount} errors, ${warningCount} warnings`);

      return {
        success: errorCount === 0,
        errors: errorCount,
        warnings: warningCount,
        details: results,
      };
    } catch (error) {
      logger.error('Linting failed:', { error: error.message });
      return { success: false, error: error.message };
    }
  }

  /**
   * Run tests
   */
  async runTests() {
    try {
      logger.info('Running tests...');

      // Check if test script exists in package.json
      const packageJson = await fs.readJSON(path.join(this.projectPath, 'package.json'));
      if (!packageJson.scripts || !packageJson.scripts.test) {
        logger.warn('No test script found, skipping tests');
        return { success: true, output: 'Skipped - no test script' };
      }

      const { stdout, stderr } = await execa('npm', ['test', '--', '--passWithNoTests'], {
        cwd: this.projectPath,
        reject: false,
        timeout: 120000, // 2 minutes
      });

      const success = !stderr.includes('FAIL') && !stdout.includes('FAIL');
      logger.info(`Tests ${success ? 'passed' : 'failed'}`);

      return {
        success,
        output: stdout,
        errors: stderr,
      };
    } catch (error) {
      logger.error('Test execution failed:', { error: error.message });
      return { success: false, error: error.message, output: error.stdout };
    }
  }

  /**
   * Run build
   */
  async runBuild() {
    try {
      logger.info('Running build...');

      // Check if build script exists
      const packageJson = await fs.readJSON(path.join(this.projectPath, 'package.json'));
      if (!packageJson.scripts || !packageJson.scripts.build) {
        logger.warn('No build script found, skipping build');
        return { success: true, output: 'Skipped - no build script' };
      }

      const { stdout, stderr } = await execa('npm', ['run', 'build'], {
        cwd: this.projectPath,
        reject: false,
        timeout: 180000, // 3 minutes
      });

      const success = !stderr.includes('error') && !stdout.includes('error');
      logger.info(`Build ${success ? 'succeeded' : 'failed'}`);

      return {
        success,
        output: stdout,
        errors: stderr,
      };
    } catch (error) {
      logger.error('Build failed:', { error: error.message });
      return { success: false, error: error.message, output: error.stdout };
    }
  }

  /**
   * Check syntax of a file
   */
  async checkSyntax(filePath) {
    try {
      const fullPath = path.join(this.projectPath, filePath);
      const content = await fs.readFile(fullPath, 'utf-8');

      // Basic syntax check by attempting to parse
      if (filePath.endsWith('.json')) {
        JSON.parse(content);
      }

      return { valid: true };
    } catch (error) {
      return {
        valid: false,
        error: error.message,
        line: error.lineNumber,
      };
    }
  }

  /**
   * Validate entire project
   */
  async validateAll() {
    const results = {
      dependencies: null,
      linter: null,
      tests: null,
      build: null,
      success: false,
    };

    // Install dependencies
    results.dependencies = await this.installDependencies();
    if (!results.dependencies.success) {
      return results;
    }

    // Run linter
    results.linter = await this.runLinter();

    // Run tests
    results.tests = await this.runTests();

    // Run build
    results.build = await this.runBuild();

    // Overall success if all steps passed
    results.success =
      results.dependencies.success &&
      results.linter.success &&
      results.tests.success &&
      results.build.success;

    return results;
  }
}

export default Validator;
