/**
 * Test the folder picker directly
 */

import selectFolder from './src/utils/folderPicker.js';
import chalk from 'chalk';

console.log(chalk.blue('\n🧪 Testing Folder Picker\n'));
console.log('Opening folder dialog...');
console.log('Please select a folder in the dialog that appears.\n');

try {
  const selectedPath = await selectFolder();
  
  if (selectedPath) {
    console.log(chalk.green('✓ Folder selected:'), selectedPath);
  } else {
    console.log(chalk.yellow('✗ No folder selected (user cancelled or dialog failed)'));
  }
} catch (error) {
  console.error(chalk.red('Error:'), error.message);
}
