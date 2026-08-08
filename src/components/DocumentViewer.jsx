import React, { useState } from 'react';
import { BookOpen, FileText, Search, Plus, Upload, Check, Cpu } from 'lucide-react';
import { HR_POLICIES } from '../data/hrPolicies';
import { ragEngine } from '../services/ragEngine';

export function DocumentViewer({ selectedChunkFromChat }) {
  const [policies, setPolicies] = useState(HR_POLICIES);
  const [selectedPolicy, setSelectedPolicy] = useState(policies[0]);
  const [searchQuery, setSearchQuery] = useState("");
  const [showUploadModal, setShowUploadModal] = useState(false);
  
  // Custom policy upload form state
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState("General Operations");
  const [newContent, setNewContent] = useState("");

  const filteredPolicies = policies.filter(p => 
    p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.content.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAddPolicy = (e) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) return;

    const newDoc = {
      id: `CUSTOM_${Date.now()}`,
      title: newTitle,
      category: newCategory,
      version: "2026.1",
      lastUpdated: new Date().toISOString().split('T')[0],
      content: newContent
    };

    ragEngine.addCustomPolicy(newDoc);
    setPolicies([...HR_POLICIES]);
    setSelectedPolicy(newDoc);
    setShowUploadModal(false);
    setNewTitle("");
    setNewContent("");
  };

  return (
    <div style={{ flex: 1, display: 'flex', height: 'calc(100vh - 65px)', overflow: 'hidden' }}>
      
      {/* Left List of Documents */}
      <div style={{ width: '320px', borderRight: '1px solid var(--border-color)', padding: '20px', background: 'var(--bg-card-hover)', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <BookOpen style={{ width: '18px', height: '18px', color: 'var(--accent-purple)' }} /> HR Knowledge Base
          </h2>
          <button
            onClick={() => setShowUploadModal(true)}
            className="btn-primary"
            style={{ padding: '6px 12px', fontSize: '0.75rem' }}
          >
            <Plus style={{ width: '12px', height: '12px' }} /> Add Policy
          </button>
        </div>

        {/* Search */}
        <div style={{ position: 'relative' }}>
          <Search style={{ width: '14px', height: '14px', position: 'absolute', left: '12px', top: '10px', color: 'var(--text-muted)' }} />
          <input
            type="text"
            placeholder="Search HR documents & clauses..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: '100%',
              background: '#ffffff',
              border: '1px solid var(--border-color)',
              borderRadius: '8px',
              padding: '8px 12px 8px 34px',
              color: 'var(--text-primary)',
              fontSize: '0.82rem',
              outline: 'none'
            }}
          />
        </div>

        {/* Document List */}
        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {filteredPolicies.map(doc => (
            <div
              key={doc.id}
              onClick={() => setSelectedPolicy(doc)}
              className="glass-card"
              style={{
                padding: '12px 14px',
                cursor: 'pointer',
                border: selectedPolicy?.id === doc.id ? '1px solid var(--border-glow)' : '1px solid var(--border-color)',
                background: selectedPolicy?.id === doc.id ? '#f3e8ff' : 'var(--bg-card-hover)'
              }}
            >
              <div style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '4px' }}>
                {doc.title}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                <span>{doc.category}</span>
                <span className="badge badge-purple" style={{ fontSize: '0.65rem' }}>v{doc.version}</span>
              </div>
            </div>
          ))}
        </div>

      </div>

      {/* Main Document Reader */}
      <div style={{ flex: 1, padding: '30px 40px', overflowY: 'auto', background: 'var(--bg-secondary)' }}>
        {selectedPolicy ? (
          <div style={{ maxWidth: '800px', margin: '0 auto' }}>
            
            {/* Header info */}
            <div style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '20px', marginBottom: '24px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                <span className="badge badge-cyan">{selectedPolicy.category}</span>
                <span className="badge badge-purple">Policy ID: {selectedPolicy.id}</span>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginLeft: 'auto' }}>Last Updated: {selectedPolicy.lastUpdated}</span>
              </div>
              <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                {selectedPolicy.title}
              </h1>
            </div>

            {/* Document Content */}
            <div style={{ fontSize: '0.95rem', lineHeight: '1.7', color: 'var(--text-primary)' }}>
              {selectedPolicy.content.split('\n\n').map((block, idx) => {
                if (block.startsWith('# ')) return null;
                if (block.startsWith('## ')) {
                  const headerText = block.replace('## ', '');
                  const match = headerText.match(/\[([A-Z0-9_-]+)\]/);
                  const clauseId = match ? match[1] : null;

                  return (
                    <div key={idx} style={{ marginTop: '24px', marginBottom: '12px', paddingBottom: '6px', borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--accent-purple)' }}>
                        {headerText}
                      </h3>
                      {clauseId && <span className="badge badge-amber">{clauseId}</span>}
                    </div>
                  );
                }
                return (
                  <p key={idx} style={{ marginBottom: '14px', color: 'var(--text-secondary)' }}>
                    {block}
                  </p>
                );
              })}
            </div>

          </div>
        ) : (
          <div style={{ color: 'var(--text-muted)' }}>Select a policy from the list to view.</div>
        )}
      </div>

      {/* Upload Custom Policy Modal */}
      {showUploadModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200 }}>
          <div className="glass-panel" style={{ width: '550px', padding: '28px', borderRadius: '16px', border: '1px solid var(--border-color)', background: '#ffffff', boxShadow: '0 10px 25px rgba(0,0,0,0.1)' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-purple)' }}>
              <Upload style={{ width: '20px', height: '20px' }} /> Upload / Add Custom HR Policy
            </h3>
            
            <form onSubmit={handleAddPolicy} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Policy Title</label>
                <input
                  type="text"
                  placeholder="e.g. Remote Ergonomic Allowance Policy"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  style={{ width: '100%', background: '#ffffff', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '10px', color: 'var(--text-primary)', outline: 'none' }}
                  required
                />
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Category</label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  style={{ width: '100%', background: '#ffffff', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '10px', color: 'var(--text-primary)', outline: 'none' }}
                >
                  <option value="Leave & Attendance">Leave & Attendance</option>
                  <option value="Benefits & Wellness">Benefits & Wellness</option>
                  <option value="Workplace & Operations">Workplace & Operations</option>
                  <option value="Career & Growth">Career & Growth</option>
                  <option value="Compensation & Finance">Compensation & Finance</option>
                  <option value="Compliance & Legal">Compliance & Legal</option>
                  <option value="IT & Security">IT & Security</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Markdown Content (Include ## Section [CLAUSE-ID])</label>
                <textarea
                  rows={6}
                  placeholder={`# Custom Policy Title\n\n## Section 1: Policy Rule [CUSTOM-Sec.1]\nDetailed rule text here...`}
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  style={{ width: '100%', background: '#ffffff', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '10px', color: 'var(--text-primary)', outline: 'none', fontFamily: 'var(--font-mono)', fontSize: '0.82rem' }}
                  required
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                <button type="button" onClick={() => setShowUploadModal(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Re-index & Save</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
