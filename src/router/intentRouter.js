import supabaseClient from '../supabase/client.js';

/**
 * Intent Router
 * Routes AI responses to appropriate actions (Google Sheets operations)
 */

/**
 * Process the AI response and execute the corresponding action
 * @param {Object} aiResponse - Parsed AI response with intent and data
 * @param {string} senderPhone - Sender's phone number (for context)
 * @returns {Object} Result of the action
 */
export async function routeIntent(aiResponse, senderPhone) {
    const { intent, reply, data, action } = aiResponse;

    console.log(`🔀 Routing intent: ${intent}, action: ${action}`);

    try {
        switch (action) {
            case 'ADD_ROW':
                return await handleAddRow(data, reply, senderPhone);

            case 'UPDATE_ROW':
                return await handleUpdateRow(data, reply);

            case 'FIND_ROW':
                return await handleFindRow(data, reply);

            case 'NONE':
            default:
                // No action needed, just return the reply
                return {
                    success: true,
                    reply: reply,
                    actionPerformed: 'NONE'
                };
        }
    } catch (error) {
        console.error('❌ Error routing intent:', error.message);
        return {
            success: false,
            reply: `Lapor Error Router: ${error.message}`,
            actionPerformed: 'ERROR',
            error: error.message
        };
    }
}

/**
 * Handle adding a new order to Google Sheets
 */
async function handleAddRow(data, reply, senderPhone) {
    if (!data) {
        return {
            success: false,
            reply: 'Maaf, data pesanan tidak lengkap. Mohon berikan nama, pesanan, dan alamat Anda.',
            actionPerformed: 'NONE'
        };
    }

    // Add sender phone if available and not provided
    if (senderPhone && !data.telepon) {
        data.telepon = senderPhone;
    }

    const result = await supabaseClient.addRow(data);

    if (result.success) {
        // Enhance reply with order ID
        const enhancedReply = `${reply}\n\n📋 ID Pesanan Anda: *${result.id}*\nSimpan ID ini untuk mengecek status pesanan.`;

        return {
            success: true,
            reply: enhancedReply,
            actionPerformed: 'ADD_ROW',
            orderId: result.id
        };
    }

    return {
        success: false,
        reply: 'Maaf, gagal menyimpan pesanan. Silakan coba lagi.',
        actionPerformed: 'ADD_ROW_FAILED'
    };
}

/**
 * Handle updating an existing order
 */
async function handleUpdateRow(data, reply) {
    if (!data || (!data.id_pesanan && !data.id)) {
        return {
            success: false,
            reply: 'Maaf, ID pesanan diperlukan untuk update. Mohon berikan ID pesanan Anda.',
            actionPerformed: 'NONE'
        };
    }

    const orderId = data.id_pesanan || data.id;
    const result = await supabaseClient.updateRow(orderId, data);

    if (result.success) {
        return {
            success: true,
            reply: reply,
            actionPerformed: 'UPDATE_ROW'
        };
    }

    return {
        success: false,
        reply: result.message || 'Maaf, gagal memperbarui pesanan.',
        actionPerformed: 'UPDATE_ROW_FAILED'
    };
}

/**
 * Handle finding/querying orders
 */
async function handleFindRow(data, reply) {
    if (!data) {
        return {
            success: true,
            reply: 'Mohon berikan nama atau ID pesanan untuk dicari.',
            actionPerformed: 'NONE'
        };
    }

    const results = await supabaseClient.findRows(data);

    if (results.length === 0) {
        const searchTerm = data.nama || data.id_pesanan || data.telepon || 'tersebut';
        return {
            success: true,
            reply: `Maaf, tidak ditemukan pesanan dengan kriteria ${searchTerm}. Pastikan nama/ID yang dimasukkan benar. 🔍`,
            actionPerformed: 'FIND_ROW',
            results: []
        };
    }

    // Format results
    const formattedResults = results.map((order, index) => {
        return `\n${index + 1}. *ID:* ${order.id}\n   *Nama:* ${order.nama}\n   *Pesanan:* ${order.pesanan}\n   *Status:* ${order.status || 'Pending'}\n   *Alamat:* ${order.alamat}`;
    }).join('\n');

    const enhancedReply = `📦 *Hasil Pencarian:*${formattedResults}`;

    return {
        success: true,
        reply: enhancedReply,
        actionPerformed: 'FIND_ROW',
        results: results
    };
}

/**
 * Get order context for AI (recent orders)
 * @returns {Array} Recent orders for AI context
 */
export async function getOrdersForContext() {
    try {
        const orders = await supabaseClient.getAllRows(20);
        return orders;
    } catch (error) {
        console.error('❌ Error getting orders for context:', error.message);
        return [];
    }
}
