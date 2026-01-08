/**
 * Webhook Handler for WhatsApp Messages
 * Parses incoming messages from Evolution API
 */

/**
 * Parse incoming webhook payload from Evolution API
 * @param {Object} payload - Raw webhook payload
 * @returns {Object|null} Parsed message object or null if not a valid message
 */
export function parseWebhookPayload(payload) {
    try {
        // Evolution API webhook structure
        const { event, data, instance } = payload;

        // Only process incoming messages
        if (event !== 'messages.upsert') {
            return null;
        }

        // Extract message data
        const message = data?.message;
        if (!message) {
            return null;
        }

        // Get sender info
        const remoteJid = data.key?.remoteJid || '';
        const sender = remoteJid.replace('@s.whatsapp.net', '').replace('@g.us', '');

        // Check if message is from user (not from bot itself)
        const fromMe = data.key?.fromMe || false;
        if (fromMe) {
            return null;
        }

        // Extract message content based on type
        let messageContent = '';
        let messageType = 'text';

        if (message.conversation) {
            messageContent = message.conversation;
            messageType = 'text';
        } else if (message.extendedTextMessage?.text) {
            messageContent = message.extendedTextMessage.text;
            messageType = 'text';
        } else if (message.imageMessage) {
            messageContent = message.imageMessage.caption || '[Image]';
            messageType = 'image';
        } else if (message.audioMessage) {
            messageContent = '[Audio Message]';
            messageType = 'audio';
        } else if (message.documentMessage) {
            messageContent = message.documentMessage.fileName || '[Document]';
            messageType = 'document';
        } else if (message.buttonsResponseMessage) {
            messageContent = message.buttonsResponseMessage.selectedButtonId;
            messageType = 'button_response';
        } else if (message.listResponseMessage) {
            messageContent = message.listResponseMessage.singleSelectReply?.selectedRowId || '';
            messageType = 'list_response';
        }

        // Return parsed message
        return {
            sender: sender,
            senderJid: remoteJid,
            content: messageContent.trim(),
            type: messageType,
            timestamp: data.messageTimestamp || Date.now(),
            instanceName: instance,
            pushName: data.pushName || 'User',
            isGroup: remoteJid.includes('@g.us'),
            rawData: data
        };
    } catch (error) {
        console.error('❌ Error parsing webhook payload:', error.message);
        return null;
    }
}

/**
 * Validate webhook request (optional security check)
 * @param {Object} headers - Request headers
 * @returns {boolean} Whether the request is valid
 */
export function validateWebhookRequest(headers) {
    // Evolution API doesn't require signature validation by default
    // But you can add custom API key validation here
    return true;
}

/**
 * Format phone number for WhatsApp
 * @param {string} phoneNumber - Phone number to format
 * @returns {string} Formatted phone number
 */
export function formatPhoneNumber(phoneNumber) {
    // Remove any non-digit characters
    let cleaned = phoneNumber.replace(/\D/g, '');

    // Add Indonesia country code if not present
    if (cleaned.startsWith('0')) {
        cleaned = '62' + cleaned.substring(1);
    }

    return cleaned;
}
