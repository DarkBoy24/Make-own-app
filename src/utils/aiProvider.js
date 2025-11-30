import OpenAI from 'openai';
import Anthropic from '@anthropic-ai/sdk';
import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
import logger from './logger.js';

dotenv.config();

/**
 * AI Provider abstraction layer
 */
export class AIProvider {
  constructor(config = {}) {
    this.provider = config.provider || process.env.AI_PROVIDER || 'openai';
    this.temperature = config.temperature || 0.7;
    this.maxTokens = config.maxTokens || 4000;
    
    this.initializeClient();
  }

  initializeClient() {
    switch (this.provider) {
      case 'openai':
        this.client = new OpenAI({
          apiKey: process.env.OPENAI_API_KEY,
        });
        this.model = process.env.OPENAI_MODEL || 'gpt-4-turbo';  // Latest GPT-4 Turbo
        break;

      case 'anthropic':
        this.client = new Anthropic({
          apiKey: process.env.ANTHROPIC_API_KEY,
        });
        this.model = process.env.ANTHROPIC_MODEL || 'claude-3-opus-20240229';
        break;

      case 'google':
        this.client = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);
        this.model = process.env.GOOGLE_MODEL || 'gemini-pro';
        break;

      case 'local':
        this.baseURL = process.env.LOCAL_LLM_URL || 'http://localhost:11434';
        this.model = process.env.LOCAL_LLM_MODEL || 'codellama';
        break;

      default:
        throw new Error(`Unsupported AI provider: ${this.provider}`);
    }

    logger.info(`Initialized AI provider: ${this.provider} with model: ${this.model}`);
  }

  /**
   * Generate completion from AI
   */
  async generate(prompt, options = {}) {
    const temperature = options.temperature || this.temperature;
    const maxTokens = options.maxTokens || this.maxTokens;

    try {
      logger.debug('Generating AI response...', { provider: this.provider });

      switch (this.provider) {
        case 'openai':
          return await this.generateOpenAI(prompt, temperature, maxTokens);
        
        case 'anthropic':
          return await this.generateAnthropic(prompt, temperature, maxTokens);
        
        case 'google':
          return await this.generateGoogle(prompt, temperature, maxTokens);
        
        case 'local':
          return await this.generateLocal(prompt, temperature, maxTokens);
        
        default:
          throw new Error(`Provider ${this.provider} not implemented`);
      }
    } catch (error) {
      logger.error('AI generation failed:', { 
        error: error.message,
        provider: this.provider 
      });
      throw error;
    }
  }

  async generateOpenAI(prompt, temperature, maxTokens) {
    const modelsToTry = [this.model];
    
    // Add fallbacks if they aren't already the primary model
    if (this.model !== 'gpt-4') modelsToTry.push('gpt-4');
    if (this.model !== 'gpt-3.5-turbo') modelsToTry.push('gpt-3.5-turbo');
    
    // Remove duplicates
    const uniqueModels = [...new Set(modelsToTry)];
    
    let lastError;

    for (const model of uniqueModels) {
      try {
        if (model !== this.model) {
          logger.info(`Falling back to OpenAI model: ${model}`);
        }

        const response = await this.client.chat.completions.create({
          model: model,
          messages: [
            { 
              role: 'system', 
              content: 'You are an expert software developer. When asked for JSON, respond with ONLY the raw JSON object, no markdown formatting, no code blocks, no explanations. Just the pure JSON.' 
            },
            { role: 'user', content: prompt }
          ],
          temperature,
          max_tokens: maxTokens,
        });

        return response.choices[0].message.content;
      } catch (error) {
        lastError = error;
        // If it's not a model access error (404) or rate limit (429), throw immediately
        if (!error.message.includes('404') && !error.message.includes('does not exist')) {
           logger.error(`OpenAI error with model ${model}: ${error.message}`);
        } else {
           logger.warn(`Model ${model} not available or accessible: ${error.message}`);
        }
      }
    }

    throw lastError;
  }

  async generateAnthropic(prompt, temperature, maxTokens) {
    const response = await this.client.messages.create({
      model: this.model,
      max_tokens: maxTokens,
      temperature,
      messages: [
        { role: 'user', content: prompt }
      ],
    });

    return response.content[0].text;
  }

  async generateGoogle(prompt, temperature, maxTokens) {
    const model = this.client.getGenerativeModel({ model: this.model });
    
    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        temperature,
        maxOutputTokens: maxTokens,
      },
    });

    return result.response.text();
  }

  async generateLocal(prompt, temperature, maxTokens) {
    // For local LLMs via Ollama or similar
    const response = await fetch(`${this.baseURL}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: this.model,
        prompt,
        temperature,
        max_tokens: maxTokens,
      }),
    });

    const data = await response.json();
    return data.response;
  }

  /**
   * Extract JSON from AI response
   */
  extractJSON(response) {
    try {
      // Try to parse the entire response as JSON
      return JSON.parse(response);
    } catch (e) {
      logger.debug('Response is not pure JSON, attempting extraction...');
      
      // Look for JSON within code blocks (```json ... ```)
      const jsonMatch = response.match(/```json\s*([\s\S]*?)\s*```/);
      if (jsonMatch) {
        try {
          return JSON.parse(jsonMatch[1].trim());
        } catch (parseError) {
          logger.debug('Failed to parse JSON from code block');
        }
      }

      // Look for JSON within generic code blocks (``` ... ```)
      const codeMatch = response.match(/```\s*([\s\S]*?)\s*```/);
      if (codeMatch) {
        try {
          return JSON.parse(codeMatch[1].trim());
        } catch (parseError) {
          logger.debug('Failed to parse code block content');
        }
      }

      // Look for JSON object in the response (find first { to last })
      const firstBrace = response.indexOf('{');
      const lastBrace = response.lastIndexOf('}');
      
      if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
        try {
          const jsonStr = response.substring(firstBrace, lastBrace + 1);
          return JSON.parse(jsonStr);
        } catch (parseError) {
          logger.debug('Failed to parse extracted JSON object');
        }
      }

      // Last resort: log the response for debugging
      logger.error('Could not extract JSON from response. Response preview:', {
        preview: response.substring(0, 200)
      });
      
      throw new Error('No valid JSON found in AI response. The AI might have returned plain text instead of JSON. Please try again.');
    }
  }

}

export default AIProvider;
