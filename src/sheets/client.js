import { google } from 'googleapis';

/**
 * Google Sheets Client for storing and retrieving order data
 */
class SheetsClient {
    constructor() {
        this.sheets = null;
        this.spreadsheetId = process.env.GOOGLE_SHEETS_ID;
        this.sheetName = 'Sheet1'; // Default sheet name (use first sheet)
    }

    /**
     * Initialize the Google Sheets client with service account
     */
    async initialize() {
        try {
            const auth = new google.auth.GoogleAuth({
                credentials: {
                    client_email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
                    private_key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n')
                },
                scopes: ['https://www.googleapis.com/auth/spreadsheets']
            });

            const authClient = await auth.getClient();
            this.sheets = google.sheets({ version: 'v4', auth: authClient });

            console.log('✅ Google Sheets client initialized');
            return true;
        } catch (error) {
            console.error('❌ Failed to initialize Google Sheets:', error.message);
            throw error;
        }
    }

    /**
     * Ensure the Sheets client is initialized
     */
    async ensureInitialized() {
        if (!this.sheets) {
            await this.initialize();
        }
    }

    /**
     * Add a new row to the spreadsheet
     * @param {Object} data - Order data to add
     * @returns {Object} Result of the operation
     */
    async addRow(data) {
        await this.ensureInitialized();

        try {
            // Generate a unique ID
            const id = `ORD-${Date.now()}`;
            const timestamp = new Date().toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' });

            // Prepare row data: ID, Nama, Pesanan, Alamat, Telepon, Status, Timestamp
            const rowData = [
                id,
                data.nama || '',
                data.pesanan || '',
                data.alamat || '',
                data.telepon || '',
                'Pending',
                timestamp
            ];

            const response = await this.sheets.spreadsheets.values.append({
                spreadsheetId: this.spreadsheetId,
                range: `${this.sheetName}!A:G`,
                valueInputOption: 'USER_ENTERED',
                insertDataOption: 'INSERT_ROWS',
                requestBody: {
                    values: [rowData]
                }
            });

            console.log(`✅ Added new order: ${id}`);
            return {
                success: true,
                id: id,
                data: data
            };
        } catch (error) {
            console.error('❌ Failed to add row:', error.message);
            throw error;
        }
    }

    /**
     * Find rows matching a query
     * @param {Object} query - Search criteria (e.g., { nama: 'Budi' })
     * @returns {Array} Matching rows
     */
    async findRows(query) {
        await this.ensureInitialized();

        try {
            const response = await this.sheets.spreadsheets.values.get({
                spreadsheetId: this.spreadsheetId,
                range: `${this.sheetName}!A:G`
            });

            const rows = response.data.values || [];

            if (rows.length <= 1) {
                return []; // Only header row or empty
            }

            // Header: ID, Nama, Pesanan, Alamat, Telepon, Status, Timestamp
            const headers = rows[0];
            const dataRows = rows.slice(1);

            // Filter rows based on query
            const results = dataRows
                .map((row, index) => ({
                    rowIndex: index + 2, // 1-indexed, plus header
                    id: row[0] || '',
                    nama: row[1] || '',
                    pesanan: row[2] || '',
                    alamat: row[3] || '',
                    telepon: row[4] || '',
                    status: row[5] || '',
                    timestamp: row[6] || ''
                }))
                .filter(row => {
                    // Match based on query criteria
                    if (query.nama) {
                        return row.nama.toLowerCase().includes(query.nama.toLowerCase());
                    }
                    if (query.id_pesanan || query.id) {
                        const searchId = query.id_pesanan || query.id;
                        return row.id.toLowerCase().includes(searchId.toLowerCase());
                    }
                    if (query.telepon) {
                        return row.telepon.includes(query.telepon);
                    }
                    return false;
                });

            console.log(`🔍 Found ${results.length} matching orders`);
            return results;
        } catch (error) {
            console.error('❌ Failed to find rows:', error.message);
            throw error;
        }
    }

    /**
     * Update a row in the spreadsheet
     * @param {string} id - Order ID to update
     * @param {Object} data - Data to update
     * @returns {Object} Result of the operation
     */
    async updateRow(id, data) {
        await this.ensureInitialized();

        try {
            // First, find the row with this ID
            const rows = await this.findRows({ id: id });

            if (rows.length === 0) {
                return {
                    success: false,
                    message: `Pesanan dengan ID ${id} tidak ditemukan`
                };
            }

            const row = rows[0];
            const rowIndex = row.rowIndex;

            // Build update values
            const updatedRow = [
                row.id,
                data.nama || row.nama,
                data.pesanan || row.pesanan,
                data.alamat || row.alamat,
                data.telepon || row.telepon,
                data.status || row.status,
                row.timestamp
            ];

            await this.sheets.spreadsheets.values.update({
                spreadsheetId: this.spreadsheetId,
                range: `${this.sheetName}!A${rowIndex}:G${rowIndex}`,
                valueInputOption: 'USER_ENTERED',
                requestBody: {
                    values: [updatedRow]
                }
            });

            console.log(`✅ Updated order: ${id}`);
            return {
                success: true,
                id: id,
                data: data
            };
        } catch (error) {
            console.error('❌ Failed to update row:', error.message);
            throw error;
        }
    }

    /**
     * Get all orders (for AI context)
     * @param {number} limit - Maximum number of rows to return
     * @returns {Array} All orders
     */
    async getAllRows(limit = 50) {
        await this.ensureInitialized();

        try {
            const response = await this.sheets.spreadsheets.values.get({
                spreadsheetId: this.spreadsheetId,
                range: `${this.sheetName}!A:G`
            });

            const rows = response.data.values || [];

            if (rows.length <= 1) {
                return [];
            }

            const dataRows = rows.slice(1, limit + 1);

            return dataRows.map(row => ({
                id: row[0] || '',
                nama: row[1] || '',
                pesanan: row[2] || '',
                alamat: row[3] || '',
                telepon: row[4] || '',
                status: row[5] || '',
                timestamp: row[6] || ''
            }));
        } catch (error) {
            console.error('❌ Failed to get all rows:', error.message);
            throw error;
        }
    }

    /**
     * Create initial sheet with headers if it doesn't exist
     */
    async initializeSheet() {
        await this.ensureInitialized();

        try {
            // Check if sheet has headers
            const response = await this.sheets.spreadsheets.values.get({
                spreadsheetId: this.spreadsheetId,
                range: `${this.sheetName}!A1:G1`
            });

            const hasHeaders = response.data.values && response.data.values.length > 0;

            if (!hasHeaders) {
                // Add headers
                const headers = ['ID', 'Nama', 'Pesanan', 'Alamat', 'Telepon', 'Status', 'Timestamp'];

                await this.sheets.spreadsheets.values.update({
                    spreadsheetId: this.spreadsheetId,
                    range: `${this.sheetName}!A1:G1`,
                    valueInputOption: 'USER_ENTERED',
                    requestBody: {
                        values: [headers]
                    }
                });

                console.log('✅ Sheet headers initialized');
            }

            return true;
        } catch (error) {
            console.error('❌ Failed to initialize sheet:', error.message);
            throw error;
        }
    }
}

export default new SheetsClient();
