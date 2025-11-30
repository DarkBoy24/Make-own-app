# Quick Start Guide

Welcome to **Make My App** - the autonomous application generator! 🚀

## Prerequisites

Before you begin:

- ✅ Node.js 18+ installed
- ✅ An AI API key from one of:
  - OpenAI (GPT-4) - https://platform.openai.com
  - Anthropic (Claude) - https://anthropic.com
  - Google (Gemini) - https://ai.google.dev
  - OR setup local LLM with Ollama

## Setup (2 minutes)

### Step 1: Configure Environment

```bash
# Copy the environment template
cp .env.example .env
```

### Step 2: Edit .env File

Open `.env` and configure:

```env
# Choose your AI provider
AI_PROVIDER=openai        # or: anthropic, google, local

# Add your API key
OPENAI_API_KEY=sk-your-actual-key-here

# That's it! Other settings have defaults.
```

### Step 3: Verify Setup

```bash
node test-system.js
```

You should see: ✅ System is ready to use!

## Usage

### Generate Your First App

```bash
node src/cli/index.js create "Create a todo list app with user accounts and categories"
```

### What Happens Next?

1. **Architecture Design** (30s)
   - Analyzes your prompt
   - Selects tech stack
   - Designs database schema

2. **Code Generation** (1-2 min)
   - Creates frontend components
   - Builds backend API
   - Writes tests

3. **Validation** (1-2 min)
   - Installs dependencies
   - Runs tests & linter
   - Auto-fixes any errors

4. **Documentation** (30s)
   - Generates README
   - Creates API docs

**Total Time**: 3-5 minutes for a full-stack app!

### Run Generated App

```bash
cd generated-apps/your-app-name
npm install
npm run dev
```

Frontend runs on: http://localhost:5173 (or 3000 for Next.js)
Backend API runs on: http://localhost:3001

## Example Prompts

### Simple Apps

```bash
"Create a blog with posts and comments"
"Build todo list with categories and priority levels"
"Make a recipe app with ingredients and cooking steps"
```

### Complex Apps

```bash
"Build a social media platform with posts, comments, likes, user profiles, and notifications"

"Create an e-commerce site with products, shopping cart, checkout, order history, and admin dashboard"

"Make a project management tool with tasks, teams, deadlines, and file attachments"
```

### Specific Tech Stacks

```bash
"Create a blog using Next.js, MongoDB, and JWT authentication"

"Build a REST API with FastAPI, PostgreSQL, and OAuth authentication"
```

## CLI Commands

### Create App

```bash
node src/cli/index.js create "<your idea>"

Options:
  -o, --output <dir>   Output directory (default: ./generated-apps)
  -n, --name <name>    Custom app name (otherwise inferred from prompt)
```

### Check Configuration

```bash
node src/cli/index.js config
```

### System Information

```bash
node src/cli/index.js info
```

## Tips for Best Results

### 1. Be Specific

❌ "Create an app"
✅ "Create a task management app with user accounts, projects, and deadlines"

### 2. Mention Key Features

✅ Include: authentication, database, API features
✅ Example: "with user login, real-time updates, and email notifications"

### 3. Specify Tech Preferences (Optional)

✅ "using Next.js and MongoDB"
✅ "with PostgreSQL database"

### 4. Start Simple, Then Iterate

- First: Generate a basic version
- Then: Refine prompt based on output
- Finally: Merge best parts from multiple generations

## Understanding Generated Apps

### Folder Structure

```
your-app/
├── src/              # Frontend React/Next.js code
├── backend/          # Express or FastAPI server
├── tests/            # Automated tests
├── docs/             # API documentation
├── package.json      # Dependencies
├── .env.example      # Environment variables template
└── README.md         # Setup instructions
```

### Review Checklist

After generation:

1. ✅ Check README for setup instructions
2. ✅ Review .env.example for required variables
3. ✅ Run `npm install` in root and backend/
4. ✅ Start development servers
5. ✅ Test core functionality
6. ✅ Review GENERATION_REPORT.json for validation results

## Troubleshooting

### "AI_PROVIDER not set"

- Copy .env.example to .env
- Set AI_PROVIDER=openai (or your choice)
- Add your API key

### "Generation failed"

- Check API key is valid
- Verify you have API credits
- Check internet connection
- Review logs/ directory for details

### "Validation failed"

- Check GENERATION_REPORT.json in generated app
- Review errors in logs/
- Try running generation again
- Check if dependencies installed correctly

### "Dependencies error"

- Ensure Node.js 18+ is installed
- Delete node_modules and package-lock.json
- Run npm install again

## What Gets Generated?

For a blog app, you'll get:

### Frontend

- ✅ Home page component
- ✅ Blog post list/detail views
- ✅ Login/registration forms
- ✅ Navigation header
- ✅ Modern CSS with gradients
- ✅ API client utilities

### Backend

- ✅ Express server with routes
- ✅ User authentication (JWT)
- ✅ Database models (User, Post, Comment)
- ✅ CRUD API endpoints
- ✅ Error handling middleware
- ✅ Database connection config

### Tests

- ✅ Component unit tests
- ✅ API integration tests
- ✅ Test configuration (Jest/Vitest)

### Documentation

- ✅ README with setup instructions
- ✅ API endpoint documentation
- ✅ Environment variables guide
- ✅ Contributing guidelines

## Advanced Usage

### Custom Output Directory

```bash
node src/cli/index.js create "blog app" --output ./my-projects
```

### Named Apps

```bash
node src/cli/index.js create "todo app" --name awesome-todos
```

### Using Different AI Providers

In `.env`:

```env
# For Claude
AI_PROVIDER=anthropic
ANTHROPIC_API_KEY=sk-ant-...

# For Gemini
AI_PROVIDER=google
GOOGLE_API_KEY=...

# For Local (Ollama)
AI_PROVIDER=local
LOCAL_LLM_URL=http://localhost:11434
LOCAL_LLM_MODEL=codellama
```

## Next Steps

1. **Generate your first app** with a simple prompt
2. **Explore the code** to understand the structure
3. **Run the app** and test functionality
4. **Iterate** with more complex prompts
5. **Customize** generated code for your needs

## Getting Help

- Review the main [README.md](README.md) for detailed documentation
- Check logs/ directory for error details
- Review GENERATION_REPORT.json in generated apps
- Ensure .env is configured correctly

---

**Ready to build? Run your first command:**

```bash
node src/cli/index.js create "Create a blog app with posts and user authentication"
```

**Happy coding!** 🎉
