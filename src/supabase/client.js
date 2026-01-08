
import { createClient } from '@supabase/supabase-js';

/**
 * Supabase Database Client
 * Replaces the Google Sheets client interface
 */
class SupabaseClient {
    constructor() {
        this.supabaseUrl = process.env.SUPABASE_URL;
        this.supabaseKey = process.env.SUPABASE_KEY;
        this.supabase = null;
    }

    /**
     * Initialize Supabase client
     */
    initialize() {
        if (!this.supabaseUrl || !this.supabaseKey) {
            console.warn('⚠️ SUPABASE_URL or SUPABASE_KEY is not set');
            return;
        }

        this.supabase = createClient(this.supabaseUrl, this.supabaseKey);
        console.log('✅ Supabase client initialized');
    }

    /**
     * Add a new row to the orders table
     * @param {Object} data - Order data
     */
    async addRow(data) {
        if (!this.supabase) this.initialize();
        if (!this.supabase) return { success: false, message: 'Database not initialized' };

        try {
            const { data: result, error } = await this.supabase
                .from('orders')
                .insert([{
                    nama: data.nama,
                    pesanan: data.pesanan,
                    alamat: data.alamat,
                    telepon: data.telepon,
                    status: 'Pending'
                }])
                .select()
                .single();

            if (error) throw error;

            console.log('✅ Order saved to Supabase:', result.id);
            return {
                success: true,
                id: result.id,
                message: 'Pesanan berhasil disimpan'
            };

        } catch (error) {
            console.error('❌ Error saving to Supabase:', error.message);
            return { success: false, message: error.message };
        }
    }

    /**
     * Update an existing row
     * @param {string|number} id - Order ID
     * @param {Object} data - Data to update
     */
    async updateRow(id, data) {
        if (!this.supabase) this.initialize();
        if (!this.supabase) return { success: false, message: 'Database not initialized' };

        try {
            // Remove ID from update data if present
            const { id: _, ...updateData } = data;

            const { data: result, error } = await this.supabase
                .from('orders')
                .update(updateData)
                .eq('id', id)
                .select();

            if (error) throw error;

            if (result.length === 0) {
                return { success: false, message: 'Order ID not found' };
            }

            console.log('✅ Order updated in Supabase:', id);
            return {
                success: true,
                message: 'Pesanan berhasil diupdate'
            };

        } catch (error) {
            console.error('❌ Error updating Supabase:', error.message);
            return { success: false, message: error.message };
        }
    }

    /**
     * Find rows based on query
     * @param {Object} query - Query parameters (id, nama, telepon)
     */
    async findRows(query) {
        if (!this.supabase) this.initialize();
        if (!this.supabase) return [];

        try {
            let dbQuery = this.supabase.from('orders').select('*');

            if (query.id || query.id_pesanan) {
                dbQuery = dbQuery.eq('id', query.id || query.id_pesanan);
            } else if (query.nama) {
                dbQuery = dbQuery.ilike('nama', `%${query.nama}%`);
            } else if (query.telepon) {
                dbQuery = dbQuery.eq('telepon', query.telepon);
            } else {
                return [];
            }

            const { data, error } = await dbQuery;

            if (error) throw error;
            return data;

        } catch (error) {
            console.error('❌ Error searching Supabase:', error.message);
            return [];
        }
    }

    /**
     * Get all rows for context (limit recent)
     * @param {number} limit - Number of rows to fetch
     */
    async getAllRows(limit = 10) {
        if (!this.supabase) this.initialize();
        if (!this.supabase) return [];

        try {
            const { data, error } = await this.supabase
                .from('orders')
                .select('*')
                .order('created_at', { ascending: false })
                .limit(limit);

            if (error) throw error;
            return data;
        } catch (error) {
            console.error('❌ Error fetching recent orders:', error.message);
            return [];
        }
    }
}

export default new SupabaseClient();
