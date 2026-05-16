const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode');
const path = require('path');
const fs = require('fs');

class WhatsAppManager {
    constructor(db, io) {
        this.db = db;
        this.io = io;
        this.clients = new Map();
    }

    async createSession(sessionId, sessionName) {
        if (this.clients.has(sessionId)) {
            throw new Error('Session already exists');
        }

        // Create session in database
        this.db.createSession(sessionId, sessionName);

        // Create WhatsApp client
        const client = new Client({
            authStrategy: new LocalAuth({
                clientId: sessionId,
                dataPath: path.join(__dirname, '..', 'sessions')
            }),
            puppeteer: {
                headless: true,
                args: [
                    '--no-sandbox',
                    '--disable-setuid-sandbox',
                    '--disable-dev-shm-usage',
                    '--disable-accelerated-2d-canvas',
                    '--no-first-run',
                    '--no-zygote',
                    '--disable-gpu'
                ]
            }
        });

        // QR Code event
        client.on('qr', async (qr) => {
            console.log(`📱 QR Code generated for session: ${sessionId}`);
            const qrDataUrl = await qrcode.toDataURL(qr);
            this.db.updateSessionQR(sessionId, qrDataUrl);
            this.db.updateSessionStatus(sessionId, 'qr_ready');

            this.io.emit('qr', {
                sessionId,
                qr: qrDataUrl
            });
        });

        // Ready event
        client.on('ready', async () => {
            console.log(`✅ Session ${sessionId} is ready!`);
            const info = client.info;
            this.db.updateSessionStatus(sessionId, 'connected', info.wid.user);
            this.db.updateSessionQR(sessionId, null);

            this.io.emit('session_ready', {
                sessionId,
                phoneNumber: info.wid.user,
                name: info.pushname
            });
        });

        // Authenticated event
        client.on('authenticated', () => {
            console.log(`🔐 Session ${sessionId} authenticated`);
            this.db.updateSessionStatus(sessionId, 'authenticated');
        });

        // Disconnected event
        client.on('disconnected', (reason) => {
            console.log(`⚠️ Session ${sessionId} disconnected:`, reason);
            this.db.updateSessionStatus(sessionId, 'disconnected');
            this.clients.delete(sessionId);

            this.io.emit('session_disconnected', {
                sessionId,
                reason
            });
        });

        // Message received event
        client.on('message', async (message) => {
            console.log(`📨 Message received in session ${sessionId}`);
            const contact = await message.getContact();

            this.db.logMessage(
                sessionId,
                message.from,
                message.to,
                message.type,
                message.body,
                null
            );

            this.io.emit('message_received', {
                sessionId,
                from: message.from,
                body: message.body,
                type: message.type,
                contactName: contact.name || contact.pushname
            });
        });

        // Initialize client
        this.clients.set(sessionId, client);
        await client.initialize();

        return sessionId;
    }

    async getSession(sessionId) {
        return this.clients.get(sessionId);
    }

    async destroySession(sessionId) {
        const client = this.clients.get(sessionId);
        if (client) {
            await client.destroy();
            this.clients.delete(sessionId);
            this.db.deleteSession(sessionId);

            // Clean up session files
            const sessionPath = path.join(__dirname, '..', 'sessions', `session-${sessionId}`);
            if (fs.existsSync(sessionPath)) {
                fs.rmSync(sessionPath, { recursive: true, force: true });
            }

            return true;
        }
        return false;
    }

    async sendTextMessage(sessionId, to, message) {
        const client = this.clients.get(sessionId);
        if (!client) {
            throw new Error('Session not found');
        }

        const formattedNumber = this.formatPhoneNumber(to);
        const chatId = `${formattedNumber}@c.us`;

        await client.sendMessage(chatId, message);

        this.db.logMessage(sessionId, client.info.wid.user, formattedNumber, 'text', message);
        this.db.logActivity(sessionId, 'message_sent', {
            to: formattedNumber,
            type: 'text',
            length: message.length
        });

        return true;
    }

    async sendImage(sessionId, to, imagePath, caption = '') {
        const client = this.clients.get(sessionId);
        if (!client) {
            throw new Error('Session not found');
        }

        const formattedNumber = this.formatPhoneNumber(to);
        const chatId = `${formattedNumber}@c.us`;

        const media = require('whatsapp-web.js').MessageMedia.fromFilePath(imagePath);
        await client.sendMessage(chatId, media, { caption });

        this.db.logMessage(sessionId, client.info.wid.user, formattedNumber, 'image', caption, imagePath);
        this.db.logActivity(sessionId, 'message_sent', {
            to: formattedNumber,
            type: 'image'
        });

        return true;
    }

    async sendVoice(sessionId, to, audioPath) {
        const client = this.clients.get(sessionId);
        if (!client) {
            throw new Error('Session not found');
        }

        const formattedNumber = this.formatPhoneNumber(to);
        const chatId = `${formattedNumber}@c.us`;

        const media = require('whatsapp-web.js').MessageMedia.fromFilePath(audioPath);
        await client.sendMessage(chatId, media, { sendAudioAsVoice: true });

        this.db.logMessage(sessionId, client.info.wid.user, formattedNumber, 'voice', '[Audio]', audioPath);
        this.db.logActivity(sessionId, 'message_sent', {
            to: formattedNumber,
            type: 'voice'
        });

        return true;
    }

    async getContacts(sessionId) {
        const client = this.clients.get(sessionId);
        if (!client) {
            throw new Error('Session not found');
        }

        const contacts = await client.getContacts();
        return contacts.filter(c => !c.isMe && !c.isGroup);
    }

    async saveContact(sessionId, number, name) {
        const formattedNumber = this.formatPhoneNumber(number);
        this.db.addContact(sessionId, formattedNumber, name, false);

        this.db.logActivity(sessionId, 'contact_added', {
            number: formattedNumber,
            name
        });

        return true;
    }

    formatPhoneNumber(number) {
        // Remove all non-numeric characters
        let cleaned = number.replace(/\D/g, '');

        // If doesn't have country code, assume Brazil (55)
        if (!cleaned.startsWith('55') && cleaned.length <= 11) {
            cleaned = '55' + cleaned;
        }

        return cleaned;
    }

    getAllActiveSessions() {
        return Array.from(this.clients.keys());
    }

    isSessionActive(sessionId) {
        const client = this.clients.get(sessionId);
        return client && client.info;
    }
}

module.exports = WhatsAppManager;
