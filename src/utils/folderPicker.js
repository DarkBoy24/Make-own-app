/**
 * PowerShell folder picker utility
 * Opens a native Windows folder browser dialog
 */

import { spawn } from 'child_process';
import os from 'os';
import path from 'path';

/**
 * Opens a folder browser dialog in PowerShell
 * @param {string} initialDir - Initial directory to show (optional)
 * @returns {Promise<string|null>} Selected folder path or null if cancelled
 */
export async function selectFolder(initialDir = process.cwd()) {
  // Only works on Windows
  if (os.platform() !== 'win32') {
    throw new Error('Folder picker is only supported on Windows');
  }

  // Normalize the path for PowerShell
  const normalizedPath = path.resolve(initialDir).replace(/\\/g, '\\');

  // PowerShell script to show folder dialog
  // Using STA (Single-Threaded Apartment) for GUI
  const psScript = `
Add-Type -AssemblyName System.Windows.Forms
$folderBrowser = New-Object System.Windows.Forms.FolderBrowserDialog
$folderBrowser.Description = 'Select folder where app will be created'
$folderBrowser.RootFolder = 'MyComputer'
$folderBrowser.SelectedPath = '${normalizedPath}'
$folderBrowser.ShowNewFolderButton = $true

[void][System.Reflection.Assembly]::LoadWithPartialName('System.Windows.Forms')
$result = $folderBrowser.ShowDialog()

if ($result -eq [System.Windows.Forms.DialogResult]::OK) {
    Write-Host $folderBrowser.SelectedPath
}
`;

  return new Promise((resolve) => {
    // Use -Sta flag to ensure GUI works properly
    const ps = spawn('powershell.exe', [
      '-NoProfile',
      '-ExecutionPolicy', 'Bypass',
      '-Sta',  // Single-threaded apartment mode for GUI
      '-Command', psScript
    ]);

    let output = '';
    let errorOutput = '';

    ps.stdout.on('data', (data) => {
      output += data.toString();
    });

    ps.stderr.on('data', (data) => {
      errorOutput += data.toString();
    });

    ps.on('close', (code) => {
      if (errorOutput && errorOutput.trim()) {
        console.error('PowerShell stderr:', errorOutput.trim());
      }

      const selectedPath = output.trim();
      
      if (selectedPath && selectedPath.length > 0) {
        resolve(selectedPath);
      } else {
        resolve(null); // User cancelled or error
      }
    });

    ps.on('error', (error) => {
      console.error('Failed to spawn PowerShell:', error.message);
      resolve(null);
    });
  });
}

export default selectFolder;
