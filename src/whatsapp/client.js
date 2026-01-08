import axios from 'axios';

/**
 * WhatsApp Client for Evolution API
 * Handles sending messages via WhatsApp
 */
class WhatsAppClient {
  constructor() {
    this.apiUrl = process.env.EVOLUTION_API_URL;
    this.apiKey = process.env.EVOLUTION_API_KEY;
    this.instanceName = process.env.EVOLUTION_INSTANCE_NAME;
  }

  /**
   * Get headers for API requests
   */
  getHeaders() {
    return {
      'Content-Type': 'application/json',
      'apikey': this.apiKey
    };
  }

  /**
   * Send a text message to a phone number
   * @param {string} to - Phone number with country code (e.g., 6281234567890)
   * @param {string} message - Text message to send
   */
  async sendMessage(to, message) {
    try {
      const url = `${this.apiUrl}/message/sendText/${this.instanceName}`;
      
      const payload = {
        number: to,
        text: message
      };

      const response = await axios.post(url, payload, {
        headers: this.getHeaders()
      });

      console.log(`✅ Message sent to ${to}`);
      return response.data;
    } catch (error) {
      console.error(`❌ Failed to send message to ${to}:`, error.message);
      throw error;
    }
  }

  /**
   * Send a message with buttons
   * @param {string} to - Phone number
   * @param {string} title - Title text
   * @param {string} description - Description text
   * @param {Array} buttons - Array of button objects
   */
  async sendButtonMessage(to, title, description, buttons) {
    try {
      const url = `${this.apiUrl}/message/sendButtons/${this.instanceName}`;
      
      const payload = {
        number: to,
        title: title,
        description: description,
        buttons: buttons.map((btn, index) => ({
          buttonId: `btn_${index}`,
          buttonText: { displayText: btn }
        }))
      };

      const response = await axios.post(url, payload, {
        headers: this.getHeaders()
      });

      return response.data;
    } catch (error) {
      console.error(`❌ Failed to send button message:`, error.message);
      throw error;
    }
  }

  /**
   * Send an image message
   * @param {string} to - Phone number
   * @param {string} imageUrl - URL of the image
   * @param {string} caption - Optional caption for the image
   */
  async sendImageMessage(to, imageUrl, caption = '') {
    try {
      const url = `${this.apiUrl}/message/sendMedia/${this.instanceName}`;
      
      const payload = {
        number: to,
        mediatype: 'image',
        media: imageUrl,
        caption: caption
      };

      const response = await axios.post(url, payload, {
        headers: this.getHeaders()
      });

      return response.data;
    } catch (error) {
      console.error(`❌ Failed to send image message:`, error.message);
      throw error;
    }
  }

  /**
   * Check if the WhatsApp instance is connected
   */
  async checkConnection() {
    try {
      const url = `${this.apiUrl}/instance/connectionState/${this.instanceName}`;
      
      const response = await axios.get(url, {
        headers: this.getHeaders()
      });

      return response.data;
    } catch (error) {
      console.error('❌ Failed to check connection:', error.message);
      throw error;
    }
  }
}

export default new WhatsAppClient();
