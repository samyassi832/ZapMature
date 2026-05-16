require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const DatabaseManager = require('./database/DatabaseManager');
const WhatsAppManager = require('./services/WhatsAppManager');
const MaturationEngine = require('./services/MaturationEngine');
const AIService = require('./services/AIService');
const MediaGenerator = require('./services/MediaGenerator');
const ConversationOrchestrator = require('./services/ConversationOrchestrator');

// Initialize Express
const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Initialize services
const db = new DatabaseManager();
const whatsappManager = new WhatsAppManager(db, io);
const aiService = new AIService(process.env.GEMINI_API_KEY);
const mediaGenerator = new MediaGenerator(aiService);
const maturationEngine = new MaturationEngine(whatsappManager, db);
const conversationOrchestrator = new ConversationOrchestrator(whatsappManager, aiService, mediaGenerator, db);

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// =====================
// API Routes
// =====================

// Get all sessions
app.get('/api/sessions', (req, res) => {
    try {
        const sessions = db.getAllSessions();
        const sessionsWithStatus = sessions.map(session => ({
            ...session,
            isActive: whatsappManager.isSessionActive(session.id),
            maturationStatus: maturationEngine.getMaturationStatus(session.id)
        }));
        res.json(sessionsWithStatus);
    } catch (error) {
        console.error('Error getting sessions:', error);
        res.status(500).json({ error: error.message });
    }
});

// Create new session
app.post('/api/sessions', async (req, res) => {
    try {
        const { name } = req.body;
        if (!name) {
            return res.status(400).json({ error: 'Session name is required' });
        }

        const sessionId = uuidv4();
        await whatsappManager.createSession(sessionId, name);

        res.json({
            success: true,
            sessionId,
            message: 'Session created. Waiting for QR code...'
        });
    } catch (error) {
        console.error('Error creating session:', error);
        res.status(500).json({ error: error.message });
    }
});

// Get session details
app.get('/api/sessions/:id', (req, res) => {
    try {
        const session = db.getSession(req.params.id);
        if (!session) {
            return res.status(404).json({ error: 'Session not found' });
        }

        const isActive = whatsappManager.isSessionActive(req.params.id);
        const maturationStatus = maturationEngine.getMaturationStatus(req.params.id);

        res.json({
            ...session,
            isActive,
            maturationStatus
        });
    } catch (error) {
        console.error('Error getting session:', error);
        res.status(500).json({ error: error.message });
    }
});

// Delete session
app.delete('/api/sessions/:id', async (req, res) => {
    try {
        // Stop maturation first
        maturationEngine.stopMaturation(req.params.id);

        // Destroy WhatsApp session
        await whatsappManager.destroySession(req.params.id);

        res.json({ success: true, message: 'Session deleted successfully' });
    } catch (error) {
        console.error('Error deleting session:', error);
        res.status(500).json({ error: error.message });
    }
});

// Get session contacts
app.get('/api/sessions/:id/contacts', async (req, res) => {
    try {
        const contacts = db.getContacts(req.params.id);
        res.json(contacts);
    } catch (error) {
        console.error('Error getting contacts:', error);
        res.status(500).json({ error: error.message });
    }
});

// Add contact to session
app.post('/api/sessions/:id/contacts', async (req, res) => {
    try {
        const { number, name } = req.body;
        if (!number || !name) {
            return res.status(400).json({ error: 'Number and name are required' });
        }

        await whatsappManager.saveContact(req.params.id, number, name);
        res.json({ success: true, message: 'Contact added successfully' });
    } catch (error) {
        console.error('Error adding contact:', error);
        res.status(500).json({ error: error.message });
    }
});

// Get session messages
app.get('/api/sessions/:id/messages', (req, res) => {
    try {
        const messages = db.getMessages(req.params.id, 100);
        res.json(messages);
    } catch (error) {
        console.error('Error getting messages:', error);
        res.status(500).json({ error: error.message });
    }
});

// Send message
app.post('/api/sessions/:id/messages', async (req, res) => {
    try {
        const { to, message, type = 'text' } = req.body;

        if (!to || (!message && type === 'text')) {
            return res.status(400).json({ error: 'Invalid message data' });
        }

        switch (type) {
            case 'text':
                await whatsappManager.sendTextMessage(req.params.id, to, message);
                break;
            case 'image':
                // Handle image upload
                return res.status(400).json({ error: 'Image upload not implemented yet' });
            case 'voice':
                // Handle voice upload
                return res.status(400).json({ error: 'Voice upload not implemented yet' });
            default:
                return res.status(400).json({ error: 'Invalid message type' });
        }

        res.json({ success: true, message: 'Message sent successfully' });
    } catch (error) {
        console.error('Error sending message:', error);
        res.status(500).json({ error: error.message });
    }
});

// Get session activities
app.get('/api/sessions/:id/activities', (req, res) => {
    try {
        const activities = db.getActivities(req.params.id, 50);
        res.json(activities);
    } catch (error) {
        console.error('Error getting activities:', error);
        res.status(500).json({ error: error.message });
    }
});

// Start maturation
app.post('/api/sessions/:id/maturation/start', async (req, res) => {
    try {
        const config = req.body;
        maturationEngine.startMaturation(req.params.id, config);
        res.json({ success: true, message: 'Maturation started' });
    } catch (error) {
        console.error('Error starting maturation:', error);
        res.status(500).json({ error: error.message });
    }
});

// Stop maturation
app.post('/api/sessions/:id/maturation/stop', async (req, res) => {
    try {
        maturationEngine.stopMaturation(req.params.id);
        res.json({ success: true, message: 'Maturation stopped' });
    } catch (error) {
        console.error('Error stopping maturation:', error);
        res.status(500).json({ error: error.message });
    }
});

// Get maturation status
app.get('/api/sessions/:id/maturation/status', (req, res) => {
    try {
        const status = maturationEngine.getMaturationStatus(req.params.id);
        res.json(status);
    } catch (error) {
        console.error('Error getting maturation status:', error);
        res.status(500).json({ error: error.message });
    }
});

// =====================
// Conversation Routes
// =====================

// Start conversation between two sessions
app.post('/api/conversations/start', async (req, res) => {
    try {
        const { sessionId1, sessionId2, config } = req.body;

        if (!sessionId1 || !sessionId2) {
            return res.status(400).json({ error: 'Both session IDs are required' });
        }

        const conversationId = await conversationOrchestrator.startConversation(sessionId1, sessionId2, config);
        res.json({ success: true, conversationId, message: 'Conversation started' });
    } catch (error) {
        console.error('Error starting conversation:', error);
        res.status(500).json({ error: error.message });
    }
});

// Start group conversations (all sessions talk to each other)
app.post('/api/conversations/start-all', async (req, res) => {
    try {
        const config = req.body;
        const conversations = await conversationOrchestrator.startGroupConversations(config);
        res.json({
            success: true,
            count: conversations.length,
            conversations,
            message: `Started ${conversations.length} conversations`
        });
    } catch (error) {
        console.error('Error starting group conversations:', error);
        res.status(500).json({ error: error.message });
    }
});

// Get active conversations
app.get('/api/conversations', (req, res) => {
    try {
        const conversations = conversationOrchestrator.getActiveConversations();
        res.json(conversations);
    } catch (error) {
        console.error('Error getting conversations:', error);
        res.status(500).json({ error: error.message });
    }
});

// Stop a specific conversation
app.post('/api/conversations/:id/stop', (req, res) => {
    try {
        const success = conversationOrchestrator.stopConversation(req.params.id);
        if (success) {
            res.json({ success: true, message: 'Conversation stopped' });
        } else {
            res.status(404).json({ error: 'Conversation not found' });
        }
    } catch (error) {
        console.error('Error stopping conversation:', error);
        res.status(500).json({ error: error.message });
    }
});

// Stop all conversations
app.post('/api/conversations/stop-all', (req, res) => {
    try {
        conversationOrchestrator.stopAllConversations();
        res.json({ success: true, message: 'All conversations stopped' });
    } catch (error) {
        console.error('Error stopping all conversations:', error);
        res.status(500).json({ error: error.message });
    }
});

// Get conversation stats
app.get('/api/conversations/stats', (req, res) => {
    try {
        const stats = conversationOrchestrator.getConversationStats();
        res.json(stats);
    } catch (error) {
        console.error('Error getting conversation stats:', error);
        res.status(500).json({ error: error.message });
    }
});

// =====================
// Media Generation Routes
// =====================

// Generate test image
app.post('/api/media/generate-image', async (req, res) => {
    try {
        const { context } = req.body;
        const imageData = await mediaGenerator.generateImage(context || 'casual scene');
        res.json({ success: true, ...imageData });
    } catch (error) {
        console.error('Error generating image:', error);
        res.status(500).json({ error: error.message });
    }
});

// Generate test audio
app.post('/api/media/generate-audio', async (req, res) => {
    try {
        const { context } = req.body;
        const audioData = await mediaGenerator.generateAudio(context || 'greeting');
        res.json({ success: true, ...audioData });
    } catch (error) {
        console.error('Error generating audio:', error);
        res.status(500).json({ error: error.message });
    }
});

// Get media stats
app.get('/api/media/stats', (req, res) => {
    try {
        const stats = mediaGenerator.getMediaStats();
        res.json(stats);
    } catch (error) {
        console.error('Error getting media stats:', error);
        res.status(500).json({ error: error.message });
    }
});

// Clean old media
app.post('/api/media/clean', (req, res) => {
    try {
        mediaGenerator.cleanOldMedia();
        res.json({ success: true, message: 'Old media cleaned' });
    } catch (error) {
        console.error('Error cleaning media:', error);
        res.status(500).json({ error: error.message });
    }
});


// =====================
// Socket.IO Events
// =====================

io.on('connection', (socket) => {
    console.log('🔌 Client connected');

    socket.on('disconnect', () => {
        console.log('🔌 Client disconnected');
    });

    socket.on('request_session_update', (sessionId) => {
        const session = db.getSession(sessionId);
        if (session) {
            socket.emit('session_update', {
                ...session,
                isActive: whatsappManager.isSessionActive(sessionId)
            });
        }
    });
});

// =====================
// Static Routes
// =====================

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// =====================
// Start Server
// =====================

const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
    console.log('');
    console.log('╔══════════════════════════════════════════╗');
    console.log('║                                          ║');
    console.log('║        🌱 ZapMature v1.0.0 🌱           ║');
    console.log('║   Sistema de Maturação de Chips         ║');
    console.log('║                                          ║');
    console.log('╚══════════════════════════════════════════╝');
    console.log('');
    console.log(`✅ Server running on http://localhost:${PORT}`);
    console.log(`📱 WebSocket server ready`);
    console.log(`💾 Database connected`);
    console.log('');
});

// Graceful shutdown
process.on('SIGINT', async () => {
    console.log('\n⏹️ Shutting down gracefully...');

    // Stop all conversations
    conversationOrchestrator.stopAllConversations();

    // Stop all maturation processes
    const sessions = db.getAllSessions();
    for (const session of sessions) {
        maturationEngine.stopMaturation(session.id);
    }

    // Clean old media files
    mediaGenerator.cleanOldMedia();

    db.close();
    process.exit(0);
});
