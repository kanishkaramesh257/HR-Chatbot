import React, { useState } from 'react';
import { User, Mail, Calendar, GraduationCap, HeartPulse, Ticket, Clock, CheckCircle2, Building, Shield, Sparkles, Award, Lock, Eye, EyeOff, Key } from 'lucide-react';
import { authService } from '../services/authService';

export function ProfileView({ activeEmployee, onNavigateToChat, onProfileUpdated }) {
  if (!activeEmployee) return null;

  const [currPassword, setCurrPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);

  const [passError, setPassError] = useState('');
  const [passSuccess, setPassSuccess] = useState('');

  const pto = activeEmployee.ptoBalance || { annualTotal: 22, used: 0, remaining: 22, sickRemaining: 10 };
  const learn = activeEmployee.learningStipend || { allocated: 1500, spent: 0, remaining: 1500 };
  const wellness = activeEmployee.wellnessStipend || { quarterlyLimit: 300, spentCurrentQuarter: 0 };
  const tickets = activeEmployee.tickets || [];
  const leaves = activeEmployee.leaveHistory || [];

  const handleChangePasswordSubmit = (e) => {
    e.preventDefault();
    setPassError('');
    setPassSuccess('');

    try {
      if (!currPassword || !newPassword || !confirmPassword) {
        throw new Error('Please fill in all password fields.');
      }
      if (newPassword !== confirmPassword) {
        throw new Error('New password and confirmation password do not match.');
      }
      const updatedUser = authService.changePassword(activeEmployee.id, currPassword, newPassword);
      setPassSuccess('Password updated successfully! Future logins will require your new password.');
      setCurrPassword('');
      setNewPassword('');
      setConfirmPassword('');

      if (onProfileUpdated) onProfileUpdated(updatedUser);
    } catch (err) {
      setPassError(err.message);
    }
  };

  return (
    <div style={{ flex: 1, padding: '28px', overflowY: 'auto', background: 'var(--bg-main)', color: 'var(--text-primary)' }}>
      <div style={{ maxWidth: '1100px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px' }}>
        
        {/* Profile Hero Card */}
        <div className="glass-panel" style={{
          padding: '28px',
          borderRadius: '20px',
          border: '1px solid var(--border-color)',
          background: 'linear-gradient(135deg, rgba(30, 41, 59, 0.8), rgba(15, 23, 42, 0.95))',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '20px',
          boxShadow: '0 10px 25px rgba(0, 0, 0, 0.3)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <div style={{
              width: '72px',
              height: '72px',
              borderRadius: '20px',
              background: 'linear-gradient(135deg, var(--accent-purple), #818cf8)',
              color: 'white',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '2rem',
              fontWeight: 800,
              boxShadow: '0 8px 16px rgba(99, 102, 241, 0.3)'
            }}>
              {activeEmployee.name.charAt(0)}
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
                <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                  {activeEmployee.name}
                </h2>
                <span style={{
                  padding: '3px 10px',
                  borderRadius: '12px',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  background: 'rgba(99, 102, 241, 0.15)',
                  color: 'var(--accent-purple)',
                  border: '1px solid rgba(99, 102, 241, 0.3)'
                }}>
                  {activeEmployee.id}
                </span>
              </div>
              <p style={{ fontSize: '0.95rem', color: 'var(--accent-cyan)', fontWeight: 600, marginBottom: '6px' }}>
                {activeEmployee.role} • {activeEmployee.department} Department
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                <span>✉️ {activeEmployee.email}</span>
                <span>•</span>
                <span>📍 {activeEmployee.workMode || 'Hybrid'}</span>
                <span>•</span>
                <span>⏳ Tenure: {activeEmployee.tenureYears || 1.0} yrs</span>
              </div>
            </div>
          </div>

          <button
            className="btn-primary"
            onClick={() => onNavigateToChat && onNavigateToChat("What HR benefits and PTO am I eligible for?")}
            style={{
              padding: '12px 20px',
              borderRadius: '12px',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              cursor: 'pointer'
            }}
          >
            <Sparkles style={{ width: '18px', height: '18px' }} />
            Ask HR Assistant
          </button>
        </div>

        {/* Dashboard Grid - 4 Metric Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '18px' }}>
          
          {/* Card 1: Annual Leave */}
          <div className="glass-panel" style={{ padding: '20px', borderRadius: '16px', border: '1px solid var(--border-color)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>Annual Leave (PTO)</span>
              <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(99, 102, 241, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Calendar style={{ width: '18px', height: '18px', color: 'var(--accent-purple)' }} />
              </div>
            </div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '4px' }}>
              {pto.remaining} <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontWeight: 500 }}>/ {pto.annualTotal} days remaining</span>
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--accent-emerald)', fontWeight: 600 }}>
              {pto.used || 0} days used • {pto.carriedOver || 0} days carried over
            </div>
          </div>

          {/* Card 2: Sick Leave */}
          <div className="glass-panel" style={{ padding: '20px', borderRadius: '16px', border: '1px solid var(--border-color)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>Sick Leave</span>
              <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(6, 182, 212, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <HeartPulse style={{ width: '18px', height: '18px', color: 'var(--accent-cyan)' }} />
              </div>
            </div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '4px' }}>
              {pto.sickRemaining || 10} <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontWeight: 500 }}>/ 12 days</span>
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--accent-cyan)', fontWeight: 600 }}>
              Fully paid medical & wellness leave
            </div>
          </div>

          {/* Card 3: Learning Stipend */}
          <div className="glass-panel" style={{ padding: '20px', borderRadius: '16px', border: '1px solid var(--border-color)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>Learning Stipend</span>
              <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(16, 185, 129, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <GraduationCap style={{ width: '18px', height: '18px', color: 'var(--accent-emerald)' }} />
              </div>
            </div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '4px' }}>
              ${learn.remaining} <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontWeight: 500 }}>left</span>
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--accent-emerald)', fontWeight: 600 }}>
              ${learn.spent} spent of ${learn.allocated} annual budget
            </div>
          </div>

          {/* Card 4: Wellness Stipend */}
          <div className="glass-panel" style={{ padding: '20px', borderRadius: '16px', border: '1px solid var(--border-color)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>Quarterly Wellness</span>
              <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(245, 158, 11, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Award style={{ width: '18px', height: '18px', color: '#f59e0b' }} />
              </div>
            </div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '4px' }}>
              ${wellness.quarterlyLimit - (wellness.spentCurrentQuarter || 0)} <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontWeight: 500 }}>left</span>
            </div>
            <div style={{ fontSize: '0.78rem', color: '#f59e0b', fontWeight: 600 }}>
              ${wellness.spentCurrentQuarter || 0} used of ${wellness.quarterlyLimit} Q3 budget
            </div>
          </div>

        </div>

        {/* Security & Password Management Section */}
        <div className="glass-panel" style={{ padding: '28px', borderRadius: '18px', border: '1px solid var(--border-color)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '18px' }}>
            <div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Lock style={{ width: '18px', height: '18px', color: 'var(--accent-purple)' }} />
                Security & Password Management
              </h3>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                Update your account password. Changes take effect immediately for future logins.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowPasswords(!showPasswords)}
              style={{
                background: 'var(--bg-card-hover)',
                border: '1px solid var(--border-color)',
                color: 'var(--text-secondary)',
                borderRadius: '8px',
                padding: '6px 12px',
                fontSize: '0.8rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              {showPasswords ? <EyeOff size={14} /> : <Eye size={14} />}
              {showPasswords ? 'Hide Inputs' : 'Show Inputs'}
            </button>
          </div>

          {passError && (
            <div style={{
              background: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              color: '#f87171',
              borderRadius: '10px',
              padding: '10px 14px',
              fontSize: '0.85rem',
              marginBottom: '16px'
            }}>
              ⚠️ {passError}
            </div>
          )}

          {passSuccess && (
            <div style={{
              background: 'rgba(16, 185, 129, 0.1)',
              border: '1px solid rgba(16, 185, 129, 0.3)',
              color: 'var(--accent-emerald)',
              borderRadius: '10px',
              padding: '10px 14px',
              fontSize: '0.85rem',
              marginBottom: '16px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <CheckCircle2 size={16} /> {passSuccess}
            </div>
          )}

          <form onSubmit={handleChangePasswordSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px', alignItems: 'end' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px' }}>
                Current Password
              </label>
              <input
                type={showPasswords ? "text" : "password"}
                placeholder="Enter current password"
                value={currPassword}
                onChange={(e) => setCurrPassword(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  border: '1px solid var(--border-color)',
                  background: 'var(--bg-card-hover)',
                  color: 'var(--text-primary)',
                  fontSize: '0.88rem',
                  outline: 'none'
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px' }}>
                New Password
              </label>
              <input
                type={showPasswords ? "text" : "password"}
                placeholder="Enter new password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  border: '1px solid var(--border-color)',
                  background: 'var(--bg-card-hover)',
                  color: 'var(--text-primary)',
                  fontSize: '0.88rem',
                  outline: 'none'
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px' }}>
                Confirm New Password
              </label>
              <input
                type={showPasswords ? "text" : "password"}
                placeholder="Re-enter new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  border: '1px solid var(--border-color)',
                  background: 'var(--bg-card-hover)',
                  color: 'var(--text-primary)',
                  fontSize: '0.88rem',
                  outline: 'none'
                }}
              />
            </div>

            <div>
              <button
                type="submit"
                className="btn-primary"
                style={{
                  width: '100%',
                  padding: '11px',
                  borderRadius: '10px',
                  fontWeight: 700,
                  fontSize: '0.88rem',
                  justifyContent: 'center'
                }}
              >
                Update Password
              </button>
            </div>
          </form>
        </div>

        {/* Details Grid: Leave Requests & Support Tickets */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))', gap: '20px' }}>
          
          {/* Section A: Submitted Leave History */}
          <div className="glass-panel" style={{ padding: '24px', borderRadius: '18px', border: '1px solid var(--border-color)' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Calendar style={{ width: '18px', height: '18px', color: 'var(--accent-purple)' }} />
              Leave Requests & Approvals
            </h3>

            {leaves.length === 0 ? (
              <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                No active or historical leave requests on file.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {leaves.map(lv => (
                  <div key={lv.id} style={{
                    padding: '14px',
                    borderRadius: '12px',
                    background: 'var(--bg-card-hover)',
                    border: '1px solid var(--border-color)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                  }}>
                    <div>
                      <div style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                        {lv.type} Leave ({lv.days} days)
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        📅 {lv.startDate} to {lv.endDate}
                      </div>
                    </div>
                    <span style={{
                      padding: '4px 10px',
                      borderRadius: '8px',
                      fontSize: '0.78rem',
                      fontWeight: 700,
                      background: lv.status === 'Approved' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(245, 158, 11, 0.15)',
                      color: lv.status === 'Approved' ? 'var(--accent-emerald)' : '#f59e0b'
                    }}>
                      {lv.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Section B: Active Support Tickets */}
          <div className="glass-panel" style={{ padding: '24px', borderRadius: '18px', border: '1px solid var(--border-color)' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Ticket style={{ width: '18px', height: '18px', color: 'var(--accent-cyan)' }} />
              IT & HR Support Tickets
            </h3>

            {tickets.length === 0 ? (
              <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                No open IT or HR support tickets.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {tickets.map(tk => (
                  <div key={tk.id} style={{
                    padding: '14px',
                    borderRadius: '12px',
                    background: 'var(--bg-card-hover)',
                    border: '1px solid var(--border-color)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                  }}>
                    <div>
                      <div style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                        {tk.subject}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        Ticket ID: {tk.id} • Date: {tk.date}
                      </div>
                    </div>
                    <span style={{
                      padding: '4px 10px',
                      borderRadius: '8px',
                      fontSize: '0.78rem',
                      fontWeight: 700,
                      background: 'rgba(16, 185, 129, 0.15)',
                      color: 'var(--accent-emerald)'
                    }}>
                      {tk.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}
