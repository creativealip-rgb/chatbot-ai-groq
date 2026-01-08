import axios from 'axios';

/**
 * WhatsApp Client for Green API
 * https://green-api.com/en/docs/
 * 
 * Free tier: ~500 messages/day, 1 device
 */
class GreenApiClient {
    constructor() {
        this.instanceId = process.env.GREEN_API_INSTANCE_ID;
        this.apiToken = process.env.GREEN_API_TOKEN;
        this.baseUrl = `https://api.green-api.com/waInstance${this.instanceId}`;
    }

    /**
     * Send a text message
     * @param {string} to - Phone number with country code (e.g., 6281234567890)
     * @param {string} message - Text message to send
     */
    async sendMessage(to, message) {
        try {
            // Format phone number (remove @ suffix if present)
            const chatId = to.includes('@') ? to : `${to}@c.us`;

            const url = `${this.baseUrl}/sendMessage/${this.apiToken}`;

            const payload = {
                chatId: chatId,
                message: message
            };

            const response = await axios.post(url, payload, {
                headers: { 'Content-Type': 'application/json' }
            });

            console.log(`✅ Message sent to ${to}`);
            return response.data;
        } catch (error) {
            console.error(`❌ Failed to send message to ${to}:`, error.message);
            throw error;
        }
    }

    /**
     * Send a message with buttons (Green API supports this)
     * @param {string} to - Phone number
     * @param {string} message - Message text
     * @param {Array} buttons - Array of button text strings
     */
    async sendButtonMessage(to, message, buttons) {
        // Green API free tier may not support buttons
        // Fall back to regular message with options listed
        const buttonText = buttons.map((btn, i) => `${i + 1}. ${btn}`).join('\n');
        const fullMessage = `${message}\n\n${buttonText}`;
        return this.sendMessage(to, fullMessage);
    }

    /**
     * Send an image message
     * @param {string} to - Phone number
     * @param {string} imageUrl - URL of the image
     * @param {string} caption - Optional caption
     */
    async sendImageMessage(to, imageUrl, caption = '') {
        try {
            const chatId = to.includes('@') ? to : `${to}@c.us`;
            const url = `${this.baseUrl}/sendFileByUrl/${this.apiToken}`;

            const payload = {
                chatId: chatId,
                urlFile: imageUrl,
                fileName: 'image.jpg',
                caption: caption
            };

            const response = await axios.post(url, payload, {
                headers: { 'Content-Type': 'application/json' }
            });

            return response.data;
        } catch (error) {
            console.error(`❌ Failed to send image:`, error.message);
            throw error;
        }
    }

    /**
     * Check connection state
     */
    async checkConnection() {
        try {
            const url = `${this.baseUrl}/getStateInstance/${this.apiToken}`;
            const response = await axios.get(url);
            return response.data;
        } catch (error) {
            console.error('❌ Failed to check connection:', error.message);
            throw error;
        }
    }

    /**
     * Get QR code for linking WhatsApp
     */
    async getQRCode() {
        try {
            const url = `${this.baseUrl}/qr/${this.apiToken}`;
            const response = await axios.get(url);
            return response.data;
        } catch (error) {
            console.error('❌ Failed to get QR code:', error.message);
            throw error;
        }
    }

    /**
     * Set webhook URL in Green API settings
     * Note: This can also be done via Green API dashboard
     */
    async setWebhook(webhookUrl) {
        try {
            const url = `${this.baseUrl}/setSettings/${this.apiToken}`;

            const payload = {
                webhookUrl: webhookUrl,
                webhookUrlToken: '',
                outgoingWebhook: 'yes',
                outgoingMessageWebhook: 'yes',
                incomingWebhook: 'yes'
            };

            const response = await axios.post(url, payload, {
                headers: { 'Content-Type': 'application/json' }
            });

            console.log('✅ Webhook configured');
            return response.data;
        } catch (error) {
            console.error('❌ Failed to set webhook:', error.message);
            throw error;
        }
    }
}

export default new GreenApiClient();
