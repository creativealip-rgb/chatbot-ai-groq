import { GoogleGenerativeAI } from '@google/generative-ai';
import { SYSTEM_PROMPT, buildPrompt, getOrderContext } from './prompts.js';

/**
 * Gemini AI Client for processing customer messages
 */
class GeminiClient {
    constructor() {
        this.apiKey = process.env.GEMINI_API_KEY;
        this.genAI = null;
        this.model = null;
    }

    /**
     * Initialize the Gemini client
     */
    initialize() {
        if (!this.apiKey) {
            throw new Error('GEMINI_API_KEY is not set in environment variables');
        }

        this.genAI = new GoogleGenerativeAI(this.apiKey);
        this.model = this.genAI.getGenerativeModel({
            model: 'gemini-1.5-flash-001',
            generationConfig: {
                temperature: 0.7,
                topP: 0.9,
                topK: 40,
                maxOutputTokens: 1024,
            }
        });

        console.log('✅ Gemini AI client initialized');
    }

    /**
     * Process a customer message and generate a response
     * @param {string} userMessage - The customer's message
     * @param {Array} orderData - Optional order data for context
     * @returns {Object} Parsed AI response with intent and data
     */
    async processMessage(userMessage, orderData = []) {
        try {
            if (!this.model) {
                this.initialize();
            }

            // Build context from order data
            const context = getOrderContext(orderData);

            // Build the full prompt
            const fullPrompt = buildPrompt(userMessage, context);

            // Generate response
            const result = await this.model.generateContent(fullPrompt);
            const response = result.response;
            const text = response.text();

            // Parse JSON response
            const parsedResponse = this.parseAIResponse(text);

            console.log('🤖 AI Response:', parsedResponse);
            return parsedResponse;

        } catch (error) {
            console.error('❌ Error processing message with Gemini:', error.message);

            // Return a fallback response
            return {
                intent: 'UNKNOWN',
                reply: `Lapor Error Gemini: ${error.message}`,
                data: null,
                action: 'NONE'
            };
        }
    }

    /**
     * Parse the AI response text into structured data
     * @param {string} responseText - Raw AI response text
     * @returns {Object} Parsed response object
     */
    parseAIResponse(responseText) {
        try {
            // Try to extract JSON from the response
            // The AI might include extra text before/after the JSON
            const jsonMatch = responseText.match(/\{[\s\S]*\}/);

            if (jsonMatch) {
                const parsed = JSON.parse(jsonMatch[0]);

                // Validate required fields
                return {
                    intent: parsed.intent || 'UNKNOWN',
                    reply: parsed.reply || 'Maaf, saya tidak mengerti pesan Anda.',
                    data: parsed.data || null,
                    action: parsed.action || 'NONE'
                };
            }

            // If no JSON found, treat the entire response as the reply
            return {
                intent: 'UNKNOWN',
                reply: responseText.trim(),
                data: null,
                action: 'NONE'
            };

        } catch (error) {
            console.error('❌ Error parsing AI response:', error.message);
            console.log('Raw response:', responseText);

            // Return the raw text as reply
            return {
                intent: 'UNKNOWN',
                reply: responseText.trim() || 'Maaf, terjadi kesalahan. Silakan coba lagi.',
                data: null,
                action: 'NONE'
            };
        }
    }

    /**
     * Simple health check for the AI service
     */
    async healthCheck() {
        try {
            if (!this.model) {
                this.initialize();
            }

            const result = await this.model.generateContent('Respond with just "OK"');
            return result.response.text().includes('OK');
        } catch (error) {
            console.error('❌ Gemini health check failed:', error.message);
            return false;
        }
    }
}

export default new GeminiClient();
