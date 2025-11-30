# Valid AI Models Reference

## OpenAI Models (Updated 2024)

### GPT-4 Models

- `gpt-4-turbo` ✅ **RECOMMENDED** - Latest GPT-4 Turbo (128k context)
- `gpt-4-turbo-preview` - Preview version
- `gpt-4` - GPT-4 base model (8k context)
- `gpt-4-32k` - GPT-4 with 32k context

### GPT-3.5 Models (Faster, Cheaper)

- `gpt-3.5-turbo` - Latest 3.5 Turbo (good for simple apps)
- `gpt-3.5-turbo-16k` - With 16k context

## Anthropic Models

- `claude-3-opus-20240229` ✅ **RECOMMENDED** - Most capable
- `claude-3-sonnet-20240229` - Balanced
- `claude-3-haiku-20240307` - Fastest

## Google Models

- `gemini-pro` ✅ **RECOMMENDED**
- `gemini-1.5-pro` - Latest with longer context

## Configuration

Edit your `.env` file:

```env
# For best results (most expensive)
AI_PROVIDER=openai
OPENAI_MODEL=gpt-4-turbo

# For good results (cheaper)
AI_PROVIDER=openai
OPENAI_MODEL=gpt-3.5-turbo

# For Claude
AI_PROVIDER=anthropic
ANTHROPIC_MODEL=claude-3-opus-20240229

# For Gemini (free tier available)
AI_PROVIDER=google
GOOGLE_MODEL=gemini-pro
```

## Current Configuration

The system is now using: **gpt-4-turbo** (default)

This model:

- ✅ Works with complex prompts
- ✅ Generates high-quality code
- ✅ Understands architecture better
- ⚠️ Costs more per generation (~$0.20-0.50 per app)

## If You Get Model Errors

If you see "model does not exist":

1. Check [OpenAI Platform](https://platform.openai.com/docs/models) for current models
2. Update `OPENAI_MODEL` in your `.env`
3. Or remove the line to use default

## Testing

```bash
# Verify configuration
node src/cli/index.js info

# Test with simple generation
node src/cli/index.js create "simple counter app" --select
```
