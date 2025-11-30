import fs from 'fs-extra';
import path from 'path';
import logger from './logger.js';

/**
 * File generation utilities with safety checks
 */
export class FileGenerator {
  constructor(baseDir) {
    this.baseDir = baseDir;
  }

  /**
   * Create a file with content
   */
  async createFile(relativePath, content) {
    try {
      const fullPath = path.join(this.baseDir, relativePath);
      
      // Ensure the file path is within baseDir (security check)
      const resolvedPath = path.resolve(fullPath);
      const resolvedBase = path.resolve(this.baseDir);
      
      if (!resolvedPath.startsWith(resolvedBase)) {
        throw new Error(`Security violation: Attempted to write outside base directory`);
      }

      // Ensure parent directory exists
      await fs.ensureDir(path.dirname(fullPath));

      // Write file
      await fs.writeFile(fullPath, content, 'utf-8');
      logger.debug(`Created file: ${relativePath}`);

      return fullPath;
    } catch (error) {
      logger.error(`Failed to create file ${relativePath}:`, { error: error.message });
      throw error;
    }
  }

  /**
   * Create multiple files from a file map
   */
  async createFiles(fileMap) {
    const results = [];
    
    for (const [relativePath, content] of Object.entries(fileMap)) {
      const fullPath = await this.createFile(relativePath, content);
      results.push({ path: relativePath, fullPath });
    }

    return results;
  }

  /**
   * Create directory structure
   */
  async createDirectories(dirs) {
    for (const dir of dirs) {
      const fullPath = path.join(this.baseDir, dir);
      await fs.ensureDir(fullPath);
      logger.debug(`Created directory: ${dir}`);
    }
  }

  /**
   * Read file content
   */
  async readFile(relativePath) {
    const fullPath = path.join(this.baseDir, relativePath);
    return await fs.readFile(fullPath, 'utf-8');
  }

  /**
   * Check if file exists
   */
  async fileExists(relativePath) {
    const fullPath = path.join(this.baseDir, relativePath);
    return await fs.pathExists(fullPath);
  }

  /**
   * List files in directory
   */
  async listFiles(relativePath = '.') {
    const fullPath = path.join(this.baseDir, relativePath);
    const files = await fs.readdir(fullPath);
    return files;
  }

  /**
   * Copy file or directory
   */
  async copy(src, dest) {
    const srcPath = path.join(this.baseDir, src);
    const destPath = path.join(this.baseDir, dest);
    await fs.copy(srcPath, destPath);
    logger.debug(`Copied ${src} to ${dest}`);
  }

  /**
   * Delete file or directory
   */
  async delete(relativePath) {
    const fullPath = path.join(this.baseDir, relativePath);
    await fs.remove(fullPath);
    logger.debug(`Deleted: ${relativePath}`);
  }
}

export default FileGenerator;
