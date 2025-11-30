#!/usr/bin/env node

import { Command } from 'commander';
import chalk from 'chalk';
import ora from 'ora';
import dotenv from 'dotenv';
import fs from 'fs-extra';
import path from 'path';
import { fileURLToPath } from 'url';
import MissionControl from '../orchestrator/MissionControl.js';
import logger from '../utils/logger.js';
import selectFolder from '../utils/folderPicker.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const program = new Command();

program
  .name('make-my-app')
  .description('Autonomous full-stack application generator')
  .version('1.0.0');

/**
 * Create command - Generate a new app from prompt
 */
program
  .command('create <prompt>')
  .description('Create a new full-stack application from a prompt')
  .option('-d, --directory <path>', 'Directory where app will be created (default: ./generated-apps)')
  .option('-o, --output <path>', 'Alias for --directory')
  .option('-n, --name <name>', 'Custom app name (otherwise inferred from prompt)')
  .option('--here', 'Create app in current directory')
  .option('--select', 'Open folder picker to choose location (PowerShell)')
  .action(async (prompt, options) => {
    console.log(chalk.bold.blue('\n🚀 Make My App - Autonomous Generator\n'));

    // Handle directory options
    let outputDir;
    
    if (options.select) {
      // Open folder picker dialog
      console.log(chalk.cyan('📂 Opening folder picker...'));
      const selectedPath = await selectFolder();
      
      if (!selectedPath) {
        console.log(chalk.yellow('❌ No folder selected. Operation cancelled.'));
        process.exit(0);
      }
      
      outputDir = selectedPath;
      console.log(chalk.green(`✓ Selected: ${outputDir}\n`));
    } else if (options.here) {
      outputDir = process.cwd();
      console.log(chalk.yellow('⚠️  Creating app in current directory'));
    } else {
      outputDir = options.directory || options.output || './generated-apps';
    }

    // Verify environment variables
    const envCheck = checkEnvironment();
    if (!envCheck.valid) {
      console.error(chalk.red('❌ Configuration error:'));
      console.error(chalk.yellow(envCheck.message));
      console.error(chalk.gray('\nPlease check your .env file and ensure you have set the required API keys.'));
      process.exit(1);
    }

    const spinner = ora('Initializing...').start();

    try {
      // Load configuration
      const configPath = path.join(process.cwd(), 'config', 'default.json');
      const config = await fs.readJSON(configPath);

      spinner.text = 'Creating Mission Control...';
      const missionControl = new MissionControl(config);

      spinner.succeed('Mission Control initialized');
      console.log('');

      // Build the app
      spinner.start('Starting application generation...');
      
      const result = await missionControl.buildApp(prompt, {
        outputDir: outputDir,
        appName: options.name,
      });

      spinner.succeed('Application generation completed!');

      // Display results
      console.log('');
      console.log(chalk.bold.green('✨ Generation Summary\n'));
      console.log(chalk.cyan('📁 Location:'), result.outputDir);
      console.log(chalk.cyan('📊 Status:'), result.success ? chalk.green('SUCCESS') : chalk.yellow('COMPLETED WITH WARNINGS'));
      console.log(chalk.cyan('📝 Files Created:'), result.report.summary.totalFiles);
      console.log(chalk.cyan('✅ Validation:'), result.report.summary.validationPassed ? chalk.green('PASSED') : chalk.yellow('FAILED'));
      console.log('');

      // Display next steps
      console.log(chalk.bold('🎯 Next Steps:\n'));
      console.log(chalk.gray(`  cd ${result.outputDir}`));
      console.log(chalk.gray('  npm install'));
      console.log(chalk.gray('  npm run dev'));
      console.log('');

      if (!result.success) {
        console.log(chalk.yellow('⚠️  Note: Some validation checks failed. Review the logs for details.'));
        console.log(chalk.gray('Check GENERATION_REPORT.json for more information.\n'));
      }

    } catch (error) {
      spinner.fail('Generation failed');
      console.error(chalk.red('\n❌ Error:'), error.message);
      console.error(chalk.gray(error.stack));
      process.exit(1);
    }
  });

/**
 * Config command - Configure AI provider and settings
 */
program
  .command('config')
  .description('Configure AI provider and settings')
  .action(async () => {
    console.log(chalk.bold.blue('\n⚙️  Configuration\n'));

    const envPath = path.join(process.cwd(), '.env');
    const envExists = await fs.pathExists(envPath);

    if (!envExists) {
      console.log(chalk.yellow('No .env file found. Copy .env.example to .env and configure your settings.'));
      const examplePath = path.join(process.cwd(), '.env.example');
      await fs.copyFile(examplePath, envPath);
      console.log(chalk.green('✓ Created .env file from template'));
    }

    console.log(chalk.cyan('\nCurrent AI Provider:'), process.env.AI_PROVIDER || 'not set');
    console.log(chalk.gray(`\nEdit ${envPath} to configure your settings.`));
    console.log('');
  });

/**
 * Info command - Display system information
 */
program
  .command('info')
  .description('Display system information')
  .action(() => {
    console.log(chalk.bold.blue('\n📋 System Information\n'));
    
    const envCheck = checkEnvironment();
    
console.log(chalk.cyan('AI Provider:'), process.env.AI_PROVIDER || 'not configured');
    console.log(chalk.cyan('Environment:'), envCheck.valid ? chalk.green('Valid') : chalk.red('Invalid'));
    console.log(chalk.cyan('Output Directory:'), process.env.OUTPUT_DIR || './generated-apps');
    console.log('');

    if (!envCheck.valid) {
      console.log(chalk.yellow('⚠️  Configuration issue:'), envCheck.message);
    }
  });

/**
 * Check environment configuration
 */
function checkEnvironment() {
  const provider = process.env.AI_PROVIDER;

  if (!provider) {
    return {
      valid: false,
      message: 'AI_PROVIDER not set in .env file',
    };
  }

  // Check for required API keys based on provider
  switch (provider) {
    case 'openai':
      if (!process.env.OPENAI_API_KEY) {
        return {
          valid: false,
          message: 'OPENAI_API_KEY not set for OpenAI provider',
        };
      }
      break;
    case 'anthropic':
      if (!process.env.ANTHROPIC_API_KEY) {
        return {
          valid: false,
          message: 'ANTHROPIC_API_KEY not set for Anthropic provider',
        };
      }
      break;
    case 'google':
      if (!process.env.GOOGLE_API_KEY) {
        return {
          valid: false,
          message: 'GOOGLE_API_KEY not set for Google provider',
        };
      }
      break;
    case 'local':
      // Local provider doesn't require API key
      break;
    default:
      return {
        valid: false,
        message: `Unknown AI provider: ${provider}`,
      };
  }

  return { valid: true };
}

// Parse command line arguments
program.parse();
