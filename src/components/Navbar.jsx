import React from 'react';
import { MessageSquare, BookOpen, Wrench, BarChart3, ShieldCheck, Key, User, Sparkles, LogOut } from 'lucide-react';
import { authService } from '../services/authService';

export function Navbar({ activeTab, setActiveTab, activeEmployee, setActiveEmployee, onOpenApiKeyModal, isApiKeySet, onLogout }) {
  const allUsers = authService.getUsers();

  return (
    <header className="glass-panel" style={{ padding: '12px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', position: 'sticky', top: 0, zIndex: 100 }}>
      {/* Brand */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div style={{
          width: '40px',
          height: '40px',
          borderRadius: '12px',
          background: 'var(--accent-purple)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 4px 6px rgba(79, 70, 229, 0.15)'
        }}>
          <Sparkles style={{ width: '22px', height: '22px', color: 'white' }} />
        </div>
        <div>
          <h1 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-primary)' }}>
            Enterprise HR GenAI
          </h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            <span className="pulse-dot"></span> RAG & Function Calling Engine v2.5
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <nav style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'var(--bg-card-hover)', padding: '4px', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
        <button
          onClick={() => setActiveTab('profile')}
          style={{
            background: activeTab === 'profile' ? 'var(--accent-purple)' : 'transparent',
            color: activeTab === 'profile' ? 'white' : 'var(--text-secondary)',
            border: 'none',
            borderRadius: '8px',
            padding: '8px 16px',
            fontWeight: 600,
            fontSize: '0.85rem',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            transition: 'all 0.2s'
          }}
        >
          <User style={{ width: '16px', height: '16px' }} />
          My Profile
        </button>

        <button
          onClick={() => setActiveTab('chat')}
          style={{
            background: activeTab === 'chat' ? 'var(--accent-purple)' : 'transparent',
            color: activeTab === 'chat' ? 'white' : 'var(--text-secondary)',
            border: 'none',
            borderRadius: '8px',
            padding: '8px 16px',
            fontWeight: 600,
            fontSize: '0.85rem',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            transition: 'all 0.2s'
          }}
        >
          <MessageSquare style={{ width: '16px', height: '16px' }} />
          Chat Assistant
        </button>

        <button
          onClick={() => setActiveTab('docs')}
          style={{
            background: activeTab === 'docs' ? 'var(--accent-purple)' : 'transparent',
            color: activeTab === 'docs' ? 'white' : 'var(--text-secondary)',
            border: 'none',
            borderRadius: '8px',
            padding: '8px 16px',
            fontWeight: 600,
            fontSize: '0.85rem',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            transition: 'all 0.2s'
          }}
        >
          <BookOpen style={{ width: '16px', height: '16px' }} />
          Knowledge Base
        </button>

        <button
          onClick={() => setActiveTab('tools')}
          style={{
            background: activeTab === 'tools' ? 'var(--accent-purple)' : 'transparent',
            color: activeTab === 'tools' ? 'white' : 'var(--text-secondary)',
            border: 'none',
            borderRadius: '8px',
            padding: '8px 16px',
            fontWeight: 600,
            fontSize: '0.85rem',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            transition: 'all 0.2s'
          }}
        >
          <Wrench style={{ width: '16px', height: '16px' }} />
          Tool Hub
        </button>

        <button
          onClick={() => setActiveTab('metrics')}
          style={{
            background: activeTab === 'metrics' ? 'var(--accent-purple)' : 'transparent',
            color: activeTab === 'metrics' ? 'white' : 'var(--text-secondary)',
            border: 'none',
            borderRadius: '8px',
            padding: '8px 16px',
            fontWeight: 600,
            fontSize: '0.85rem',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            transition: 'all 0.2s'
          }}
        >
          <BarChart3 style={{ width: '16px', height: '16px' }} />
          Evaluation Metrics
        </button>

        <button
          onClick={() => setActiveTab('guardrails')}
          style={{
            background: activeTab === 'guardrails' ? 'var(--accent-purple)' : 'transparent',
            color: activeTab === 'guardrails' ? 'white' : 'var(--text-secondary)',
            border: 'none',
            borderRadius: '8px',
            padding: '8px 16px',
            fontWeight: 600,
            fontSize: '0.85rem',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            transition: 'all 0.2s'
          }}
        >
          <ShieldCheck style={{ width: '16px', height: '16px' }} />
          Safety & Ethics
        </button>
      </nav>

      {/* Right Controls */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        {/* Authenticated Employee Badge */}
        {activeEmployee && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'var(--bg-card-hover)', padding: '6px 14px', borderRadius: '10px', border: '1px solid var(--border-color)' }}>
            <User style={{ width: '15px', height: '15px', color: 'var(--accent-cyan)' }} />
            <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>
              {activeEmployee.name} <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 500 }}>({activeEmployee.department})</span>
            </div>
          </div>
        )}

        {/* API Key Modal Button */}
        <button
          className="btn-secondary"
          onClick={onOpenApiKeyModal}
          title="Configure Gemini API Key"
        >
          <Key style={{ width: '14px', height: '14px', color: isApiKeySet ? 'var(--accent-emerald)' : 'var(--text-muted)' }} />
          {isApiKeySet ? 'API Active' : 'Configure API'}
        </button>

        {/* Log Out Button */}
        {onLogout && (
          <button
            onClick={onLogout}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 12px',
              borderRadius: '10px',
              background: 'rgba(239, 68, 68, 0.12)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              color: '#f87171',
              fontWeight: 600,
              fontSize: '0.82rem',
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
            title="Log Out"
          >
            <LogOut style={{ width: '14px', height: '14px' }} />
            Log Out
          </button>
        )}
      </div>
    </header>
  );
}

