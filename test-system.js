/**
 * Quick test to verify the system is working
 */

import MissionControl from './src/orchestrator/MissionControl.js';
import fs from 'fs-extra';
import path from 'path';

console.log('🧪 Testing Make My App System\n');

// Test 1: Environment check
console.log('Test 1: Environment Configuration');
const hasProvider = !!process.env.AI_PROVIDER;
const hasKey = !!(
  process.env.OPENAI_API_KEY ||
  process.env.ANTHROPIC_API_KEY ||
  process.env.GOOGLE_API_KEY ||
  process.env.AI_PROVIDER === 'local'
);

console.log(`  AI Provider: ${process.env.AI_PROVIDER || '❌ Not set'}`);
console.log(`  API Key: ${hasKey ? '✅ Configured' : '❌ Not configured'}`);

if (!hasProvider || !hasKey) {
  console.log('\n⚠️  Environment not fully configured.');
  console.log('To test the full system, copy .env.example to .env and add your API key.\n');
  console.log('For now, testing core system components only...\n');
}

// Test 2: System structure
console.log('\nTest 2: System Structure');
const requiredDirs = [
  'src/agents',
  'src/orchestrator',
  'src/utils',
  'src/cli',
  'config',
];

for (const dir of requiredDirs) {
  const exists = await fs.pathExists(dir);
  console.log(`  ${dir}: ${exists ? '✅' : '❌'}`);
}

// Test 3: Agents
console.log('\nTest 3: Agent Classes');
const agents = [
  'ArchitectAgent',
  'FrontendAgent',
  'BackendAgent',
  'TestingAgent',
  'ValidationAgent',
  'DocumentationAgent',
];

for (const agent of agents) {
  try {
    const module = await import(`./src/agents/${agent}.js`);
    console.log(`  ${agent}: ${module.default ? '✅' : '❌'}`);
  } catch (e) {
    console.log(`  ${agent}: ❌ ${e.message}`);
  }
}

// Test 4: Mission Control
console.log('\nTest 4: Mission Control');
try {
  const config = await fs.readJSON('config/default.json');
  const mc = new MissionControl(config);
  console.log('  Initialization: ✅');
  console.log(`  Agents loaded: ${Object.keys(mc.agents).length}`);
} catch (e) {
  console.log('  Initialization: ❌', e.message);
}

// Summary
console.log('\n' + '='.repeat(50));
console.log('✨ System Check Complete\n');

if (hasProvider && hasKey) {
  console.log('✅ System is ready to use!');
  console.log('\nTry running:');
  console.log('  node src/cli/index.js create "Create a simple todo app"');
} else {
  console.log('⚠️  Configure .env file to enable full functionality');
  console.log('\nSteps:');
  console.log('  1. Copy .env.example to .env');
  console.log('  2. Set AI_PROVIDER (openai, anthropic, google, or local)');
  console.log('  3. Add your API key');
  console.log('  4. Run: node src/cli/index.js create "your app idea"');
}

console.log('');
