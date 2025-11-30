import BaseAgent from './BaseAgent.js';
import { VALIDATION_FIX_PROMPT, formatPrompt } from '../utils/prompts.js';
import Validator from '../utils/validator.js';
import FileGenerator from '../utils/fileGenerator.js';

/**
 * Validation Agent - Validates code and autonomously fixes issues
 */
export class ValidationAgent extends BaseAgent {
  constructor(config = {}) {
    super('Validation', config);
    this.maxRetries = config.maxRetries || 3;
  }

  async execute(context) {
    const { outputDir, architecture } = context;
    
    this.logger.info('Starting validation process...');

    const validator = new Validator(outputDir);
    let attempt = 0;
    let validationResults = null;

    while (attempt < this.maxRetries) {
      attempt++;
      this.logger.info(`Validation attempt ${attempt}/${this.maxRetries}`);

      // Run validation
      validationResults = await validator.validateAll();

      if (validationResults.success) {
        this.logger.info('✓ All validations passed!');
        return {
          success: true,
          attempts: attempt,
          results: validationResults,
        };
      }

      // If not last attempt, try to fix issues
      if (attempt < this.maxRetries) {
        this.logger.warn('Validation failed, attempting to fix issues...');
        await this.fixIssues(outputDir, validationResults, architecture);
      }
    }

    // Failed after all retries
    this.logger.error('Validation failed after maximum retries');
    return {
      success: false,
      attempts: attempt,
      results: validationResults,
    };
  }

  async fixIssues(outputDir, validationResults, architecture) {
    const fileGen = new FileGenerator(outputDir);

    // Fix linter errors
    if (validationResults.linter && !validationResults.linter.success) {
      this.logger.info('Fixing linter errors...');
      await this.fixLinterErrors(fileGen, validationResults.linter);
    }

    // Fix test failures
    if (validationResults.tests && !validationResults.tests.success) {
      this.logger.info('Fixing test failures...');
      await this.fixTestErrors(fileGen, validationResults.tests);
    }

    // Fix build errors
    if (validationResults.build && !validationResults.build.success) {
      this.logger.info('Fixing build errors...');
      await this.fixBuildErrors(fileGen, validationResults.build);
    }
  }

  async fixLinterErrors(fileGen, linterResults) {
    if (!linterResults.details) return;

    for (const file of linterResults.details) {
      if (file.errorCount === 0) continue;

      try {
        const filePath = file.filePath.replace(fileGen.baseDir + '/', '');
        const fileContent = await fileGen.readFile(filePath);

        // Use AI to fix linter errors
        const prompt = formatPrompt(VALIDATION_FIX_PROMPT, {
          errorType: 'Linter Errors',
          errorMessage: JSON.stringify(file.messages, null, 2),
          stackTrace: '',
          fileContext: fileContent,
        });

        const fix = await this.generateJSON(prompt);
        
        if (fix.fix && fix.fix.changes) {
          let fixedContent = fileContent;
          
          for (const change of fix.fix.changes) {
            fixedContent = fixedContent.replace(change.oldCode, change.newCode);
          }

          await fileGen.createFile(filePath, fixedContent);
          this.logger.info(`Fixed linter errors in ${filePath}`);
        }
      } catch (error) {
        this.logger.error(`Failed to fix linter errors in ${file.filePath}:`, error);
      }
    }
  }

  async fixTestErrors(fileGen, testResults) {
    // Extract error information from test output
    const errorMatch = testResults.output?.match(/FAIL (.+\.test\.js)/);
    
    if (errorMatch) {
      try {
        const testFile = errorMatch[1];
        const fileContent = await fileGen.readFile(testFile);

        const prompt = formatPrompt(VALIDATION_FIX_PROMPT, {
          errorType: 'Test Failure',
          errorMessage: testResults.errors || testResults.output,
          stackTrace: '',
          fileContext: fileContent,
        });

        const fix = await this.generateJSON(prompt);
        
        if (fix.fix && fix.fix.changes) {
          let fixedContent = fileContent;
          
          for (const change of fix.fix.changes) {
            fixedContent = fixedContent.replace(change.oldCode, change.newCode);
          }

          await fileGen.createFile(testFile, fixedContent);
          this.logger.info(`Fixed test errors in ${testFile}`);
        }
      } catch (error) {
        this.logger.error('Failed to fix test errors:', error);
      }
    }
  }

  async fixBuildErrors(fileGen, buildResults) {
    const errorOutput = buildResults.errors || buildResults.output;
    
    // Extract file and error information
    const fileMatch = errorOutput?.match(/Error in (.+\.(js|jsx|ts|tsx))/);
    
    if (fileMatch) {
      try {
        const errorFile = fileMatch[1];
        const fileContent = await fileGen.readFile(errorFile);

        const prompt = formatPrompt(VALIDATION_FIX_PROMPT, {
          errorType: 'Build Error',
          errorMessage: errorOutput,
          stackTrace: '',
          fileContext: fileContent,
        });

        const fix = await this.generateJSON(prompt);
        
        if (fix.fix && fix.fix.changes) {
          let fixedContent = fileContent;
          
          for (const change of fix.fix.changes) {
            fixedContent = fixedContent.replace(change.oldCode, change.newCode);
          }

          await fileGen.createFile(errorFile, fixedContent);
          this.logger.info(`Fixed build errors in ${errorFile}`);
        }
      } catch (error) {
        this.logger.error('Failed to fix build errors:', error);
      }
    }
  }
}

export default ValidationAgent;
