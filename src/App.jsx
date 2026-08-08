import React, { useState, useEffect, useCallback } from 'react';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { ChatWindow } from './components/ChatWindow';
import { DocumentViewer } from './components/DocumentViewer';
import { ToolHub } from './components/ToolHub';
import { MetricsDashboard } from './components/MetricsDashboard';
import { GuardrailsView } from './components/GuardrailsView';
import { ApiKeyModal } from './components/ApiKeyModal';
import { AuthScreen } from './components/AuthScreen';
import { ProfileView } from './components/ProfileView';

import { memoryManager } from './services/memoryManager';
import { llmService } from './services/llmService';
import { ragEngine } from './services/ragEngine';
import { authService } from './services/authService';

export default function App() {
  const [currentUser, setCurrentUser] = useState(() => authService.getCurrentUser());
  const [activeTab, setActiveTab] = useState('chat');
  const [activeEmployee, setActiveEmployee] = useState(() => authService.getCurrentUser() || authService.getUsers()[0]);
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedChunkFromChat, setSelectedChunkFromChat] = useState(null);
  const [isApiKeyModalOpen, setIsApiKeyModalOpen] = useState(false);
  const [isApiKeySet, setIsApiKeySet] = useState(Boolean(llmService.getApiKey()));

  // Session list state for sidebar
  const [sessions, setSessions] = useState([]);
  const [activeSessionId, setActiveSessionId] = useState(null);

  // Sync sidebar session list from memoryManager
  const refreshSessions = useCallback(() => {
    setSessions(memoryManager.getAllSessions());
    setActiveSessionId(memoryManager.activeSessionId);
  }, []);

  // Initialize RAG Engine and load chat memory per active employee
  useEffect(() => {
    ragEngine.initialize();
    if (activeEmployee?.id) {
      memoryManager.setUser(activeEmployee.id);
      const session = memoryManager.getActiveSession();
      setMessages(session ? session.messages || [] : []);
      refreshSessions();
    }
  }, [activeEmployee, refreshSessions]);

  const handleLoginSuccess = (user) => {
    setCurrentUser(user);
    setActiveEmployee(user);
  };

  const handleLogout = () => {
    authService.logout();
    setCurrentUser(null);
  };

  // ─── Conversation Handlers ───────────────────────────────────────────────────

  const handleNewConversation = useCallback(() => {
    memoryManager.createSession();
    setMessages([]);
    refreshSessions();
  }, [refreshSessions]);

  const handleSwitchConversation = useCallback((sessionId) => {
    const session = memoryManager.switchSession(sessionId);
    if (session) {
      setMessages(session.messages || []);
      refreshSessions();
    }
  }, [refreshSessions]);

  const handleDeleteConversation = useCallback((sessionId) => {
    memoryManager.deleteSession(sessionId);
    // Load messages from new active session
    const session = memoryManager.getActiveSession();
    setMessages(session ? session.messages || [] : []);
    refreshSessions();
  }, [refreshSessions]);

  // ─── Chat Handlers ───────────────────────────────────────────────────────────

  const handleSendMessage = async (userQuery) => {
    // 1. Append user message
    memoryManager.addMessage({ role: 'user', content: userQuery });
    setMessages([...memoryManager.getActiveSession().messages]);
    refreshSessions(); // update session list preview
    setIsLoading(true);

    try {
      // 2. Dispatch to LLM Service (Safety -> Tool -> RAG -> Generation -> Eval)
      const response = await llmService.generateResponse({
        userQuery,
        activeEmployee,
        conversationHistory: memoryManager.getFormattedHistory()
      });

      // 3. Append assistant message
      memoryManager.addMessage({
        role: 'assistant',
        content: response.content,
        sources: response.sources,
        toolCalls: response.toolCalls,
        toolResults: response.toolResults,
        metrics: response.metrics,
        safetyFlags: response.safetyFlags
      });
      setMessages([...memoryManager.getActiveSession().messages]);
    } catch (err) {
      console.error("Error generating chatbot response:", err);
      memoryManager.addMessage({
        role: 'assistant',
        content: `⚠️ **System Error**: Failed to generate response. ${err.message}`
      });
      setMessages([...memoryManager.getActiveSession().messages]);
    } finally {
      setIsLoading(false);
      refreshSessions();
    }
  };

  const handleClearChat = () => {
    memoryManager.clearHistory();
    setMessages([]);
    refreshSessions();
  };

  const handleSelectChunk = (chunk) => {
    setSelectedChunkFromChat(chunk);
    setActiveTab('docs');
  };

  if (!currentUser) {
    return <AuthScreen onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', width: '100vw', overflow: 'hidden' }}>
      
      {/* Navbar Header */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        activeEmployee={activeEmployee}
        setActiveEmployee={setActiveEmployee}
        onOpenApiKeyModal={() => setIsApiKeyModalOpen(true)}
        isApiKeySet={isApiKeySet}
        onLogout={handleLogout}
      />

      {/* Workspace Content */}
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        
        {activeTab === 'profile' && (
          <ProfileView
            activeEmployee={activeEmployee}
            onNavigateToChat={(prompt) => {
              setActiveTab('chat');
              handleSendMessage(prompt);
            }}
          />
        )}

        {activeTab === 'chat' && (
          <>
            <Sidebar
              activeEmployee={activeEmployee}
              onSelectPrompt={handleSendMessage}
              onClearChat={handleClearChat}
              sessions={sessions}
              activeSessionId={activeSessionId}
              onNewConversation={handleNewConversation}
              onSwitchConversation={handleSwitchConversation}
              onDeleteConversation={handleDeleteConversation}
            />
            <ChatWindow
              messages={messages}
              onSendMessage={handleSendMessage}
              isLoading={isLoading}
              activeEmployee={activeEmployee}
              onSelectChunk={handleSelectChunk}
              onClearChat={handleClearChat}
            />
          </>
        )}

        {activeTab === 'docs' && (
          <DocumentViewer selectedChunkFromChat={selectedChunkFromChat} />
        )}

        {activeTab === 'tools' && (
          <ToolHub activeEmployee={activeEmployee} />
        )}

        {activeTab === 'metrics' && (
          <MetricsDashboard />
        )}

        {activeTab === 'guardrails' && (
          <GuardrailsView />
        )}

      </div>

      {/* Api Key Config Modal */}
      <ApiKeyModal
        isOpen={isApiKeyModalOpen}
        onClose={() => {
          setIsApiKeyModalOpen(false);
          setIsApiKeySet(Boolean(llmService.getApiKey()));
        }}
      />

    </div>
  );
}
