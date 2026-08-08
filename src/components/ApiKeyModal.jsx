import React, { useState } from 'react';
import { Key, Check, ShieldAlert, Sparkles, X } from 'lucide-react';
import { llmService } from '../services/llmService';

export function ApiKeyModal({ isOpen, onClose }) {
  const [apiKeyInput, setApiKeyInput] = useState(llmService.getApiKey());
  const [savedSuccess, setSavedSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSave = (e) => {
    e.preventDefault();
    llmService.setApiKey(apiKeyInput.trim());
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      onClose();
    }, 1000);
  };

  const handleClear = () => {
    llmService.setApiKey("");
    setApiKeyInput("");
  };

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 300 }}>
      <div className="glass-panel" style={{ width: '480px', padding: '28px', borderRadius: '16px', border: '1px solid var(--border-color)', background: '#ffffff', boxShadow: '0 10px 25px rgba(0,0,0,0.1)', position: 'relative' }}>
        
        <button
          onClick={onClose}
          style={{ position: 'absolute', right: '16px', top: '16px', background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
        >
          <X style={{ width: '18px', height: '18px' }} />
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
          <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: 'var(--accent-purple)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
            <Key style={{ width: '20px', height: '20px' }} />
          </div>
          <div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 800 }}>Gemini API Settings</h3>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Configure Live LLM Generation</p>
          </div>
        </div>

        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
              Gemini API Key (Optional)
            </label>
            <input
              type="password"
              placeholder="AIzaSy..."
              value={apiKeyInput}
              onChange={(e) => setApiKeyInput(e.target.value)}
              style={{
                width: '100%',
                background: '#ffffff',
                border: '1px solid var(--border-color)',
                borderRadius: '8px',
                padding: '10px 14px',
                color: 'var(--text-primary)',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.85rem',
                outline: 'none'
              }}
            />
          </div>

          <div style={{ background: '#f3e8ff', padding: '12px', borderRadius: '10px', border: '1px solid #d8b4fe', fontSize: '0.78rem', color: 'var(--accent-purple)', lineHeight: '1.5' }}>
            <strong style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--text-primary)', marginBottom: '2px' }}>
              <Sparkles style={{ width: '14px', height: '14px' }} /> Intelligent Neural Fallback Active
            </strong>
            If left blank, the chatbot runs using our built-in high-performance RAG vector generator so all features, policy citations, and tool executions work 100% out-of-the-box offline!
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px' }}>
            {apiKeyInput && (
              <button type="button" onClick={handleClear} className="btn-secondary" style={{ fontSize: '0.78rem' }}>
                Clear API Key
              </button>
            )}
            <div style={{ display: 'flex', gap: '10px', marginLeft: 'auto' }}>
              <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
              <button type="submit" className="btn-primary">
                {savedSuccess ? <Check style={{ width: '16px', height: '16px' }} /> : null}
                {savedSuccess ? 'Saved!' : 'Save Settings'}
              </button>
            </div>
          </div>
        </form>

      </div>
    </div>
  );
}
