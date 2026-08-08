class MemoryManager {
  constructor() {
    this.maxTokens = 4000;
    this.currentUserId = 'default';
    this.activeSessionId = null;
    this.sessions = new Map();
    this.loadFromStorage();
  }

  setUser(userId) {
    if (this.currentUserId === userId) return;
    this.currentUserId = userId || 'default';
    this.sessions.clear();
    this.activeSessionId = null;
    this.loadFromStorage();
  }

  getStorageKey() {
    return `hr_ai_chat_sessions_${this.currentUserId}`;
  }

  // ─── Storage ────────────────────────────────────────────────────────────────

  loadFromStorage() {
    try {
      const stored = localStorage.getItem(this.getStorageKey());
      if (stored) {
        const parsed = JSON.parse(stored);
        Object.keys(parsed).forEach(key => {
          this.sessions.set(key, parsed[key]);
        });
      }
    } catch (e) {
      console.warn("Could not load sessions from localStorage", e);
    }

    // Ensure at least one session exists
    if (this.sessions.size === 0) {
      const defaultId = this._generateId();
      this.sessions.set(defaultId, {
        id: defaultId,
        title: "New Conversation",
        summary: "",
        messages: [],
        createdAt: Date.now(),
        updatedAt: Date.now()
      });
    }

    // Set activeSessionId to the most recently updated session
    if (!this.activeSessionId || !this.sessions.has(this.activeSessionId)) {
      const sorted = [...this.sessions.values()].sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
      this.activeSessionId = sorted[0].id;
    }
  }

  saveToStorage() {
    try {
      const obj = {};
      this.sessions.forEach((val, key) => {
        obj[key] = val;
      });
      localStorage.setItem(this.getStorageKey(), JSON.stringify(obj));
    } catch (e) {
      console.warn("Failed to persist sessions to localStorage", e);
    }
  }

  // ─── Session Management ──────────────────────────────────────────────────────

  _generateId() {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
  }

  _generateTitle(messages) {
    const firstUserMsg = messages.find(m => m.role === 'user');
    if (firstUserMsg) {
      return firstUserMsg.content.slice(0, 40) + (firstUserMsg.content.length > 40 ? '…' : '');
    }
    return "New Conversation";
  }

  getAllSessions() {
    return [...this.sessions.values()]
      .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))
      .map(s => ({
        id: s.id,
        title: s.title,
        preview: s.messages.length > 0
          ? s.messages[s.messages.length - 1].content.slice(0, 60) + '…'
          : "No messages yet",
        messageCount: s.messages.length,
        updatedAt: s.updatedAt || s.createdAt || Date.now()
      }));
  }

  createSession() {
    const id = this._generateId();
    const session = {
      id,
      title: "New Conversation",
      summary: "",
      messages: [],
      createdAt: Date.now(),
      updatedAt: Date.now()
    };
    this.sessions.set(id, session);
    this.activeSessionId = id;
    this.saveToStorage();
    return session;
  }

  switchSession(sessionId) {
    if (this.sessions.has(sessionId)) {
      this.activeSessionId = sessionId;
      return this.sessions.get(sessionId);
    }
    return null;
  }

  deleteSession(sessionId) {
    if (this.sessions.size <= 1) {
      // Don't delete the last session; just clear it instead
      this.clearHistory();
      return this.activeSessionId;
    }

    this.sessions.delete(sessionId);

    // If we deleted the active session, switch to the most recent remaining one
    if (this.activeSessionId === sessionId) {
      const remaining = [...this.sessions.values()].sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
      this.activeSessionId = remaining[0].id;
    }

    this.saveToStorage();
    return this.activeSessionId;
  }

  getActiveSession() {
    return this.sessions.get(this.activeSessionId);
  }

  // ─── Message Management ──────────────────────────────────────────────────────

  addMessage(message) {
    const session = this.getActiveSession();
    const formatted = {
      id: message.id || `msg_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      role: message.role,
      content: message.content,
      timestamp: message.timestamp || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      sources: message.sources || [],
      toolCalls: message.toolCalls || [],
      toolResults: message.toolResults || [],
      metrics: message.metrics || null,
      safetyFlags: message.safetyFlags || null,
      tokensEstimate: Math.ceil((message.content || "").length / 4)
    };

    session.messages.push(formatted);
    session.updatedAt = Date.now();

    // Auto-title the session from the first user message
    if (session.title === "New Conversation" && message.role === 'user') {
      session.title = this._generateTitle(session.messages);
    }

    this.manageContextBudget(session);
    this.saveToStorage();
    return formatted;
  }

  manageContextBudget(session) {
    let totalTokens = session.messages.reduce((sum, m) => sum + m.tokensEstimate, 0);
    if (totalTokens > this.maxTokens && session.messages.length > 6) {
      const overflowCount = session.messages.length - 6;
      const oldestTurn = session.messages.slice(0, overflowCount);
      const topics = oldestTurn
        .filter(m => m.role === 'user')
        .map(m => m.content.slice(0, 30))
        .join("; ");
      session.summary = `Previous dialogue covered: ${topics}.`;
      session.messages = session.messages.slice(overflowCount);
    }
  }

  clearHistory() {
    const session = this.getActiveSession();
    session.messages = [];
    session.summary = "";
    session.title = "New Conversation";
    session.updatedAt = Date.now();
    this.saveToStorage();
  }

  getFormattedHistory() {
    const session = this.getActiveSession();
    return session.messages.map(m => ({
      role: m.role,
      content: m.content
    }));
  }

  // ─── Leave Management ────────────────────────────────────────────────────────

  _leaveKey(employeeId) {
    return `hr_leave_requests_${employeeId}`;
  }

  getLeaveRequests(employeeId) {
    try {
      const stored = localStorage.getItem(this._leaveKey(employeeId));
      return stored ? JSON.parse(stored) : [];
    } catch (e) {
      return [];
    }
  }

  addLeaveRequest(employeeId, request) {
    const requests = this.getLeaveRequests(employeeId);
    const newRequest = {
      id: `leave_${Date.now()}`,
      ...request,
      status: "Pending",
      submittedAt: new Date().toLocaleDateString()
    };
    requests.unshift(newRequest);
    try {
      localStorage.setItem(this._leaveKey(employeeId), JSON.stringify(requests));
    } catch (e) {
      console.warn("Failed to save leave request", e);
    }
    return newRequest;
  }
}

export const memoryManager = new MemoryManager();
