/**
 * Webhook Handler for Green API Messages
 * Parses incoming messages from Green API webhooks
 */

/**
 * Parse incoming webhook payload from Green API
 * @param {Object} payload - Raw webhook payload
 * @returns {Object|null} Parsed message object or null if not a valid message
 */
export function parseGreenApiWebhook(payload) {
    try {
        const { typeWebhook, instanceData, senderData, messageData } = payload;

        // Only process incoming messages
        if (typeWebhook !== 'incomingMessageReceived') {
            return null;
        }

        // Get sender info
        const sender = senderData?.sender?.replace('@c.us', '') || '';
        const senderName = senderData?.senderName || 'User';

        // Extract message content based on type
        let messageContent = '';
        let messageType = 'text';

        if (messageData?.typeMessage === 'textMessage') {
            messageContent = messageData.textMessageData?.textMessage || '';
            messageType = 'text';
        } else if (messageData?.typeMessage === 'extendedTextMessage') {
            messageContent = messageData.extendedTextMessageData?.text || '';
            messageType = 'text';
        } else if (messageData?.typeMessage === 'imageMessage') {
            messageContent = messageData.imageMessage?.caption || '[Image]';
            messageType = 'image';
        } else if (messageData?.typeMessage === 'audioMessage') {
            messageContent = '[Audio Message]';
            messageType = 'audio';
        } else if (messageData?.typeMessage === 'documentMessage') {
            messageContent = messageData.documentMessage?.fileName || '[Document]';
            messageType = 'document';
        } else {
            // Unknown message type
            return null;
        }

        // Return parsed message
        return {
            sender: sender,
            senderJid: senderData?.sender || `${sender}@c.us`,
            content: messageContent.trim(),
            type: messageType,
            timestamp: messageData?.timestamp || Date.now(),
            instanceName: instanceData?.idInstance || '',
            pushName: senderName,
            isGroup: senderData?.sender?.includes('@g.us') || false,
            rawData: payload
        };
    } catch (error) {
        console.error('❌ Error parsing Green API webhook:', error.message);
        return null;
    }
}

/**
 * Validate webhook request (optional security check)
 * @param {Object} headers - Request headers
 * @returns {boolean} Whether the request is valid
 */
export function validateGreenApiRequest(headers) {
    // Green API doesn't require signature validation
    // But you can add your own token validation here
    return true;
}

/**
 * Format phone number for WhatsApp
 * @param {string} phoneNumber - Phone number to format
 * @returns {string} Formatted phone number with @c.us suffix
 */
export function formatPhoneNumber(phoneNumber) {
    // Remove any non-digit characters
    let cleaned = phoneNumber.replace(/\D/g, '');

    // Add Indonesia country code if not present
    if (cleaned.startsWith('0')) {
        cleaned = '62' + cleaned.substring(1);
    }

    return `${cleaned}@c.us`;
}
