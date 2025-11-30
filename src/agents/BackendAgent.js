import BaseAgent from './BaseAgent.js';
import { BACKEND_PROMPT, formatPrompt } from '../utils/prompts.js';

/**
 * Backend Agent - Generates backend API code
 */
export class BackendAgent extends BaseAgent {
  constructor(config = {}) {
    super('Backend', config);
  }

  async execute(context) {
    const { architecture, outputDir } = context;
    const fileGen = this.createFileGenerator(outputDir);

    this.logger.info('Generating backend code...');

    const allFiles = {};

    // Generate main server file
    const serverFiles = await this.generateServer(architecture);
    Object.assign(allFiles, serverFiles);

    // Generate data models
    const modelFiles = await this.generateModels(architecture);
    Object.assign(allFiles, modelFiles);

    // Generate API routes
    const routeFiles = await this.generateRoutes(architecture);
    Object.assign(allFiles, routeFiles);

    // Generate middleware
    const middlewareFiles = await this.generateMiddleware(architecture);
    Object.assign(allFiles, middlewareFiles);

    // Generate database connection
    const dbFiles = await this.generateDatabaseConfig(architecture);
    Object.assign(allFiles, dbFiles);

    // Write all files
    await fileGen.createFiles(allFiles);

    this.logger.info(`Generated ${Object.keys(allFiles).length} backend files`);

    return {
      filesCreated: Object.keys(allFiles).length,
      files: Object.keys(allFiles),
    };
  }

  async generateServer(architecture) {
    const files = {};
    const techStack = architecture.techStack.backend;

    if (techStack === 'express') {
      files['backend/src/index.js'] = `import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDatabase } from './config/database.js';
import authRoutes from './routes/auth.js';
import { errorHandler } from './middleware/errorHandler.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);

// Error handling
app.use(errorHandler);

// Start server
async function startServer() {
  try {
    await connectDatabase();
    app.listen(PORT, () => {
      console.log(\`Server running on port \${PORT}\`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();

export default app;`;
    } else if (techStack === 'fastapi') {
      files['backend/main.py'] = `from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import uvicorn

load_dotenv()

app = FastAPI(title="${architecture.appName} API")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
async def health_check():
    return {"status": "OK"}

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)`;
    }

    return files;
  }

  async generateModels(architecture) {
    const files = {};
    const techStack = architecture.techStack;

    for (const model of architecture.dataModels) {
      if (techStack.backend === 'express' && techStack.database === 'mongodb') {
        files[`backend/src/models/${model.name}.js`] = this.generateMongooseModel(model);
      } else if (techStack.backend === 'express' && techStack.database === 'postgresql') {
        files[`backend/src/models/${model.name}.js`] = this.generateSequelizeModel(model);
      }
    }

    return files;
  }

  generateMongooseModel(model) {
    const fields = Object.entries(model.fields)
      .map(([name, type]) => `  ${name}: { type: ${this.mapTypeToMongoose(type)}, required: true }`)
      .join(',\n');

    return `import mongoose from 'mongoose';

const ${model.name}Schema = new mongoose.Schema({
${fields}
}, {
  timestamps: true,
});

export default mongoose.model('${model.name}', ${model.name}Schema);`;
  }

  generateSequelizeModel(model) {
    const fields = Object.entries(model.fields)
      .map(([name, type]) => `    ${name}: { type: DataTypes.${this.mapTypeToSequelize(type)}, allowNull: false }`)
      .join(',\n');

    return `import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const ${model.name} = sequelize.define('${model.name}', {
${fields}
}, {
  timestamps: true,
});

export default ${model.name};`;
  }

  async generateRoutes(architecture) {
    const files = {};

    // Generate auth routes
    files['backend/src/routes/auth.js'] = `import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const router = express.Router();

// Register
router.post('/register', async (req, res, next) => {
  try {
    const { email, password, name } = req.body;

    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = new User({
      email,
      password: hashedPassword,
      name,
    });

    await user.save();

    // Generate token
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRATION || '7d',
    });

    res.status(201).json({ token, user: { id: user._id, email, name } });
  } catch (error) {
    next(error);
  }
});

// Login
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Verify password
    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Generate token
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRATION || '7d',
    });

    res.json({ token, user: { id: user._id, email: user.email, name: user.name } });
  } catch (error) {
    next(error);
  }
});

export default router;`;

    return files;
  }

  async generateMiddleware(architecture) {
    const files = {};

    files['backend/src/middleware/errorHandler.js'] = `export function errorHandler(err, req, res, next) {
  console.error('Error:', err);

  const status = err.status || 500;
  const message = err.message || 'Internal server error';

  res.status(status).json({
    error: message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
}`;

    files['backend/src/middleware/auth.js'] = `import jwt from 'jsonwebtoken';

export function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const token = authHeader.substring(7);
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    req.userId = decoded.userId;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
}`;

    return files;
  }

  async generateDatabaseConfig(architecture) {
    const files = {};
    const { database } = architecture.techStack;

    if (database === 'mongodb') {
      files['backend/src/config/database.js'] = `import mongoose from 'mongoose';

export async function connectDatabase() {
  try {
    const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/myapp';
    await mongoose.connect(uri);
    console.log('Connected to MongoDB');
  } catch (error) {
    console.error('MongoDB connection error:', error);
    throw error;
  }
}

export default connectDatabase;`;
    } else if (database === 'postgresql') {
      files['backend/src/config/database.js'] = `import { Sequelize } from 'sequelize';

const sequelize = new Sequelize(process.env.DATABASE_URL || 'postgresql://localhost:5432/myapp', {
  dialect: 'postgres',
  logging: false,
});

export async function connectDatabase() {
  try {
    await sequelize.authenticate();
    await sequelize.sync({ alter: true });
    console.log('Connected to PostgreSQL');
  } catch (error) {
    console.error('Database connection error:', error);
    throw error;
  }
}

export default sequelize;`;
    }

    return files;
  }

  mapTypeToMongoose(type) {
    const mapping = {
      'string': 'String',
      'number': 'Number',
      'boolean': 'Boolean',
      'date': 'Date',
      'array': 'Array',
      'object': 'Object',
    };
    return mapping[type.toLowerCase()] || 'String';
  }

  mapTypeToSequelize(type) {
    const mapping = {
      'string': 'STRING',
      'number': 'INTEGER',
      'boolean': 'BOOLEAN',
      'date': 'DATE',
      'text': 'TEXT',
    };
    return mapping[type.toLowerCase()] || 'STRING';
  }
}

export default BackendAgent;
