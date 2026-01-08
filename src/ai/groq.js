import axios from 'axios';
import { SYSTEM_PROMPT, buildPrompt, getOrderContext } from './prompts.js';

/**
 * Groq AI Client
 */
class GroqClient {
    constructor() {
        this.apiKey = process.env.GROQ_API_KEY;
        this.baseUrl = 'https://api.groq.com/openai/v1/chat/completions';
        this.model = 'llama-3.1-8b-instant'; // Llama 3.1 8B Instant
    }

    /**
     * Initialize Groq client
     */
    initialize() {
        if (!process.env.GROQ_API_KEY) {
            console.warn('⚠️ GROQ_API_KEY is not set');
        }
    }

    /**
     * Process a customer message
     */
    async processMessage(userMessage, orderData = []) {
        try {
            if (!this.apiKey) {
                this.apiKey = process.env.GROQ_API_KEY;
                if (!this.apiKey) {
                    throw new Error('GROQ_API_KEY is not set');
                }
            }

            // Context
            const context = getOrderContext(orderData);

            // Construct User Message (without duplicating System Prompt)
            let userContent = `## Pesan User:\n${userMessage}`;
            if (context) {
                userContent = `## Konteks Data:\n${context}\n\n${userContent}`;
            }

            // Payload
            console.log('Using Groq Model:', this.model);
            const payload = {
                model: this.model,
                messages: [
                    { role: "system", content: SYSTEM_PROMPT },
                    { role: "user", content: userContent }
                ],
                temperature: 0.5
                // Removed response_format: { type: 'json_object' } to avoid 400 errors if prompt isn't perfect
            };

            const response = await axios.post(this.baseUrl, payload, {
                headers: {
                    'Authorization': `Bearer ${this.apiKey}`,
                    'Content-Type': 'application/json'
                }
            });

            const content = response.data.choices[0].message.content;
            console.log('🤖 Groq Response:', content);

            return this.parseAIResponse(content);

        } catch (error) {
            console.error('❌ Error processing with Groq:', error.response ? error.response.data : error.message);

            return {
                intent: 'UNKNOWN',
                reply: `Lapor Error Groq: ${error.message}`,
                data: null,
                action: 'NONE'
            };
        }
    }

    /**
     * Parse AI response
     */
    parseAIResponse(responseText) {
        try {
            const cleanedText = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
            const parsed = JSON.parse(cleanedText);

            return {
                intent: parsed.intent || 'UNKNOWN',
                reply: parsed.reply || 'Maaf, saya tidak mengerti.',
                data: parsed.data || null,
                action: parsed.action || 'NONE'
            };
        } catch (error) {
            console.error('❌ Error parsing Groq JSON:', error.message);
            return {
                intent: 'UNKNOWN',
                reply: responseText,
                data: null,
                action: 'NONE'
            };
        }
    }

    /**
     * Health check
     */
    async healthCheck() {
        return !!this.apiKey;
    }
}

export default new GroqClient();
