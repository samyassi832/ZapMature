const { EventEmitter } = require('events');

class ConversationOrchestrator extends EventEmitter {
    constructor(whatsappManager, aiService, mediaGenerator, db) {
        super();
        this.whatsappManager = whatsappManager;
        this.aiService = aiService;
        this.mediaGenerator = mediaGenerator;
        this.db = db;

        this.activeConversations = new Map();
        this.conversationHistory = new Map();
    }

    // Start a conversation between two sessions
    async startConversation(sessionId1, sessionId2, config = {}) {
        const conversationId = `${sessionId1}_${sessionId2}`;

        if (this.activeConversations.has(conversationId)) {
            throw new Error('Conversation already active between these sessions');
        }

        const defaultConfig = {
            messagesPerConversation: 10,
            minDelay: 5000,        // 5 seconds
            maxDelay: 30000,       // 30 seconds
            includeVoice: true,
            includeImages: true,
            voiceProbability: 0.15,
            imageProbability: 0.1,
            ...config
        };

        const conversationData = {
            sessionId1,
            sessionId2,
            config: defaultConfig,
            messageCount: 0,
            running: true,
            currentSpeaker: sessionId1
        };

        this.activeConversations.set(conversationId, conversationData);
        this.conversationHistory.set(conversationId, []);

        console.log(`💬 Starting conversation between ${sessionId1} and ${sessionId2}`);

        // Start the conversation loop
        this.runConversationLoop(conversationId);

        return conversationId;
    }

    // Stop a conversation
    stopConversation(conversationId) {
        const conversation = this.activeConversations.get(conversationId);

        if (conversation) {
            conversation.running = false;
            this.activeConversations.delete(conversationId);
            console.log(`⏸️ Stopped conversation: ${conversationId}`);
            return true;
        }

        return false;
    }

    // Main conversation loop
    async runConversationLoop(conversationId) {
        const conversation = this.activeConversations.get(conversationId);

        if (!conversation || !conversation.running) {
            return;
        }

        const { sessionId1, sessionId2, config } = conversation;

        try {
            // Check if conversation should end
            if (conversation.messageCount >= config.messagesPerConversation) {
                console.log(`✅ Conversation completed: ${conversationId}`);
                this.stopConversation(conversationId);

                // Maybe start a new conversation later
                if (Math.random() < 0.3) {
                    setTimeout(() => {
                        this.startConversation(sessionId1, sessionId2, config);
                    }, 1800000); // 30 minutes later
                }

                return;
            }

            // Get conversation context
            const history = this.conversationHistory.get(conversationId) || [];
            const topic = conversation.topic || await this.aiService.generateConversationTopic();

            if (!conversation.topic) {
                conversation.topic = topic;
            }

            // Determine message type
            let messageType = 'text';
            const rand = Math.random();

            if (config.includeVoice && rand < config.voiceProbability) {
                messageType = 'voice';
            } else if (config.includeImages && rand < (config.voiceProbability + config.imageProbability)) {
                messageType = 'image';
            }

            // Get sender and receiver
            const fromSessionId = conversation.currentSpeaker;
            const toSessionId = fromSessionId === sessionId1 ? sessionId2 : sessionId1;

            // Get phone numbers
            const fromSession = this.db.getSession(fromSessionId);
            const toSession = this.db.getSession(toSessionId);

            if (!fromSession || !toSession || !fromSession.phone_number || !toSession.phone_number) {
                console.error(`❌ Sessions not properly connected for conversation ${conversationId}`);
                this.stopConversation(conversationId);
                return;
            }

            // Send the message
            await this.sendConversationMessage(
                fromSessionId,
                toSession.phone_number,
                messageType,
                topic,
                history
            );

            // Update conversation state
            conversation.messageCount++;
            conversation.currentSpeaker = toSessionId; // Switch speaker

            // Random delay before next message
            const delay = this.getRandomDelay(config.minDelay, config.maxDelay);

            setTimeout(() => {
                this.runConversationLoop(conversationId);
            }, delay);

        } catch (error) {
            console.error(`❌ Error in conversation loop ${conversationId}:`, error);

            // Retry after a delay
            setTimeout(() => {
                this.runConversationLoop(conversationId);
            }, 60000);
        }
    }

    // Send a message in the conversation
    async sendConversationMessage(fromSessionId, toPhoneNumber, messageType, topic, history) {
        // Simulate typing
        await this.simulateTyping(2000, 5000);

        switch (messageType) {
            case 'text':
                const message = await this.aiService.generateConversationMessage(
                    topic,
                    history.map(h => h.message)
                );

                await this.whatsappManager.sendTextMessage(fromSessionId, toPhoneNumber, message);

                // Add to history
                history.push({
                    from: fromSessionId,
                    message: message,
                    type: 'text',
                    timestamp: new Date()
                });

                console.log(`💬 ${fromSessionId} → ${toPhoneNumber}: ${message}`);
                break;

            case 'voice':
                const audioData = await this.mediaGenerator.generateAudio(topic);

                if (audioData && audioData.path) {
                    await this.whatsappManager.sendVoice(fromSessionId, toPhoneNumber, audioData.path);

                    history.push({
                        from: fromSessionId,
                        message: `[Audio: ${audioData.script}]`,
                        type: 'voice',
                        timestamp: new Date()
                    });

                    console.log(`🎤 ${fromSessionId} → ${toPhoneNumber}: [Audio]`);
                }
                break;

            case 'image':
                const imageData = await this.mediaGenerator.generateImage(topic);

                if (imageData && imageData.path) {
                    const caption = Math.random() < 0.5
                        ? await this.aiService.generateConversationMessage(topic, [])
                        : '';

                    await this.whatsappManager.sendImage(fromSessionId, toPhoneNumber, imageData.path, caption);

                    history.push({
                        from: fromSessionId,
                        message: `[Image: ${imageData.description}] ${caption}`,
                        type: 'image',
                        timestamp: new Date()
                    });

                    console.log(`🖼️ ${fromSessionId} → ${toPhoneNumber}: [Image] ${caption}`);
                }
                break;
        }

        // Keep history limited
        if (history.length > 20) {
            history.shift();
        }

        this.emit('message_sent', {
            from: fromSessionId,
            to: toPhoneNumber,
            type: messageType
        });
    }

    // Start conversations between all connected sessions
    async startGroupConversations(config = {}) {
        const sessions = this.db.getAllSessions();
        const connectedSessions = sessions.filter(s =>
            s.status === 'connected' && this.whatsappManager.isSessionActive(s.id)
        );

        if (connectedSessions.length < 2) {
            throw new Error('Need at least 2 connected sessions to start conversations');
        }

        console.log(`🎭 Starting conversations between ${connectedSessions.length} sessions`);

        const conversations = [];

        // Create conversations between random pairs
        for (let i = 0; i < connectedSessions.length; i++) {
            for (let j = i + 1; j < connectedSessions.length; j++) {
                // 50% chance to start conversation between any two sessions
                if (Math.random() < 0.5) {
                    const convId = await this.startConversation(
                        connectedSessions[i].id,
                        connectedSessions[j].id,
                        config
                    );
                    conversations.push(convId);
                }
            }
        }

        console.log(`✅ Started ${conversations.length} conversations`);
        return conversations;
    }

    // Get active conversations
    getActiveConversations() {
        const conversations = [];

        this.activeConversations.forEach((data, id) => {
            const session1 = this.db.getSession(data.sessionId1);
            const session2 = this.db.getSession(data.sessionId2);

            conversations.push({
                id,
                session1: session1?.name || data.sessionId1,
                session2: session2?.name || data.sessionId2,
                messageCount: data.messageCount,
                maxMessages: data.config.messagesPerConversation,
                topic: data.topic
            });
        });

        return conversations;
    }

    // Helper functions
    simulateTyping(min, max) {
        const delay = Math.floor(Math.random() * (max - min + 1)) + min;
        return new Promise(resolve => setTimeout(resolve, delay));
    }

    getRandomDelay(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    // Stop all conversations
    stopAllConversations() {
        const conversationIds = Array.from(this.activeConversations.keys());
        conversationIds.forEach(id => this.stopConversation(id));
        console.log(`⏸️ Stopped all ${conversationIds.length} conversations`);
    }

    // Get conversation statistics
    getConversationStats() {
        return {
            active: this.activeConversations.size,
            totalHistory: this.conversationHistory.size
        };
    }
}

module.exports = ConversationOrchestrator;
