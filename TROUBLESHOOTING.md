# Troubleshooting Guide

## Common Issues and Solutions

### 1. AI Generation Fails with JSON Parsing Error

**Symptom**: Generation fails during Architect Agent with message about JSON parsing.

**Possible Causes**:

- AI returned text/explanation instead of pure JSON
- API rate limits or quota issues
- Network connectivity problems

**Solutions**:

1. **Check API Key and Quota**:

   ```bash
   # Verify your OpenAI API key is valid and has credits
   node src/cli/index.js info
   ```

2. **Try a Different Model**:
   Edit `.env`:

   ```env
   # Try GPT-3.5 if GPT-4 has issues
   OPENAI_MODEL=gpt-3.5-turbo
   ```

3. **Simplify Your Prompt**:
   Instead of: "Create a complex social media platform with real-time chat, notifications, and video calls"

   Try: "Create a simple blog app with posts and user login"

4. **Use the Demo Mode**:
   ```bash
   # Generate working demo without AI
   node create-demo.js
   ```

---

### 2. Dependencies Installation Fails

**Symptom**: `npm install` fails in generated app.

**Solutions**:

- Ensure you have Node.js 18+ installed
- Clear npm cache: `npm cache clean --force`
- Delete `node_modules` and `package-lock.json`, then reinstall

---

### 3. Validation Fails After Generation

**Symptom**: App generates but validation shows errors.

**Solutions**:

- Check `GENERATION_REPORT.json` in the generated app directory
- Review the specific errors in the validation results
- The validation agent should auto-fix most issues
- If not, manually inspect and fix the reported errors

---

### 4. "AI_PROVIDER not set" Error

**Symptom**: System says AI provider is not configured.

**Solutions**:

```bash
# 1. Copy the example file
cp .env.example .env

# 2. Edit .env and set:
AI_PROVIDER=openai
OPENAI_API_KEY=your-actual-api-key-here
```

---

### 5. "429 You exceeded your current quota" Error

**Symptom**: Generation fails with `Error: 429 You exceeded your current quota`.

**Cause**: Your OpenAI API key has run out of credits or you've hit a rate limit. This is an issue with your OpenAI account, not the software.

**Solutions**:

1. **Check Billing**: Go to [OpenAI Billing](https://platform.openai.com/account/billing/overview) and ensure you have credits.
2. **Use Demo Mode**: Run `npm run demo` to generate an app without using an API key.
3. **Switch Provider**: Use Anthropic (Claude) or Google (Gemini) keys in `.env`.
4. **Local LLM**: Use Ollama with `AI_PROVIDER=local`.

---

### 6. Generation Takes Too Long

**Symptom**: Process hangs or takes more than 10 minutes.

**Solutions**:

- Check internet connection
- Verify API provider status (OpenAI status page)
- Try with a simpler prompt
- Reduce maxTokens in `config/default.json`

---

## Recommended Workflow

### For First-Time Users:

1. **Test with Demo**:

   ```bash
   node create-demo.js
   cd generated-apps/demo-todo-app
   npm install
   npm run dev
   ```

2. **Try Simple Generation**:

   ```bash
   node src/cli/index.js create "Create a todo list app"
   ```

3. **Gradually Increase Complexity**:
   Once simple apps work, try more features:
   ```bash
   node src/cli/index.js create "Create a blog with posts, comments, and user authentication"
   ```

---

## Testing the System

### Quick System Check:

```bash
node test-system.js
```

Should show:

- ✅ AI Provider configured
- ✅ Environment Valid
- ✅ All agents loaded

### Manual Component Test:

Test each agent individually if needed:

```javascript
// test-architect.js
import ArchitectAgent from "./src/agents/ArchitectAgent.js";
import fs from "fs-extra";

const agent = new ArchitectAgent();
const context = {
  userPrompt: "Create a simple todo app",
  outputDir: "./test-output",
};

await fs.ensureDir(context.outputDir);
const result = await agent.run(context);
console.log(result);
```

---

## Known Limitations

1. **AI Response Variability**: Different models may format responses differently
2. **Complex Apps**: Very complex prompts may fail on first attempt - try breaking into simpler features
3. **API Costs**: Each generation uses API credits (estimated $0.10-$0.50 per app depending on complexity)
4. **Validation**: Not all generated code will pass all tests immediately - may need manual fixes
5. **Database**: Generated apps assume database is available (MongoDB/PostgreSQL must be installed separately)

---

## Getting Help

### Check Logs:

```bash
# View logs
cat logs/combined.log

# View only errors
cat logs/error.log
```

### Debug Mode:

Edit `.env`:

```env
LOG_LEVEL=debug
```

Then run generation again to see detailed logs.

### Report Issues:

If you encounter a persistent problem:

1. Check logs for error details
2. Try with demo mode first (`node create-demo.js`)
3. Verify API key and credits
4. Simplify your prompt
5. Check system requirements (Node.js 18+)

---

## Alternative: Manual Approach

If AI generation continues to fail, you can use the system as a template:

1. Create demo app: `node create-demo.js`
2. Copy and modify for your needs
3. Use the generated structure as a starting point

---

## Success Tips

✅ **Start Simple**: Begin with basic apps  
✅ **Be Specific**: Include key features in your prompt  
✅ **Check Output**: Review generated code before running  
✅ **Iterate**: Run multiple times and combine best parts  
✅ **Test Demo First**: Use `create-demo.js` to verify system works

---

For more detailed documentation, see [README.md](README.md) and [QUICKSTART.md](QUICKSTART.md).
