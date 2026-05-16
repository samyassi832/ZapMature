const fs = require('fs');
const path = require('path');

class MaturationEngine {
    constructor(whatsappManager, db) {
        this.whatsappManager = whatsappManager;
        this.db = db;
        this.activeMaturationSessions = new Map();

        // Conversation templates
        this.conversationTemplates = [
            {
                category: 'greeting',
                messages: [
                    'Oi! Tudo bem?',
                    'Olá! Como vai?',
                    'E aí, beleza?',
                    'Opa! Tudo certo?',
                    'Olá! Tudo tranquilo?'
                ]
            },
            {
                category: 'casual_talk',
                messages: [
                    'Que legal! Me conta mais sobre isso',
                    'Sério? Não sabia disso!',
                    'Interessante! E você gostou?',
                    'Nossa, que massa!',
                    'Entendo... e como foi?'
                ]
            },
            {
                category: 'daily_life',
                messages: [
                    'E aí, como foi seu dia?',
                    'Fez algo legal hoje?',
                    'Tá muito corrido aí?',
                    'E o trabalho, como tá?',
                    'Fim de semana tá chegando, algum plano?'
                ]
            },
            {
                category: 'response',
                messages: [
                    'Sim, com certeza!',
                    'Pode ser!',
                    'Combinado então!',
                    'Perfeito!',
                    'Ok, entendido!'
                ]
            }
        ];

        // Media templates
        this.mediaExamples = {
            images: [],
            audios: []
        };
    }

    // Start maturation process for a session
    startMaturation(sessionId, config = {}) {
        if (this.activeMaturationSessions.has(sessionId)) {
            throw new Error('Maturation already running for this session');
        }

        const defaultConfig = {
            messagesPerDay: 20,
            voiceMessagesPerDay: 3,
            imageMessagesPerDay: 2,
            minDelay: 180000, // 3 minutes
            maxDelay: 600000, // 10 minutes
            workingHoursOnly: true,
            workingHoursStart: 8,
            workingHoursEnd: 22,
            conversationProbability: 0.7,
            ...config
        };

        const maturationData = {
            config: defaultConfig,
            messagesCount: 0,
            voiceCount: 0,
            imageCount: 0,
            running: true,
            intervalId: null
        };

        this.activeMaturationSessions.set(sessionId, maturationData);
        this.runMaturationCycle(sessionId);

        console.log(`🌱 Maturation started for session: ${sessionId}`);
        return true;
    }

    // Stop maturation process
    stopMaturation(sessionId) {
        const maturationData = this.activeMaturationSessions.get(sessionId);
        if (maturationData) {
            maturationData.running = false;
            if (maturationData.intervalId) {
                clearTimeout(maturationData.intervalId);
            }
            this.activeMaturationSessions.delete(sessionId);
            console.log(`⏸️ Maturation stopped for session: ${sessionId}`);
            return true;
        }
        return false;
    }

    // Main maturation cycle
    async runMaturationCycle(sessionId) {
        const maturationData = this.activeMaturationSessions.get(sessionId);
        if (!maturationData || !maturationData.running) {
            return;
        }

        const { config } = maturationData;

        try {
            // Check if within working hours
            if (config.workingHoursOnly && !this.isWorkingHours(config)) {
                console.log(`⏰ Outside working hours for session ${sessionId}`);
                maturationData.intervalId = setTimeout(
                    () => this.runMaturationCycle(sessionId),
                    300000 // Check again in 5 minutes
                );
                return;
            }

            // Check daily limits
            const shouldSendMessage = maturationData.messagesCount < config.messagesPerDay;
            const shouldSendVoice = maturationData.voiceCount < config.voiceMessagesPerDay;
            const shouldSendImage = maturationData.imageCount < config.imageMessagesPerDay;

            if (!shouldSendMessage && !shouldSendVoice && !shouldSendImage) {
                console.log(`✅ Daily limits reached for session ${sessionId}`);
                // Reset counters at midnight
                maturationData.intervalId = setTimeout(
                    () => {
                        maturationData.messagesCount = 0;
                        maturationData.voiceCount = 0;
                        maturationData.imageCount = 0;
                        this.runMaturationCycle(sessionId);
                    },
                    this.getMillisecondsUntilMidnight()
                );
                return;
            }

            // Get contacts for this session
            const contacts = this.db.getContacts(sessionId);

            if (contacts.length === 0) {
                console.log(`⚠️ No contacts found for session ${sessionId}`);
                maturationData.intervalId = setTimeout(
                    () => this.runMaturationCycle(sessionId),
                    60000 // Try again in 1 minute
                );
                return;
            }

            // Select random contact
            const contact = contacts[Math.floor(Math.random() * contacts.length)];

            // Determine message type
            let messageType;
            if (shouldSendMessage && Math.random() < 0.7) {
                messageType = 'text';
            } else if (shouldSendImage && Math.random() < 0.2) {
                messageType = 'image';
            } else if (shouldSendVoice && Math.random() < 0.1) {
                messageType = 'voice';
            } else {
                messageType = 'text';
            }

            // Send message
            await this.sendHumanLikeMessage(sessionId, contact.phone_number, messageType);

            // Update counters
            maturationData.messagesCount++;
            if (messageType === 'voice') maturationData.voiceCount++;
            if (messageType === 'image') maturationData.imageCount++;

            // Update maturation level
            const currentLevel = this.db.getSession(sessionId)?.maturation_level || 0;
            this.db.updateMaturationLevel(sessionId, currentLevel + 1);

            // Schedule next message
            const delay = this.getRandomDelay(config.minDelay, config.maxDelay);
            console.log(`⏳ Next message in ${Math.round(delay / 60000)} minutes for session ${sessionId}`);

            maturationData.intervalId = setTimeout(
                () => this.runMaturationCycle(sessionId),
                delay
            );

        } catch (error) {
            console.error(`❌ Error in maturation cycle for session ${sessionId}:`, error);
            maturationData.intervalId = setTimeout(
                () => this.runMaturationCycle(sessionId),
                60000 // Retry in 1 minute
            );
        }
    }

    // Send human-like message
    async sendHumanLikeMessage(sessionId, to, messageType) {
        // Simulate typing delay
        await this.simulateTyping(1000, 3000);

        switch (messageType) {
            case 'text':
                const message = this.getRandomMessage();
                await this.whatsappManager.sendTextMessage(sessionId, to, message);
                console.log(`💬 Sent text message to ${to} from session ${sessionId}`);
                break;

            case 'image':
                const imagePath = await this.getRandomImage();
                if (imagePath) {
                    const caption = Math.random() < 0.5 ? this.getRandomMessage() : '';
                    await this.whatsappManager.sendImage(sessionId, to, imagePath, caption);
                    console.log(`🖼️ Sent image to ${to} from session ${sessionId}`);
                }
                break;

            case 'voice':
                const audioPath = await this.getRandomAudio();
                if (audioPath) {
                    await this.whatsappManager.sendVoice(sessionId, to, audioPath);
                    console.log(`🎤 Sent voice message to ${to} from session ${sessionId}`);
                }
                break;
        }

        // Random chance to send a follow-up message (simulate conversation)
        if (Math.random() < 0.3) {
            await this.simulateTyping(2000, 5000);
            const followUp = this.getRandomMessage();
            await this.whatsappManager.sendTextMessage(sessionId, to, followUp);
            console.log(`💬 Sent follow-up message to ${to} from session ${sessionId}`);
        }
    }

    // Helper functions
    getRandomMessage() {
        const allMessages = this.conversationTemplates.flatMap(t => t.messages);
        return allMessages[Math.floor(Math.random() * allMessages.length)];
    }

    async getRandomImage() {
        const imagesDir = path.join(__dirname, '..', 'media', 'images');
        if (!fs.existsSync(imagesDir)) {
            fs.mkdirSync(imagesDir, { recursive: true });
            return null;
        }

        const images = fs.readdirSync(imagesDir).filter(f =>
            f.endsWith('.jpg') || f.endsWith('.png') || f.endsWith('.jpeg')
        );

        if (images.length === 0) return null;

        return path.join(imagesDir, images[Math.floor(Math.random() * images.length)]);
    }

    async getRandomAudio() {
        const audioDir = path.join(__dirname, '..', 'media', 'audio');
        if (!fs.existsSync(audioDir)) {
            fs.mkdirSync(audioDir, { recursive: true });
            return null;
        }

        const audios = fs.readdirSync(audioDir).filter(f =>
            f.endsWith('.mp3') || f.endsWith('.ogg') || f.endsWith('.wav')
        );

        if (audios.length === 0) return null;

        return path.join(audioDir, audios[Math.floor(Math.random() * audios.length)]);
    }

    simulateTyping(min, max) {
        const delay = Math.floor(Math.random() * (max - min + 1)) + min;
        return new Promise(resolve => setTimeout(resolve, delay));
    }

    getRandomDelay(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    isWorkingHours(config) {
        const now = new Date();
        const hour = now.getHours();
        return hour >= config.workingHoursStart && hour < config.workingHoursEnd;
    }

    getMillisecondsUntilMidnight() {
        const now = new Date();
        const midnight = new Date();
        midnight.setHours(24, 0, 0, 0);
        return midnight - now;
    }

    // Get maturation status
    getMaturationStatus(sessionId) {
        const maturationData = this.activeMaturationSessions.get(sessionId);
        if (!maturationData) {
            return { running: false };
        }

        const session = this.db.getSession(sessionId);
        return {
            running: maturationData.running,
            messagesCount: maturationData.messagesCount,
            voiceCount: maturationData.voiceCount,
            imageCount: maturationData.imageCount,
            maturationLevel: session?.maturation_level || 0,
            config: maturationData.config
        };
    }
}

module.exports = MaturationEngine;
