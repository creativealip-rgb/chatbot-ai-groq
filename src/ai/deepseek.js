import axios from 'axios';
import { SYSTEM_PROMPT, buildPrompt, getOrderContext } from './prompts.js';

/**
 * DeepSeek AI Client
 */
class DeepSeekClient {
    constructor() {
        this.apiKey = process.env.DEEPSEEK_API_KEY;
        this.baseUrl = 'https://api.deepseek.com/chat/completions';
        this.model = 'deepseek-chat';
    }

    /**
     * Initialize DeepSeek client
     */
    initialize() {
        // Validation check
        if (!process.env.DEEPSEEK_API_KEY) {
            console.warn('⚠️ DEEPSEEK_API_KEY is not set');
        }
    }

    /**
     * Process a customer message
     */
    async processMessage(userMessage, orderData = []) {
        try {
            if (!this.apiKey) {
                // Try reloading env if key was just added
                this.apiKey = process.env.DEEPSEEK_API_KEY;
                if (!this.apiKey) {
                    throw new Error('DEEPSEEK_API_KEY is not set');
                }
            }

            // Context
            const context = getOrderContext(orderData);
            const fullPrompt = buildPrompt(userMessage, context);

            // Payload
            const payload = {
                model: this.model,
                messages: [
                    { role: "system", content: SYSTEM_PROMPT },
                    { role: "user", content: fullPrompt }
                ],
                temperature: 0.7,
                response_format: { type: 'json_object' } // DeepSeek supports JSON mode
            };

            const response = await axios.post(this.baseUrl, payload, {
                headers: {
                    'Authorization': `Bearer ${this.apiKey}`,
                    'Content-Type': 'application/json'
                }
            });

            const content = response.data.choices[0].message.content;
            console.log('🤖 DeepSeek Response:', content);

            return this.parseAIResponse(content);

        } catch (error) {
            console.error('❌ Error processing with DeepSeek:', error.response ? error.response.data : error.message);

            return {
                intent: 'UNKNOWN',
                reply: `Lapor Error DeepSeek: ${error.message}`,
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
            // Clean up code blocks if any
            const cleanedText = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
            const parsed = JSON.parse(cleanedText);

            return {
                intent: parsed.intent || 'UNKNOWN',
                reply: parsed.reply || 'Maaf, saya tidak mengerti.',
                data: parsed.data || null,
                action: parsed.action || 'NONE'
            };
        } catch (error) {
            console.error('❌ Error parsing DeepSeek JSON:', error.message);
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

export default new DeepSeekClient();
