import 'dotenv/config';
import express from 'express';
import greenApiClient from './whatsapp/greenapi.js';
import { parseGreenApiWebhook } from './whatsapp/greenapi-webhook.js';
import groqClient from './ai/groq.js';
import supabaseClient from './supabase/client.js';
import { routeIntent, getOrdersForContext } from './router/intentRouter.js';

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging
app.use((req, res, next) => {
    console.log(`📥 ${req.method} ${req.path}`);
    next();
});

/**
 * Health check endpoint
 */
app.get('/health', (req, res) => {
    res.json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        service: 'WhatsApp CS AI Chatbot (Green API)'
    });
});

/**
 * Webhook endpoint for Green API
 * This receives all incoming WhatsApp messages
 */
app.post('/webhook', async (req, res) => {
    try {
        // Acknowledge receipt immediately
        console.log('🔔 Webhook HIT!');
        res.status(200).json({ received: true });

        // Parse the incoming message (Green API format)
        const parsedMessage = parseGreenApiWebhook(req.body);

        if (!parsedMessage) {
            console.log('⏭️ Skipping non-message event');
            return;
        }

        console.log(`📩 Message from ${parsedMessage.pushName} (${parsedMessage.sender}): ${parsedMessage.content}`);

        // Skip if message is empty
        if (!parsedMessage.content || parsedMessage.content.trim() === '') {
            console.log('⏭️ Skipping empty message');
            return;
        }

        // Process the message with AI
        await processAndReply(parsedMessage);

    } catch (error) {
        console.error('❌ Webhook error:', error.message);
    }
});

/**
 * Webhook verification endpoint (GET)
 */
app.get('/webhook', (req, res) => {
    res.status(200).send('Webhook endpoint active');
});

/**
 * Process message with AI and send reply
 */
async function processAndReply(message) {
    try {
        // Get order context for AI
        const orderContext = await getOrdersForContext();

        // Process message with Groq AI
        const aiResponse = await groqClient.processMessage(message.content, orderContext);

        // Route the intent and execute actions
        const result = await routeIntent(aiResponse, message.sender);

        // Send reply via Green API
        await greenApiClient.sendMessage(message.senderJid, result.reply);

        console.log(`✅ Replied to ${message.sender}: ${result.actionPerformed}`);

    } catch (error) {
        console.error('❌ Error processing message:', error);
        console.error('Stack:', error.stack);
        if (error.response) {
            console.error('API Response Error:', error.response.data);
        }

        // Send error message to user
        try {
            await greenApiClient.sendMessage(
                message.senderJid,
                `Lapor Error: ${error.message}\n\nStack: ${error.stack?.substring(0, 100)}`
            );
        } catch (sendError) {
            console.error('❌ Failed to send error message:', sendError.message);
        }
    }
}

/**
 * Initialize services and start server
 */
async function startServer() {
    try {
        console.log('🚀 Starting WhatsApp CS AI Chatbot (Green API)...');

        // Initialize Groq AI
        groqClient.initialize();
        console.log('✅ Groq AI client initialized');

        // Initialize Supabase (non-fatal if fails)
        try {
            supabaseClient.initialize();
            console.log('✅ Supabase client initialized');

        } catch (dbError) {
            console.log('⚠️ Supabase initialization failed:', dbError.message);
            console.log('   Bot will still work for Q&A, but cannot save orders.');
        }

        // Check WhatsApp connection via Green API
        try {
            const connectionState = await greenApiClient.checkConnection();
            console.log('📱 WhatsApp connection:', connectionState.stateInstance || connectionState);
        } catch (error) {
            console.log('⚠️ WhatsApp not connected. Please check Green API dashboard.');
        }

        // Start Express server
        app.listen(PORT, () => {
            console.log(`\n✅ Server running on http://localhost:${PORT}`);
            console.log(`📌 Webhook URL: http://localhost:${PORT}/webhook`);
            console.log(`💚 Health check: http://localhost:${PORT}/health`);
            console.log('\n📋 Quick Setup:');
            console.log('1. Go to https://console.green-api.com');
            console.log('2. Create instance and scan QR code');
            console.log('3. Set webhook URL to your public URL + /webhook');
            console.log('4. Start chatting!\n');
        });

    } catch (error) {
        console.error('❌ Failed to start server:', error.message);
        process.exit(1);
    }
}

// Handle graceful shutdown
process.on('SIGINT', () => {
    console.log('\n👋 Shutting down gracefully...');
    process.exit(0);
});

// Start the server
startServer();
