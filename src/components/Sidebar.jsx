import React, { useState, useEffect } from 'react';
import {
  MessageSquarePlus, Trash2, Calendar, GraduationCap,
  Sparkles, RefreshCw, MessagesSquare, ClipboardList,
  ChevronRight, Clock, CheckCircle2, XCircle, Hourglass,
  PlusCircle, Umbrella, HeartPulse
} from 'lucide-react';
import { memoryManager } from '../services/memoryManager';

// ─── Helpers ─────────────────────────────────────────────────────────────────

function timeAgo(ts) {
  if (!ts) return '';
  const diff = Date.now() - ts;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

function StatusBadge({ status }) {
  const map = {
    Approved: { bg: '#d1fae5', color: '#047857', border: '#a7f3d0', Icon: CheckCircle2 },
    Pending:  { bg: '#fef3c7', color: '#b45309', border: '#fde68a', Icon: Hourglass },
    Rejected: { bg: '#fee2e2', color: '#b91c1c', border: '#fecaca', Icon: XCircle },
  };
  const cfg = map[status] || map['Pending'];
  const { Icon } = cfg;
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: '4px',
      background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.border}`,
      borderRadius: '9999px', padding: '2px 8px', fontSize: '0.7rem', fontWeight: 600
    }}>
      <Icon size={10} /> {status}
    </span>
  );
}

// ─── Sub-panels ───────────────────────────────────────────────────────────────

function ConversationsPanel({ sessions, activeSessionId, onSwitch, onDelete, onNew }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      {/* New Chat Button */}
      <button
        id="btn-new-conversation"
        onClick={onNew}
        className="btn-primary"
        style={{ width: '100%', justifyContent: 'center', gap: '8px', padding: '10px', borderRadius: '10px', fontSize: '0.88rem' }}
      >
        <MessageSquarePlus size={16} /> New Conversation
      </button>

      {/* Session List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '4px' }}>
        {sessions.length === 0 && (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.78rem', textAlign: 'center', padding: '16px 0' }}>
            No conversations yet
          </p>
        )}
        {sessions.map(s => (
          <div
            key={s.id}
            onClick={() => onSwitch(s.id)}
            style={{
              display: 'flex', alignItems: 'center', gap: '10px',
              padding: '10px 12px',
              borderRadius: '10px',
              cursor: 'pointer',
              background: s.id === activeSessionId ? '#eef2ff' : 'var(--bg-card)',
              border: `1px solid ${s.id === activeSessionId ? '#c7d2fe' : 'var(--border-color)'}`,
              transition: 'all 0.15s ease',
              boxShadow: s.id === activeSessionId ? '0 0 0 1px #c7d2fe' : 'none'
            }}
          >
            <MessagesSquare
              size={16}
              style={{ flexShrink: 0, color: s.id === activeSessionId ? 'var(--accent-purple)' : 'var(--text-muted)' }}
            />
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{
                fontSize: '0.82rem', fontWeight: 600,
                color: s.id === activeSessionId ? 'var(--accent-purple)' : 'var(--text-primary)',
                overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'
              }}>
                {s.title}
              </p>
              <p style={{
                fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '1px',
                overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'
              }}>
                {s.messageCount === 0 ? 'Empty' : s.preview}
              </p>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px', flexShrink: 0 }}>
              <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>{timeAgo(s.updatedAt)}</span>
              <button
                id={`btn-delete-session-${s.id}`}
                onClick={e => { e.stopPropagation(); onDelete(s.id); }}
                style={{
                  background: 'none', border: 'none', cursor: 'pointer',
                  color: 'var(--text-muted)', padding: '2px', borderRadius: '4px',
                  display: 'flex', alignItems: 'center', transition: 'color 0.15s'
                }}
                title="Delete conversation"
                onMouseEnter={e => e.currentTarget.style.color = '#e11d48'}
                onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}
              >
                <Trash2 size={13} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function QuickPromptsPanel({ onSelectPrompt, onClearChat }) {
  const quickPrompts = [
    { title: "Check PTO Balance", prompt: "How many PTO and sick leave days do I have left?" },
    { title: "Calculate Learning Budget", prompt: "Can I use my learning stipend to cover a $650 Cloud Certification course?" },
    { title: "Submit Vacation Request", prompt: "I would like to request 3 days of PTO from 2026-09-10 to 2026-09-12 for a family trip." },
    { title: "IT Dock Hardware Ticket", prompt: "My dual USB-C monitor dock stopped working. Can you create an IT hardware ticket for me?" },
    { title: "Parental Leave Policy", prompt: "What is the primary caregiver parental leave entitlement under our policy?" },
    { title: "Work-From-Anywhere Policy", prompt: "How many days per year can I work remotely from outside my home state or country?" }
  ];

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
        <h4 style={{ fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Sparkles style={{ width: '14px', height: '14px', color: 'var(--accent-amber)' }} /> Instant HR Scenarios
        </h4>
        <button onClick={onClearChat} className="btn-secondary" style={{ padding: '2px 8px', fontSize: '0.7rem' }}>
          <RefreshCw style={{ width: '10px', height: '10px' }} /> Clear
        </button>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {quickPrompts.map((item, idx) => (
          <button
            key={idx}
            id={`btn-quick-prompt-${idx}`}
            onClick={() => onSelectPrompt(item.prompt)}
            className="glass-card"
            style={{ textAlign: 'left', padding: '10px 12px', border: '1px solid var(--border-color)', borderRadius: '10px', cursor: 'pointer', transition: 'all 0.15s ease' }}
          >
            <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '2px' }}>{item.title}</div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>"{item.prompt}"</div>
          </button>
        ))}
      </div>
    </div>
  );
}

const LEAVE_TYPES = ['Annual Leave', 'Sick Leave', 'PTO', 'Casual Leave', 'Maternity/Paternity Leave', 'Unpaid Leave'];

function LeaveManagementPanel({ activeEmployee }) {
  const [leaveHistory, setLeaveHistory] = useState([]);
  const [form, setForm] = useState({ type: 'Annual Leave', startDate: '', endDate: '', reason: '' });
  const [formError, setFormError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    setLeaveHistory(memoryManager.getLeaveRequests(activeEmployee.id));
  }, [activeEmployee.id]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.startDate || !form.endDate) {
      setFormError('Please select both start and end dates.');
      return;
    }
    if (new Date(form.endDate) < new Date(form.startDate)) {
      setFormError('End date cannot be before start date.');
      return;
    }
    setFormError('');
    const newReq = memoryManager.addLeaveRequest(activeEmployee.id, form);
    setLeaveHistory(prev => [newReq, ...prev]);
    setForm({ type: 'Annual Leave', startDate: '', endDate: '', reason: '' });
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 3000);
  };

  const pto = activeEmployee.ptoBalance;
  const balanceCards = [
    { label: 'Annual Leave', value: pto.remaining, total: pto.annualTotal, icon: <Calendar size={14} />, color: 'var(--accent-purple)' },
    { label: 'Sick Leave', value: pto.sickRemaining, total: 12, icon: <HeartPulse size={14} />, color: 'var(--accent-cyan)' },
    { label: 'Carried Over', value: pto.carriedOver || 0, total: pto.annualTotal, icon: <Umbrella size={14} />, color: 'var(--accent-emerald)' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      
      {/* Balance Cards */}
      <div>
        <h4 style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <HeartPulse size={13} /> Leave Balances
        </h4>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
          {balanceCards.map(card => (
            <div key={card.label} style={{
              background: 'var(--bg-card)', border: '1px solid var(--border-color)',
              borderRadius: '10px', padding: '10px 8px', textAlign: 'center'
            }}>
              <div style={{ color: card.color, marginBottom: '4px', display: 'flex', justifyContent: 'center' }}>{card.icon}</div>
              <div style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1 }}>{card.value}</div>
              <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)', marginTop: '3px', lineHeight: 1.2 }}>{card.label}</div>
              {/* Progress bar */}
              <div style={{ marginTop: '6px', background: '#e2e8f0', borderRadius: '9999px', height: '4px', overflow: 'hidden' }}>
                <div style={{
                  width: `${Math.min(100, (card.value / card.total) * 100)}%`,
                  background: card.color, height: '100%', borderRadius: '9999px',
                  transition: 'width 0.4s ease'
                }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Leave Request Form */}
      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '14px' }}>
        <h4 style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <PlusCircle size={14} color="var(--accent-purple)" /> Request Leave
        </h4>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {/* Leave Type */}
          <div>
            <label style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600, display: 'block', marginBottom: '4px' }}>Leave Type</label>
            <select
              id="leave-type-select"
              value={form.type}
              onChange={e => setForm(f => ({ ...f, type: e.target.value }))}
              style={{
                width: '100%', padding: '7px 10px', borderRadius: '8px',
                border: '1px solid var(--border-color)', background: 'var(--bg-card-hover)',
                fontSize: '0.8rem', color: 'var(--text-primary)', outline: 'none', cursor: 'pointer'
              }}
            >
              {LEAVE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>

          {/* Date Range */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            <div>
              <label style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600, display: 'block', marginBottom: '4px' }}>From</label>
              <input
                id="leave-start-date"
                type="date"
                value={form.startDate}
                onChange={e => setForm(f => ({ ...f, startDate: e.target.value }))}
                style={{
                  width: '100%', padding: '7px 8px', borderRadius: '8px',
                  border: '1px solid var(--border-color)', background: 'var(--bg-card-hover)',
                  fontSize: '0.78rem', color: 'var(--text-primary)', outline: 'none'
                }}
              />
            </div>
            <div>
              <label style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600, display: 'block', marginBottom: '4px' }}>To</label>
              <input
                id="leave-end-date"
                type="date"
                value={form.endDate}
                onChange={e => setForm(f => ({ ...f, endDate: e.target.value }))}
                style={{
                  width: '100%', padding: '7px 8px', borderRadius: '8px',
                  border: '1px solid var(--border-color)', background: 'var(--bg-card-hover)',
                  fontSize: '0.78rem', color: 'var(--text-primary)', outline: 'none'
                }}
              />
            </div>
          </div>

          {/* Reason */}
          <div>
            <label style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600, display: 'block', marginBottom: '4px' }}>Reason (optional)</label>
            <textarea
              id="leave-reason"
              value={form.reason}
              onChange={e => setForm(f => ({ ...f, reason: e.target.value }))}
              rows={2}
              placeholder="Brief reason for leave…"
              style={{
                width: '100%', padding: '7px 10px', borderRadius: '8px',
                border: '1px solid var(--border-color)', background: 'var(--bg-card-hover)',
                fontSize: '0.78rem', color: 'var(--text-primary)', resize: 'none', outline: 'none',
                fontFamily: 'var(--font-sans)'
              }}
            />
          </div>

          {formError && (
            <p style={{ fontSize: '0.72rem', color: '#e11d48', background: '#fee2e2', padding: '6px 10px', borderRadius: '6px', border: '1px solid #fecaca' }}>
              {formError}
            </p>
          )}

          {submitted && (
            <p style={{ fontSize: '0.72rem', color: '#047857', background: '#d1fae5', padding: '6px 10px', borderRadius: '6px', border: '1px solid #a7f3d0', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <CheckCircle2 size={12} /> Leave request submitted!
            </p>
          )}

          <button
            id="btn-submit-leave"
            type="submit"
            className="btn-primary"
            style={{ width: '100%', justifyContent: 'center', borderRadius: '8px', fontSize: '0.82rem', padding: '9px' }}
          >
            Submit Request
          </button>
        </form>
      </div>

      {/* Leave History */}
      {leaveHistory.length > 0 && (
        <div>
          <h4 style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <ClipboardList size={13} /> My Requests
          </h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {leaveHistory.map(req => (
              <div key={req.id} style={{
                background: 'var(--bg-card)', border: '1px solid var(--border-color)',
                borderRadius: '10px', padding: '10px 12px'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                  <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-primary)' }}>{req.type}</span>
                  <StatusBadge status={req.status} />
                </div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Clock size={10} /> {req.startDate} → {req.endDate}
                </div>
                {req.reason && (
                  <p style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', marginTop: '4px', fontStyle: 'italic' }}>
                    "{req.reason}"
                  </p>
                )}
                <p style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: '4px' }}>Submitted: {req.submittedAt}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Employee leave history from DB */}
      {activeEmployee.leaveHistory && activeEmployee.leaveHistory.length > 0 && (
        <div>
          <h4 style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)', marginBottom: '8px' }}>
            Past Records
          </h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {activeEmployee.leaveHistory.map(lv => (
              <div key={lv.id} style={{
                background: 'var(--bg-card)', border: '1px solid var(--border-color)',
                borderRadius: '10px', padding: '10px 12px'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                  <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-primary)' }}>{lv.type} <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>({lv.days}d)</span></span>
                  <StatusBadge status={lv.status} />
                </div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Clock size={10} /> {lv.startDate} → {lv.endDate}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Main Sidebar ─────────────────────────────────────────────────────────────

const TABS = [
  { id: 'conversations', label: 'Chats', Icon: MessagesSquare },
  { id: 'prompts',       label: 'Prompts', Icon: Sparkles },
  { id: 'leave',         label: 'Leave', Icon: ClipboardList },
];

export function Sidebar({
  activeEmployee,
  onSelectPrompt,
  onClearChat,
  sessions,
  activeSessionId,
  onNewConversation,
  onDeleteConversation,
  onSwitchConversation
}) {
  const [activeTab, setActiveTab] = useState('conversations');
  const pto = activeEmployee.ptoBalance;

  return (
    <aside style={{
      width: '320px',
      display: 'flex',
      flexDirection: 'column',
      borderRight: '1px solid var(--border-color)',
      background: 'var(--bg-card-hover)',
      height: 'calc(100vh - 65px)',
      overflow: 'hidden'
    }}>
      {/* Employee Profile Strip */}
      <div style={{
        padding: '14px 16px',
        borderBottom: '1px solid var(--border-color)',
        background: '#ffffff',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        flexShrink: 0
      }}>
        <div style={{
          width: '40px', height: '40px', borderRadius: '50%',
          background: 'var(--accent-purple)', display: 'flex', alignItems: 'center',
          justifyContent: 'center', fontWeight: 800, fontSize: '1rem',
          color: 'white', boxShadow: '0 1px 3px rgba(79,70,229,0.3)', flexShrink: 0
        }}>
          {activeEmployee.name.split(' ').map(n => n[0]).join('')}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{activeEmployee.name}</p>
          <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{activeEmployee.role} · {activeEmployee.department}</p>
        </div>
        <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--accent-purple)', lineHeight: 1 }}>{pto.remaining}</div>
            <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>PTO</div>
          </div>
          <div style={{ width: '1px', background: 'var(--border-color)' }} />
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--accent-cyan)', lineHeight: 1 }}>{pto.sickRemaining}</div>
            <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>Sick</div>
          </div>
        </div>
      </div>

      {/* Tab Bar */}
      <div style={{
        display: 'flex',
        borderBottom: '1px solid var(--border-color)',
        background: '#ffffff',
        flexShrink: 0
      }}>
        {TABS.map(({ id, label, Icon }) => (
          <button
            key={id}
            id={`sidebar-tab-${id}`}
            onClick={() => setActiveTab(id)}
            style={{
              flex: 1, padding: '10px 4px', border: 'none',
              background: 'none', cursor: 'pointer',
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '3px',
              borderBottom: activeTab === id ? '2px solid var(--accent-purple)' : '2px solid transparent',
              color: activeTab === id ? 'var(--accent-purple)' : 'var(--text-muted)',
              fontWeight: activeTab === id ? 600 : 400,
              fontSize: '0.72rem',
              transition: 'all 0.15s ease'
            }}
          >
            <Icon size={15} />
            {label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '16px' }}>
        {activeTab === 'conversations' && (
          <ConversationsPanel
            sessions={sessions}
            activeSessionId={activeSessionId}
            onSwitch={onSwitchConversation}
            onDelete={onDeleteConversation}
            onNew={onNewConversation}
          />
        )}
        {activeTab === 'prompts' && (
          <QuickPromptsPanel
            onSelectPrompt={onSelectPrompt}
            onClearChat={onClearChat}
          />
        )}
        {activeTab === 'leave' && (
          <LeaveManagementPanel activeEmployee={activeEmployee} />
        )}
      </div>

      {/* Footer — Pipeline Status */}
      <div style={{
        padding: '10px 16px',
        borderTop: '1px solid var(--border-color)',
        background: '#ffffff',
        flexShrink: 0
      }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Vector Index:</span>
            <span className="badge badge-purple" style={{ fontSize: '0.65rem', padding: '2px 7px' }}>42 Chunks</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Guardrails:</span>
            <span className="badge badge-emerald" style={{ fontSize: '0.65rem', padding: '2px 7px' }}>PII Active</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
