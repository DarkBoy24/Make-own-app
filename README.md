# Make My App - Autonomous Application Generator

An intelligent multi-agent system that generates complete, production-ready full-stack applications from a single natural language prompt.

## 🌟 Overview

Make My App uses specialized AI agents working in coordination to:
- Design application architecture
- Generate frontend code (React/Next.js)
- Create backend APIs (Express/FastAPI)
- Write comprehensive tests
- Validate and auto-fix code issues
- Produce complete documentation

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- An AI API key (OpenAI, Anthropic, or Google)

### Installation

```bash
# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env and add your AI provider and API key
```

### Usage

Generate an app with a single command:

```bash
node src/cli/index.js create "Create a blog app with posts, comments, and user authentication"
```

Or use the shorthand:

```bash
npm start create "Build a task management app with teams and projects"
```

## 📋 Configuration

Edit `.env` to configure your AI provider:

```env
# Choose provider: openai, anthropic, google, or local
AI_PROVIDER=openai

# Add your API key
OPENAI_API_KEY=your_key_here
```

## 🏗️ Architecture

### Multi-Agent System

**Architect Agent**: Analyzes requirements and designs the application architecture, tech stack, and file structure.

**Frontend Agent**: Generates React/Next.js components, pages, routing, and styling with modern UI/UX.

**Backend Agent**: Creates Express/FastAPI servers, API routes, database models, authentication, and middleware.

**Testing Agent**: Writes unit tests, integration tests, and test configurations.

**Validation Agent**: Runs tests, linters, and builds. Autonomously fixes detected issues using AI.

**Documentation Agent**: Produces README, API documentation, and contributing guides.

### Mission Control

The orchestrator coordinates agent execution with:
- Dependency management (ensures proper execution order)
- Parallel execution (frontend + backend run simultaneously)
- Context sharing between agents
- Progress tracking and reporting

## 🎯 Supported Tech Stacks

### Frontend
- React (with Vite)
- Next.js 14+
- Vite + React

### Backend
- Node.js + Express
- Python + FastAPI

### Databases
- MongoDB (with Mongoose)
- PostgreSQL (with Sequelize)
- SQLite

### Authentication
- JWT
- OAuth (planned)

## 📁 Generated Project Structure

```
generated-app/
├── src/
│   ├── components/      # React components
│   ├── pages/           # Pages/routes
│   ├── utils/           # Utilities
│   └── App.jsx          # Main app
├── backend/
│   ├── src/
│   │   ├── routes/      # API routes
│   │   ├── models/      # Data models
│   │   ├── middleware/  # Express middleware
│   │   └── index.js     # Server entry
│   └── package.json
├── tests/               # Test files
├── docs/                # Documentation
├── package.json
├── README.md
└── GENERATION_REPORT.json
```

## 🛠️ CLI Commands

### Create App
```bash
node src/cli/index.js create "<your app idea>"

# Options:
#   -o, --output <dir>  Output directory
#   -n, --name <name>   App name
```

### Configure
```bash
node src/cli/index.js config
```

### System Info
```bash
node src/cli/index.js info
```

## 🧪 How It Works

1. **Prompt Analysis**: Architect agent analyzes your idea
2. **Architecture Design**: Generates tech stack and structure
3. **Parallel Code Generation**: Frontend and backend generated simultaneously
4. **Test Creation**: Comprehensive tests written
5. **Validation Loop**: Runs tests/linters, auto-fixes issues (up to 3 attempts)
6. **Documentation**: Creates README and API docs
7. **Final Report**: Generates summary and success status

## 🤖 AI Providers

### OpenAI (GPT-4)
Best for: Complex applications, detailed requirements
```env
AI_PROVIDER=openai
OPENAI_API_KEY=sk-...
```

### Anthropic (Claude)
Best for: Code quality, detailed explanations
```env
AI_PROVIDER=anthropic
ANTHROPIC_API_KEY=sk-ant-...
```

### Google (Gemini)
Best for: Fast generation, cost-effective
```env
AI_PROVIDER=google
GOOGLE_API_KEY=...
```

### Local LLM
Best for: Privacy, no API costs
```env
AI_PROVIDER=local
LOCAL_LLM_URL=http://localhost:11434
LOCAL_LLM_MODEL=codellama
```

## 📊 Example Prompts

```bash
# Simple apps
"Create a todo list app with user accounts"

# Complex apps
"Build a social media platform with posts, comments, likes, following, and real-time notifications"

# Specific requirements
"Make an e-commerce site with products, shopping cart, checkout, and admin dashboard using Next.js and MongoDB"

# Domain-specific
"Create a fitness tracking app with workout plans, progress charts, and meal logging"
```

## 🔧 Development

### Project Structure

```
make-my-app/
├── src/
│   ├── agents/          # Individual agents
│   ├── orchestrator/    # Mission Control
│   ├── utils/           # Shared utilities
│   └── cli/             # Command-line interface
├── config/              # Configuration
├── templates/           # Project templates (future)
└── tests/               # System tests
```

### Adding New Agents

1. Extend `BaseAgent` class
2. Implement `execute(context)` method
3. Register in `MissionControl`
4. Add to dependency chain

## 🚧 Limitations

- Requires AI API access (or local LLM)
- Generated code quality depends on prompt clarity
- Auto-fix success varies (85%+ success rate)
- First generation may need manual tweaks
- Complex apps may require iteration

## 🗺️ Roadmap

- [ ] Support for more frameworks (Vue, Svelte, Django)
- [ ] Database migration generation
- [ ] Deployment automation (Vercel, AWS, Docker)
- [ ] Enhanced templates library
- [ ] Visual architecture diagrams
- [ ] Interactive refinement mode
- [ ] Code optimization agent

## 🤝 Contributing

Contributions welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📝 License

MIT License - see LICENSE file

## 💡 Tips for Best Results

1. **Be Specific**: Include features, tech preferences, and key requirements
2. **Start Simple**: Test with simpler apps first
3. **Iterate**: Run generation multiple times with refined prompts
4. **Review Output**: Check generated code before deploying
5. **Manual Polish**: Add finishing touches after generation

## 🆘 Troubleshooting

**Generation fails**: Check AI API key and quota
**Validation fails**: Review logs in generated app's directory
**Dependencies error**: Ensure Node.js 18+ is installed
**No output**: Check OUTPUT_DIR permissions

## 📞 Support

- Issues: GitHub Issues
- Discussions: GitHub Discussions
- Documentation: See `/docs` directory

---

**Built with ❤️ using AI agents orchestrated by Mission Control**
