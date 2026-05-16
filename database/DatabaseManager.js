const Database = require('better-sqlite3');
const path = require('path');

class DatabaseManager {
  constructor() {
    this.db = new Database(path.join(__dirname, '..', 'zapmature.db'));
    this.init();
  }

  init() {
    // Tabela de sessões
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS sessions (
        id TEXT PRIMARY KEY,
        phone_number TEXT,
        name TEXT,
        status TEXT DEFAULT 'disconnected',
        qr_code TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        last_activity DATETIME,
        maturation_level INTEGER DEFAULT 0
      )
    `);

    // Tabela de contatos
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS contacts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        session_id TEXT,
        phone_number TEXT,
        name TEXT,
        is_group BOOLEAN DEFAULT 0,
        added_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (session_id) REFERENCES sessions(id)
      )
    `);

    // Tabela de mensagens
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        session_id TEXT,
        from_number TEXT,
        to_number TEXT,
        message_type TEXT,
        content TEXT,
        media_path TEXT,
        sent_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        status TEXT DEFAULT 'pending',
        FOREIGN KEY (session_id) REFERENCES sessions(id)
      )
    `);

    // Tabela de cenários de conversa
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS conversation_scenarios (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT,
        description TEXT,
        message_templates TEXT,
        is_active BOOLEAN DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Tabela de atividades de maturação
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS maturation_activities (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        session_id TEXT,
        activity_type TEXT,
        details TEXT,
        executed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (session_id) REFERENCES sessions(id)
      )
    `);

    console.log('✅ Database initialized successfully');
  }

  // Sessions
  createSession(id, name) {
    const stmt = this.db.prepare('INSERT INTO sessions (id, name) VALUES (?, ?)');
    return stmt.run(id, name);
  }

  getSession(id) {
    const stmt = this.db.prepare('SELECT * FROM sessions WHERE id = ?');
    return stmt.get(id);
  }

  getAllSessions() {
    const stmt = this.db.prepare('SELECT * FROM sessions ORDER BY created_at DESC');
    return stmt.all();
  }

  updateSessionStatus(id, status, phoneNumber = null) {
    let stmt;
    if (phoneNumber) {
      stmt = this.db.prepare('UPDATE sessions SET status = ?, phone_number = ?, last_activity = CURRENT_TIMESTAMP WHERE id = ?');
      return stmt.run(status, phoneNumber, id);
    } else {
      stmt = this.db.prepare('UPDATE sessions SET status = ?, last_activity = CURRENT_TIMESTAMP WHERE id = ?');
      return stmt.run(status, id);
    }
  }

  updateSessionQR(id, qrCode) {
    const stmt = this.db.prepare('UPDATE sessions SET qr_code = ? WHERE id = ?');
    return stmt.run(qrCode, id);
  }

  deleteSession(id) {
    const stmt = this.db.prepare('DELETE FROM sessions WHERE id = ?');
    return stmt.run(id);
  }

  // Contacts
  addContact(sessionId, phoneNumber, name, isGroup = false) {
    const stmt = this.db.prepare('INSERT INTO contacts (session_id, phone_number, name, is_group) VALUES (?, ?, ?, ?)');
    return stmt.run(sessionId, phoneNumber, name, isGroup ? 1 : 0);
  }

  getContacts(sessionId) {
    const stmt = this.db.prepare('SELECT * FROM contacts WHERE session_id = ? ORDER BY added_at DESC');
    return stmt.all(sessionId);
  }

  // Messages
  logMessage(sessionId, from, to, messageType, content, mediaPath = null) {
    const stmt = this.db.prepare('INSERT INTO messages (session_id, from_number, to_number, message_type, content, media_path, status) VALUES (?, ?, ?, ?, ?, ?, ?)');
    return stmt.run(sessionId, from, to, messageType, content, mediaPath, 'sent');
  }

  getMessages(sessionId, limit = 100) {
    const stmt = this.db.prepare('SELECT * FROM messages WHERE session_id = ? ORDER BY sent_at DESC LIMIT ?');
    return stmt.all(sessionId, limit);
  }

  // Conversation Scenarios
  createScenario(name, description, templates) {
    const stmt = this.db.prepare('INSERT INTO conversation_scenarios (name, description, message_templates) VALUES (?, ?, ?)');
    return stmt.run(name, description, JSON.stringify(templates));
  }

  getActiveScenarios() {
    const stmt = this.db.prepare('SELECT * FROM conversation_scenarios WHERE is_active = 1');
    const scenarios = stmt.all();
    return scenarios.map(s => ({
      ...s,
      message_templates: JSON.parse(s.message_templates)
    }));
  }

  // Maturation Activities
  logActivity(sessionId, activityType, details) {
    const stmt = this.db.prepare('INSERT INTO maturation_activities (session_id, activity_type, details) VALUES (?, ?, ?)');
    return stmt.run(sessionId, activityType, JSON.stringify(details));
  }

  getActivities(sessionId, limit = 50) {
    const stmt = this.db.prepare('SELECT * FROM maturation_activities WHERE session_id = ? ORDER BY executed_at DESC LIMIT ?');
    const activities = stmt.all(sessionId, limit);
    return activities.map(a => ({
      ...a,
      details: JSON.parse(a.details)
    }));
  }

  updateMaturationLevel(sessionId, level) {
    const stmt = this.db.prepare('UPDATE sessions SET maturation_level = ? WHERE id = ?');
    return stmt.run(level, sessionId);
  }

  close() {
    this.db.close();
  }
}

module.exports = DatabaseManager;
