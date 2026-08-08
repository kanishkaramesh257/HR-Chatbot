import React, { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, Terminal, FileText, Cpu, Trash2, ShieldAlert } from 'lucide-react';
import { MessageItem } from './MessageItem';

export function ChatWindow({ messages, onSendMessage, isLoading, activeEmployee, onSelectChunk, onClearChat }) {
  const [inputQuery, setInputQuery] = useState("");
  const [showPromptInspector, setShowPromptInspector] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!inputQuery.trim() || isLoading) return;
    onSendMessage(inputQuery);
    setInputQuery("");
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const lastAssistantMessage = [...messages].reverse().find(m => m.role === 'assistant');

  return (
    <div style={{ flex: 1, display: 'flex', height: 'calc(100vh - 65px)', overflow: 'hidden' }}>
      
      {/* Main Chat Stream */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100%' }}>
        
        {/* Sub-header Bar */}
        <div style={{ padding: '10px 20px', borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'var(--bg-card-hover)' }}>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Session Active for <strong style={{ color: 'var(--text-primary)' }}>{activeEmployee.name}</strong> ({activeEmployee.id})
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button
              onClick={() => setShowPromptInspector(!showPromptInspector)}
              className="btn-secondary"
              style={{ fontSize: '0.75rem', padding: '4px 10px', background: showPromptInspector ? 'var(--bg-card-hover)' : 'transparent' }}
            >
              <Terminal style={{ width: '12px', height: '12px', color: 'var(--accent-purple)' }} />
              {showPromptInspector ? 'Hide Prompt Inspector' : 'Inspect RAG Prompt'}
            </button>
            <button
              onClick={onClearChat}
              className="btn-secondary"
              style={{ fontSize: '0.75rem', padding: '4px 10px' }}
              title="Clear active conversation history"
            >
              <Trash2 style={{ width: '12px', height: '12px', color: '#f87171' }} />
              Clear Chat
            </button>
          </div>
        </div>

        {/* Messages Stream */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px' }}>
          {messages.length === 0 ? (
            <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', color: 'var(--text-muted)' }}>
              <div style={{ width: '64px', height: '64px', borderRadius: '20px', background: '#e0e7ff', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px', border: '1px solid #c7d2fe' }}>
                <Sparkles style={{ width: '32px', height: '32px', color: 'var(--accent-purple)' }} />
              </div>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '6px' }}>
                Enterprise HR AI Assistant Ready
              </h2>
              <p style={{ maxWidth: '460px', fontSize: '0.88rem', lineHeight: '1.5' }}>
                Ask policy questions, check your PTO leave balance, calculate learning stipends, or request IT hardware tickets.
              </p>
            </div>
          ) : (
            messages.map((msg, idx) => (
              <MessageItem key={msg.id || idx} message={msg} onSelectChunk={onSelectChunk} />
            ))
          )}

          {/* Typing Indicator */}
          {isLoading && (
            <div style={{ display: 'flex', gap: '12px', marginBottom: '20px' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'var(--accent-purple)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
                <Sparkles style={{ width: '18px', height: '18px', animation: 'spin 2s linear infinite' }} />
              </div>
              <div className="glass-panel" style={{ padding: '12px 18px', borderRadius: '4px 16px 16px 16px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                <span className="pulse-dot"></span> Retrieval-Augmented Generation & Tool Reasoning...
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar */}
        <div style={{ padding: '16px 24px', borderTop: '1px solid var(--border-color)', background: 'var(--bg-secondary)' }}>
          <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '12px', position: 'relative' }}>
            <textarea
              value={inputQuery}
              onChange={(e) => setInputQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask an HR policy question, check leave balance, or request a stipend..."
              rows={2}
              style={{
                flex: 1,
                background: '#ffffff',
                border: '1px solid var(--border-color)',
                borderRadius: '12px',
                padding: '12px 16px',
                color: 'var(--text-primary)',
                fontFamily: 'var(--font-sans)',
                fontSize: '0.92rem',
                outline: 'none',
                resize: 'none',
                transition: 'all 0.2s'
              }}
            />
            <button
              type="submit"
              disabled={!inputQuery.trim() || isLoading}
              className="btn-primary"
              style={{
                height: 'auto',
                padding: '0 24px',
                opacity: (!inputQuery.trim() || isLoading) ? 0.5 : 1,
                cursor: (!inputQuery.trim() || isLoading) ? 'not-allowed' : 'pointer'
              }}
            >
              <Send style={{ width: '18px', height: '18px' }} />
              Send
            </button>
          </form>
          <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '6px', textAlign: 'center' }}>
            Press Enter to send • Shift + Enter for new line • Powered by RAG Cosine Vector Indexing
          </div>
        </div>

      </div>

      {/* Prompt Inspector Sidebar */}
      {showPromptInspector && (
        <aside className="glass-panel" style={{ width: '380px', borderLeft: '1px solid var(--border-color)', padding: '20px', overflowY: 'auto', background: 'var(--bg-secondary)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '0.9rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-purple)' }}>
              <Terminal style={{ width: '16px', height: '16px' }} /> Grounded RAG Prompt Inspector
            </h3>
            <button onClick={() => setShowPromptInspector(false)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>✕</button>
          </div>

          {lastAssistantMessage ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', fontSize: '0.78rem' }}>
              <div>
                <h4 style={{ color: 'var(--text-secondary)', marginBottom: '6px', fontWeight: 600 }}>System Grounding Instructions</h4>
                <div style={{ background: '#f8fafc', padding: '10px', borderRadius: '8px', fontFamily: 'var(--font-mono)', color: '#4f46e5', border: '1px solid var(--border-color)', lineHeight: '1.4' }}>
                  Base policy answers ONLY on retrieved context. Cite specific clause IDs inline [CLAUSE-ID].
                </div>
              </div>

              <div>
                <h4 style={{ color: 'var(--text-secondary)', marginBottom: '6px', fontWeight: 600 }}>Retrieved Vector Context ({lastAssistantMessage.sources?.length || 0} Chunks)</h4>
                {lastAssistantMessage.sources && lastAssistantMessage.sources.length > 0 ? (
                  lastAssistantMessage.sources.map((src, i) => (
                    <div key={i} style={{ background: '#ffffff', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', marginBottom: '8px', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
                      <div style={{ fontWeight: 700, color: 'var(--accent-cyan)', marginBottom: '4px' }}>[{src.clauseId}] {src.header}</div>
                      <div style={{ color: 'var(--text-secondary)', fontSize: '0.74rem' }}>{src.text.slice(0, 140)}...</div>
                      <div style={{ marginTop: '4px', fontSize: '0.68rem', color: 'var(--text-muted)' }}>Cosine Score: {src.similarityScore}</div>
                    </div>
                  ))
                ) : (
                  <div style={{ color: 'var(--text-muted)' }}>No policy chunks retrieved for this turn.</div>
                )}
              </div>

              {lastAssistantMessage.toolCalls && lastAssistantMessage.toolCalls.length > 0 && (
                <div>
                  <h4 style={{ color: 'var(--text-secondary)', marginBottom: '6px', fontWeight: 600 }}>Function Call Output</h4>
                  <div style={{ background: '#f8fafc', padding: '10px', borderRadius: '8px', fontFamily: 'var(--font-mono)', color: '#059669', border: '1px solid var(--border-color)', overflowX: 'auto' }}>
                    {JSON.stringify(lastAssistantMessage.toolResults, null, 2)}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>
              Send a query to view the generated prompt context, vector similarity scores, and function calls here.
            </div>
          )}
        </aside>
      )}

    </div>
  );
}
