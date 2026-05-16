// Initialize Socket.IO
const socket = io();

// Application State
const app = {
    sessions: [],
    currentSessionId: null,

    // Initialize the application
    async init() {
        console.log('🚀 Initializing ZapMature...');

        // Setup socket listeners
        this.setupSocketListeners();

        // Load sessions and conversations
        await this.loadSessions();
        await this.loadConversations();

        console.log('✅ ZapMature initialized');
    },

    // Setup Socket.IO listeners
    setupSocketListeners() {
        socket.on('connect', () => {
            console.log('🔌 Connected to server');
            this.showToast('Conectado ao servidor', 'success');
        });

        socket.on('disconnect', () => {
            console.log('🔌 Disconnected from server');
            this.showToast('Desconectado do servidor', 'warning');
        });

        socket.on('qr', (data) => {
            console.log('📱 QR Code received for session:', data.sessionId);
            this.displayQRCode(data.sessionId, data.qr);
        });

        socket.on('session_ready', (data) => {
            console.log('✅ Session ready:', data.sessionId);
            this.showToast(`Sessão "${data.name || data.phoneNumber}" conectada!`, 'success');
            this.closeQRModal();
            this.loadSessions();
        });

        socket.on('session_disconnected', (data) => {
            console.log('⚠️ Session disconnected:', data.sessionId);
            this.showToast('Sessão desconectada', 'warning');
            this.loadSessions();
        });

        socket.on('message_received', (data) => {
            console.log('📨 Message received:', data);
            this.loadSessions();
        });
    },

    // Load all sessions
    async loadSessions() {
        try {
            const response = await fetch('/api/sessions');
            const sessions = await response.json();

            this.sessions = sessions;
            this.renderSessions();
            this.updateStats();
        } catch (error) {
            console.error('Error loading sessions:', error);
            this.showToast('Erro ao carregar sessões', 'error');
        }
    },

    // Render sessions to the UI
    renderSessions() {
        const container = document.getElementById('sessions-container');
        const emptyState = document.getElementById('empty-state');

        if (this.sessions.length === 0) {
            container.innerHTML = '';
            emptyState.style.display = 'block';
            return;
        }

        emptyState.style.display = 'none';

        container.innerHTML = this.sessions.map(session => `
      <div class="glass-card animate-fade-in">
        <div class="flex justify-between items-center mb-md">
          <h3 style="font-weight: 600; font-size: 1.1rem;">${session.name}</h3>
          ${this.renderStatusBadge(session.status, session.maturationStatus?.running)}
        </div>
        
        <div class="mb-md">
          ${session.phone_number ? `
            <div class="text-secondary" style="font-size: 0.875rem;">
              📞 ${this.formatPhoneNumber(session.phone_number)}
            </div>
          ` : ''}
          
          ${session.maturationStatus?.running ? `
            <div class="text-secondary" style="font-size: 0.875rem; margin-top: 0.5rem;">
              🌱 Nível: ${session.maturation_level || 0} | Msgs: ${session.maturationStatus.messagesCount}/${session.maturationStatus.config.messagesPerDay}
            </div>
          ` : ''}
        </div>
        
        <div class="flex gap-sm" style="flex-wrap: wrap;">
          ${session.status === 'connected' ? `
            <button class="btn btn-secondary btn-small" onclick="app.openSessionDetails('${session.id}')">
              📊 Detalhes
            </button>
            
            ${!session.maturationStatus?.running ? `
              <button class="btn btn-primary btn-small" onclick="app.openMaturationConfig('${session.id}')">
                🚀 Maturar
              </button>
            ` : `
              <button class="btn btn-danger btn-small" onclick="app.stopMaturation('${session.id}')">
                ⏸️ Parar
              </button>
            `}
            
            <button class="btn btn-secondary btn-small" onclick="app.openAddContact('${session.id}')">
              ➕ Contato
            </button>
          ` : session.status === 'qr_ready' ? `
            <button class="btn btn-primary btn-small" onclick="app.showQRCode('${session.id}')">
              📱 Ver QR Code
            </button>
          ` : ''}
          
          <button class="btn btn-danger btn-small" onclick="app.deleteSession('${session.id}')">
            🗑️
          </button>
        </div>
      </div>
    `).join('');
    },

    // Render status badge
    renderStatusBadge(status, isMaturing) {
        if (isMaturing) {
            return '<span class="status-badge status-badge-maturing">🔄 Maturando</span>';
        }

        switch (status) {
            case 'connected':
                return '<span class="status-badge status-badge-connected">✅ Conectado</span>';
            case 'qr_ready':
                return '<span class="status-badge status-badge-qr">📱 QR Pronto</span>';
            default:
                return '<span class="status-badge status-badge-disconnected">⚪ Desconectado</span>';
        }
    },

    // Update statistics
    updateStats() {
        const totalSessions = this.sessions.length;
        const connectedSessions = this.sessions.filter(s => s.status === 'connected').length;
        const maturingSessions = this.sessions.filter(s => s.maturationStatus?.running).length;

        // Calculate total messages today
        const totalMessages = this.sessions.reduce((sum, session) => {
            return sum + (session.maturationStatus?.messagesCount || 0);
        }, 0);

        document.getElementById('stat-total-sessions').textContent = totalSessions;
        document.getElementById('stat-connected').textContent = connectedSessions;
        document.getElementById('stat-maturing').textContent = maturingSessions;
        document.getElementById('stat-messages').textContent = totalMessages;
    },

    // Format phone number
    formatPhoneNumber(number) {
        if (!number) return '';

        // Format Brazilian phone number: +55 (11) 99999-9999
        const cleaned = number.replace(/\D/g, '');

        if (cleaned.length === 13) {
            return `+${cleaned.slice(0, 2)} (${cleaned.slice(2, 4)}) ${cleaned.slice(4, 9)}-${cleaned.slice(9)}`;
        }

        return number;
    },

    // Refresh sessions
    async refreshSessions() {
        await this.loadSessions();
        this.showToast('Sessões atualizadas', 'success');
    },

    // =====================
    // New Session Modal
    // =====================

    openNewSessionModal() {
        document.getElementById('new-session-modal').style.display = 'flex';
        document.getElementById('session-name').focus();
    },

    closeNewSessionModal() {
        document.getElementById('new-session-modal').style.display = 'none';
        document.getElementById('new-session-form').reset();
    },

    async createSession(event) {
        event.preventDefault();

        const name = document.getElementById('session-name').value;

        try {
            const response = await fetch('/api/sessions', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name })
            });

            const result = await response.json();

            if (response.ok) {
                this.showToast('Sessão criada! Aguardando QR Code...', 'success');
                this.closeNewSessionModal();
                this.currentSessionId = result.sessionId;

                // Open QR modal
                setTimeout(() => this.openQRModal(result.sessionId), 1000);

                // Reload sessions
                await this.loadSessions();
            } else {
                this.showToast(result.error || 'Erro ao criar sessão', 'error');
            }
        } catch (error) {
            console.error('Error creating session:', error);
            this.showToast('Erro ao criar sessão', 'error');
        }
    },

    // =====================
    // QR Code Modal
    // =====================

    openQRModal(sessionId) {
        this.currentSessionId = sessionId;
        document.getElementById('qr-modal').style.display = 'flex';
        document.getElementById('qr-code-container').innerHTML = '<div class="loading-spinner"></div>';
    },

    closeQRModal() {
        document.getElementById('qr-modal').style.display = 'none';
        this.currentSessionId = null;
    },

    showQRCode(sessionId) {
        const session = this.sessions.find(s => s.id === sessionId);
        if (session && session.qr_code) {
            this.displayQRCode(sessionId, session.qr_code);
        } else {
            this.openQRModal(sessionId);
        }
    },

    displayQRCode(sessionId, qrDataUrl) {
        if (this.currentSessionId !== sessionId) {
            this.openQRModal(sessionId);
        }

        document.getElementById('qr-code-container').innerHTML = `
      <img src="${qrDataUrl}" alt="QR Code" style="max-width: 300px; border-radius: var(--radius-lg);">
    `;
    },

    // =====================
    // Session Details Modal
    // =====================

    async openSessionDetails(sessionId) {
        this.currentSessionId = sessionId;
        const session = this.sessions.find(s => s.id === sessionId);

        document.getElementById('details-session-name').textContent = session.name;
        document.getElementById('session-details-modal').style.display = 'flex';

        // Load contacts and activities
        try {
            const [contactsRes, messagesRes, activitiesRes] = await Promise.all([
                fetch(`/api/sessions/${sessionId}/contacts`),
                fetch(`/api/sessions/${sessionId}/messages`),
                fetch(`/api/sessions/${sessionId}/activities`)
            ]);

            const contacts = await contactsRes.json();
            const messages = await messagesRes.json();
            const activities = await activitiesRes.json();

            this.renderSessionDetails(contacts, messages, activities);
        } catch (error) {
            console.error('Error loading session details:', error);
            this.showToast('Erro ao carregar detalhes', 'error');
        }
    },

    closeSessionDetailsModal() {
        document.getElementById('session-details-modal').style.display = 'none';
        this.currentSessionId = null;
    },

    renderSessionDetails(contacts, messages, activities) {
        const content = document.getElementById('session-details-content');

        content.innerHTML = `
      <div class="mb-lg">
        <h4 style="margin-bottom: 0.5rem;">📋 Contatos (${contacts.length})</h4>
        <div style="max-height: 200px; overflow-y: auto; background: var(--bg-tertiary); padding: 1rem; border-radius: var(--radius-md);">
          ${contacts.length > 0 ? contacts.map(c => `
            <div style="padding: 0.5rem 0; border-bottom: 1px solid var(--border-color);">
              <strong>${c.name}</strong> - ${this.formatPhoneNumber(c.phone_number)}
            </div>
          `).join('') : '<p class="text-secondary">Nenhum contato adicionado</p>'}
        </div>
      </div>
      
      <div class="mb-lg">
        <h4 style="margin-bottom: 0.5rem;">💬 Mensagens Recentes (${messages.length})</h4>
        <div style="max-height: 200px; overflow-y: auto; background: var(--bg-tertiary); padding: 1rem; border-radius: var(--radius-md);">
          ${messages.length > 0 ? messages.slice(0, 10).map(m => `
            <div style="padding: 0.5rem 0; border-bottom: 1px solid var(--border-color); font-size: 0.875rem;">
              <div class="text-secondary">${new Date(m.sent_at).toLocaleString('pt-BR')}</div>
              <div><strong>${m.message_type}</strong>: ${m.content || '[Mídia]'}</div>
            </div>
          `).join('') : '<p class="text-secondary">Nenhuma mensagem ainda</p>'}
        </div>
      </div>
      
      <div>
        <h4 style="margin-bottom: 0.5rem;">📊 Atividades Recentes</h4>
        <div style="max-height: 200px; overflow-y: auto; background: var(--bg-tertiary); padding: 1rem; border-radius: var(--radius-md);">
          ${activities.length > 0 ? activities.slice(0, 10).map(a => `
            <div style="padding: 0.5rem 0; border-bottom: 1px solid var(--border-color); font-size: 0.875rem;">
              <div class="text-secondary">${new Date(a.executed_at).toLocaleString('pt-BR')}</div>
              <div>${a.activity_type}</div>
            </div>
          `).join('') : '<p class="text-secondary">Nenhuma atividade registrada</p>'}
        </div>
      </div>
    `;
    },

    // =====================
    // Maturation Config Modal
    // =====================

    openMaturationConfig(sessionId) {
        this.currentSessionId = sessionId;
        document.getElementById('maturation-config-modal').style.display = 'flex';
    },

    closeMaturationConfigModal() {
        document.getElementById('maturation-config-modal').style.display = 'none';
        this.currentSessionId = null;
        document.getElementById('maturation-config-form').reset();
    },

    async startMaturation(event) {
        event.preventDefault();

        const config = {
            messagesPerDay: parseInt(document.getElementById('messages-per-day').value),
            voiceMessagesPerDay: parseInt(document.getElementById('voice-per-day').value),
            imageMessagesPerDay: parseInt(document.getElementById('images-per-day').value),
            workingHoursStart: parseInt(document.getElementById('work-hours-start').value),
            workingHoursEnd: parseInt(document.getElementById('work-hours-end').value),
            workingHoursOnly: true
        };

        try {
            const response = await fetch(`/api/sessions/${this.currentSessionId}/maturation/start`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(config)
            });

            const result = await response.json();

            if (response.ok) {
                this.showToast('Maturação iniciada com sucesso!', 'success');
                this.closeMaturationConfigModal();
                await this.loadSessions();
            } else {
                this.showToast(result.error || 'Erro ao iniciar maturação', 'error');
            }
        } catch (error) {
            console.error('Error starting maturation:', error);
            this.showToast('Erro ao iniciar maturação', 'error');
        }
    },

    async stopMaturation(sessionId) {
        if (!confirm('Deseja realmente parar a maturação?')) {
            return;
        }

        try {
            const response = await fetch(`/api/sessions/${sessionId}/maturation/stop`, {
                method: 'POST'
            });

            const result = await response.json();

            if (response.ok) {
                this.showToast('Maturação parada', 'info');
                await this.loadSessions();
            } else {
                this.showToast(result.error || 'Erro ao parar maturação', 'error');
            }
        } catch (error) {
            console.error('Error stopping maturation:', error);
            this.showToast('Erro ao parar maturação', 'error');
        }
    },

    // =====================
    // Add Contact Modal
    // =====================

    openAddContact(sessionId) {
        this.currentSessionId = sessionId;
        document.getElementById('add-contact-modal').style.display = 'flex';
        document.getElementById('contact-number').focus();
    },

    closeAddContactModal() {
        document.getElementById('add-contact-modal').style.display = 'none';
        this.currentSessionId = null;
        document.getElementById('add-contact-form').reset();
    },

    async addContact(event) {
        event.preventDefault();

        const number = document.getElementById('contact-number').value;
        const name = document.getElementById('contact-name').value;

        try {
            const response = await fetch(`/api/sessions/${this.currentSessionId}/contacts`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ number, name })
            });

            const result = await response.json();

            if (response.ok) {
                this.showToast('Contato adicionado com sucesso!', 'success');
                this.closeAddContactModal();
            } else {
                this.showToast(result.error || 'Erro ao adicionar contato', 'error');
            }
        } catch (error) {
            console.error('Error adding contact:', error);
            this.showToast('Erro ao adicionar contato', 'error');
        }
    },

    // =====================
    // Session Management
    // =====================

    async deleteSession(sessionId) {
        const session = this.sessions.find(s => s.id === sessionId);

        if (!confirm(`Deseja realmente excluir a sessão "${session.name}"?`)) {
            return;
        }

        try {
            const response = await fetch(`/api/sessions/${sessionId}`, {
                method: 'DELETE'
            });

            const result = await response.json();

            if (response.ok) {
                this.showToast('Sessão excluída com sucesso', 'success');
                await this.loadSessions();
            } else {
                this.showToast(result.error || 'Erro ao excluir sessão', 'error');
            }
        } catch (error) {
            console.error('Error deleting session:', error);
            this.showToast('Erro ao excluir sessão', 'error');
        }
    },

    // =====================
    // Conversations Management
    // =====================

    conversations: [],

    async loadConversations() {
        try {
            const response = await fetch('/api/conversations');
            const conversations = await response.json();

            this.conversations = conversations;
            this.renderConversations();
        } catch (error) {
            console.error('Error loading conversations:', error);
        }
    },

    renderConversations() {
        const container = document.getElementById('conversations-container');
        const emptyState = document.getElementById('conversations-empty-state');

        if (this.conversations.length === 0) {
            container.innerHTML = '';
            emptyState.style.display = 'block';
            return;
        }

        emptyState.style.display = 'none';

        container.innerHTML = this.conversations.map(conv => `
            <div class="glass-card animate-fade-in">
                <div class="flex justify-between items-center mb-md">
                    <h4 style="font-weight: 600; font-size: 1rem;">💬 Conversa Ativa</h4>
                    <button class="btn btn-danger btn-small" onclick="app.stopConversation('${conv.id}')">
                        ⏸️ Parar
                    </button>
                </div>
                
                <div class="text-secondary" style="font-size: 0.875rem; margin-bottom: 0.5rem;">
                    <strong>${conv.session1}</strong> ⇄ <strong>${conv.session2}</strong>
                </div>
                
                <div class="text-tertiary" style="font-size: 0.875rem;">
                    📊 Progresso: ${conv.messageCount}/${conv.maxMessages} mensagens
                </div>
                
                ${conv.topic ? `
                    <div class="text-tertiary" style="font-size: 0.875rem; margin-top: 0.25rem;">
                        💭 Assunto: ${conv.topic}
                    </div>
                ` : ''}
            </div>
        `).join('');
    },

    async startAllConversations() {
        const connectedSessions = this.sessions.filter(s => s.status === 'connected');

        if (connectedSessions.length < 2) {
            this.showToast('Conecte pelo menos 2 números para iniciar conversas', 'warning');
            return;
        }

        if (!confirm(`Deseja iniciar conversas entre os ${connectedSessions.length} números conectados?`)) {
            return;
        }

        try {
            const response = await fetch('/api/conversations/start-all', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    messagesPerConversation: 10,
                    minDelay: 5000,
                    maxDelay: 30000,
                    includeVoice: true,
                    includeImages: true
                })
            });

            const result = await response.json();

            if (response.ok) {
                this.showToast(`${result.count} conversas iniciadas! 🎭`, 'success');
                setTimeout(() => this.loadConversations(), 1000);
            } else {
                this.showToast(result.error || 'Erro ao iniciar conversas', 'error');
            }
        } catch (error) {
            console.error('Error starting conversations:', error);
            this.showToast('Erro ao iniciar conversas', 'error');
        }
    },

    async stopConversation(conversationId) {
        try {
            const response = await fetch(`/api/conversations/${conversationId}/stop`, {
                method: 'POST'
            });

            const result = await response.json();

            if (response.ok) {
                this.showToast('Conversa parada', 'info');
                await this.loadConversations();
            } else {
                this.showToast(result.error || 'Erro ao parar conversa', 'error');
            }
        } catch (error) {
            console.error('Error stopping conversation:', error);
            this.showToast('Erro ao parar conversa', 'error');
        }
    },

    async stopAllConversations() {
        if (!confirm('Deseja realmente parar todas as conversas?')) {
            return;
        }

        try {
            const response = await fetch('/api/conversations/stop-all', {
                method: 'POST'
            });

            const result = await response.json();

            if (response.ok) {
                this.showToast('Todas as conversas foram paradas', 'info');
                await this.loadConversations();
            } else {
                this.showToast(result.error || 'Erro ao parar conversas', 'error');
            }
        } catch (error) {
            console.error('Error stopping all conversations:', error);
            this.showToast('Erro ao parar conversas', 'error');
        }
    },

    // =====================
    // Toast Notifications
    // =====================

    showToast(message, type = 'info') {
        const container = document.getElementById('toast-container');
        const toast = document.createElement('div');

        const icons = {
            success: '✅',
            error: '❌',
            warning: '⚠️',
            info: 'ℹ️'
        };

        toast.className = `toast toast-${type}`;
        toast.innerHTML = `
      <span style="font-size: 1.25rem;">${icons[type]}</span>
      <span>${message}</span>
    `;

        container.appendChild(toast);

        setTimeout(() => {
            toast.style.animation = 'fadeOut 0.3s ease-out';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }
};

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    app.init();
});

// Auto-refresh sessions and conversations every 30 seconds
setInterval(() => {
    app.loadSessions();
    app.loadConversations();
}, 30000);
