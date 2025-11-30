# ❌ OpenAI Quota Error Detected

You are seeing this error:
`Error: 429 You exceeded your current quota`

## What This Means

This comes directly from OpenAI. It means **your API key has run out of credits** or you have hit a billing limit.

**It is NOT a bug in the app generator.**

## How to Fix It

### Option 1: Fix OpenAI Account (Recommended)

1. Go to [OpenAI Billing Settings](https://platform.openai.com/account/billing/overview)
2. Check if you have a payment method added
3. Check if you have available credits (API usage is separate from ChatGPT Plus subscription)
4. Add $5-10 credits to your account

### Option 2: Use Demo Mode (Free!)

You can generate a full working app **without any API key**:

```powershell
npm run demo
```

This creates a complete Todo App instantly.

### Option 3: Use a Different AI Provider

If you have keys for other services, edit your `.env` file:

**For Google Gemini (Free tier available):**

```env
AI_PROVIDER=google
GOOGLE_API_KEY=your-google-key
```

**For Anthropic (Claude):**

```env
AI_PROVIDER=anthropic
ANTHROPIC_API_KEY=your-anthropic-key
```

### Option 4: Use Local AI (Advanced)

If you have Ollama installed:

```env
AI_PROVIDER=local
LOCAL_LLM_URL=http://localhost:11434
LOCAL_LLM_MODEL=codellama
```
