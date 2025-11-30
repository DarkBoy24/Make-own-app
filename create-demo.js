/**
 * Demo Mode - Generates a simple app without AI for testing
 * This creates a minimal working app to demonstrate the system structure
 */

import fs from 'fs-extra';
import path from 'path';
import chalk from 'chalk';

const outputDir = path.join(process.cwd(), 'generated-apps', 'demo-todo-app');

async function createDemoApp() {
  console.log(chalk.bold.blue('\n📦 Creating Demo Todo App\n'));

  await fs.ensureDir(outputDir);

  // Architecture
  const architecture = {
    appName: 'demo-todo-app',
    description: 'A simple todo list application with user authentication',
    techStack: {
      frontend: 'react',
      backend: 'express',
      database: 'mongodb',
      authentication: 'jwt',
    },
    features: ['User Authentication', 'Create Tasks', 'Mark Complete', 'Filter by Category'],
    apiEndpoints: [
      { method: 'POST', path: '/api/auth/register', description: 'Register new user' },
      { method: 'POST', path: '/api/auth/login', description: 'Login user' },
      { method: 'GET', path: '/api/tasks', description: 'Get all tasks' },
      { method: 'POST', path: '/api/tasks', description: 'Create task' },
    ],
    dataModels: [
      { name: 'User', fields: { email: 'string', password: 'string', name: 'string' } },
      { name: 'Task', fields: { title: 'string', description: 'string', completed: 'boolean', category: 'string' } },
    ],
  };

  console.log(chalk.gray('Creating project structure...'));

  // Frontend package.json
  await fs.writeJSON(path.join(outputDir, 'package.json'), {
    name: 'demo-todo-app',
    version: '1.0.0',
    description: architecture.description,
    type: 'module',
    scripts: {
      dev: 'vite',
      build: 'vite build',
      preview: 'vite preview',
    },
    dependencies: {
      react: '^18.2.0',
      'react-dom': '^18.2.0',
      'react-router-dom': '^6.20.0',
    },
    devDependencies: {
      vite: '^5.0.0',
      '@vitejs/plugin-react': '^4.2.0',
    },
  }, { spaces: 2 });

  // Vite config
  await fs.writeFile(path.join(outputDir, 'vite.config.js'), `import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
  },
});
`);

  // index.html
  await fs.writeFile(path.join(outputDir, 'index.html'), `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Demo Todo App</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
`);

  // Create src directory
  await fs.ensureDir(path.join(outputDir, 'src'));

  // Main React entry
  await fs.writeFile(path.join(outputDir, 'src/main.jsx'), `import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
`);

  // App component
  await fs.writeFile(path.join(outputDir, 'src/App.jsx'), `import { useState } from 'react';
import './App.css';

function App() {
  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState('');

  const addTask = () => {
    if (newTask.trim()) {
      setTasks([...tasks, { id: Date.now(), title: newTask, completed: false }]);
      setNewTask('');
    }
  };

  const toggleTask = (id) => {
    setTasks(tasks.map(task => 
      task.id === id ? { ...task, completed: !task.completed } : task
    ));
  };

  return (
    <div className="app">
      <h1>📝 Demo Todo App</h1>
      <div className="add-task">
        <input 
          type="text"
          value={newTask}
          onChange={(e) => setNewTask(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && addTask()}
          placeholder="What needs to be done?"
        />
        <button onClick={addTask}>Add Task</button>
      </div>
      <div className="tasks">
        {tasks.map(task => (
          <div 
            key={task.id} 
            className={\`task \${task.completed ? 'completed' : ''}\`}
            onClick={() => toggleTask(task.id)}
          >
            <input type="checkbox" checked={task.completed} readOnly />
            <span>{task.title}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
`);

  // CSS
  await fs.writeFile(path.join(outputDir, 'src/index.css'), `* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  min-height: 100vh;
  padding: 2rem;
}
`);

  await fs.writeFile(path.join(outputDir, 'src/App.css'), `.app {
  max-width: 600px;
  margin: 0 auto;
  background: white;
  padding: 2rem;
  border-radius: 16px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

h1 {
  color: #667eea;
  margin-bottom: 2rem;
  text-align: center;
}

.add-task {
  display: flex;
  gap: 1rem;
  margin-bottom: 2rem;
}

input[type="text"] {
  flex: 1;
  padding: 0.75rem;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  font-size: 1rem;
  transition: border-color 0.3s;
}

input[type="text"]:focus {
  outline: none;
  border-color: #667eea;
}

button {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  cursor: pointer;
  font-size: 1rem;
  transition: transform 0.2s, box-shadow 0.2s;
}

button:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.tasks {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.task {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
  background: #f8f9fa;
  border-radius: 8px;
  cursor: pointer;
  transition: background 0.2s;
}

.task:hover {
  background: #e9ecef;
}

.task.completed span {
  text-decoration: line-through;
  color: #6c757d;
}

.task input[type="checkbox"] {
  cursor: pointer;
}
`);

  // README
  await fs.writeFile(path.join(outputDir, 'README.md'), `# Demo Todo App

A simple todo list application demonstrating the Make My App generator.

## Features

- ✅ Add tasks
- ✅ Mark tasks as complete
- ✅ Clean, modern UI
  
## Get Started

\`\`\`bash
npm install
npm run dev
\`\`\`

Open http://localhost:5173

## Tech Stack

- React 18
- Vite
- Modern CSS with gradients

---

*Generated by Make My App - Autonomous Generator*
`);

  // .gitignore
  await fs.writeFile(path.join(outputDir, '.gitignore'), `node_modules/
dist/
.env
*.log
`);

  console.log(chalk.green('\n✅ Demo app created successfully!\n'));
  console.log(chalk.cyan('Location:'), outputDir);
  console.log(chalk.gray('\nTo run the app:'));
  console.log(chalk.gray(`  cd ${outputDir}`));
  console.log(chalk.gray('  npm install'));
  console.log(chalk.gray('  npm run dev'));
  console.log('');
}

createDemoApp().catch(console.error);
