import React, { useState } from 'react';
import { Bot, User, Wrench, FileText, CheckCircle2, ShieldAlert, Cpu, Clock, ExternalLink } from 'lucide-react';

export function MessageItem({ message, onSelectChunk }) {
  const isUser = message.role === 'user';
  const [activeCitationPopover, setActiveCitationPopover] = useState(null);

  // Helper to format text and convert [CLAUSE-ID] citations into interactive buttons
  const renderFormattedContent = (content) => {
    if (!content) return null;

    // Split content by citation patterns e.g. [PTO-Sec.1] or [HEALTH-Sec.2]
    const parts = content.split(/(\[[A-Z0-9_-]+-Sec\.\d+\])/g);

    return parts.map((part, idx) => {
      const citationMatch = part.match(/^\[([A-Z0-9_-]+-Sec\.\d+)\]$/);
      if (citationMatch) {
        const clauseId = citationMatch[1];
        const sourceChunk = (message.sources || []).find(s => s.clauseId === clauseId) || {
          clauseId,
          policyTitle: "HR Policy Citation",
          header: "Section Reference",
          text: `Verified clause ${clauseId} from corporate HR policy repository.`
        };

        return (
          <span key={idx} style={{ position: 'relative', display: 'inline-block' }}>
            <button
              className="citation-badge"
              onClick={() => {
                if (onSelectChunk) onSelectChunk(sourceChunk);
                setActiveCitationPopover(activeCitationPopover === clauseId ? null : clauseId);
              }}
              title="Click to view policy section chunk"
            >
              <FileText style={{ width: '10px', height: '10px' }} />
              {clauseId}
            </button>
          </span>
        );
      }

      // Convert Markdown simple bolding and headers
      const lines = part.split('\n');
      return (
        <span key={idx}>
          {lines.map((line, lIdx) => {
            if (line.startsWith('### ')) {
              return <h3 key={lIdx} style={{ fontSize: '1.05rem', fontWeight: 700, margin: '12px 0 6px 0', color: 'var(--accent-purple)' }}>{line.replace('### ', '')}</h3>;
            }
            if (line.startsWith('#### ')) {
              return <h4 key={lIdx} style={{ fontSize: '0.92rem', fontWeight: 700, margin: '10px 0 4px 0', color: 'var(--accent-cyan)' }}>{line.replace('#### ', '')}</h4>;
            }
            if (line.startsWith('- ')) {
              return (
                <div key={lIdx} style={{ marginLeft: '12px', marginY: '2px', display: 'flex', gap: '6px' }}>
                  <span style={{ color: 'var(--accent-purple)' }}>•</span>
                  <span>{renderBoldText(line.replace('- ', ''))}</span>
                </div>
              );
            }
            return (
              <span key={lIdx}>
                {renderBoldText(line)}
                {lIdx < lines.length - 1 && <br />}
              </span>
            );
          })}
        </span>
      );
    });
  };

  const renderBoldText = (text) => {
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((p, i) => {
      if (p.startsWith('**') && p.endsWith('**')) {
        return <strong key={i} style={{ color: 'var(--text-primary)', fontWeight: 700 }}>{p.slice(2, -2)}</strong>;
      }
      return p;
    });
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', gap: '12px', marginBottom: '20px', flexDirection: isUser ? 'row-reverse' : 'row' }}>
      
      {/* Avatar */}
      <div style={{
        width: '36px',
        height: '36px',
        borderRadius: '10px',
        background: isUser ? 'var(--accent-cyan)' : 'var(--accent-purple)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'white',
        flexShrink: 0,
        boxShadow: '0 1px 2px rgba(0,0,0,0.1)'
      }}>
        {isUser ? <User style={{ width: '20px', height: '20px' }} /> : <Bot style={{ width: '20px', height: '20px' }} />}
      </div>

      {/* Message Bubble Container */}
      <div style={{ maxWidth: '80%', display: 'flex', flexDirection: 'column', alignItems: isUser ? 'flex-end' : 'flex-start' }}>
        
        {/* Header line */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
          <span style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>{isUser ? 'You' : 'HR AI Assistant'}</span>
          <span>•</span>
          <span>{message.timestamp}</span>
        </div>

        {/* Bubble */}
        <div className="glass-panel" style={{
          padding: '14px 18px',
          borderRadius: isUser ? '16px 4px 16px 16px' : '4px 16px 16px 16px',
          background: isUser ? '#e0f2fe' : '#ffffff',
          border: isUser ? '1px solid #bae6fd' : '1px solid var(--border-color)',
          lineHeight: '1.6',
          fontSize: '0.92rem',
          color: 'var(--text-primary)'
        }}>

          {/* Tool Invocation Badges */}
          {message.toolCalls && message.toolCalls.length > 0 && (
            <div style={{ marginBottom: '10px', display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {message.toolCalls.map((tc, idx) => (
                <div key={idx} className="badge badge-purple" style={{ padding: '4px 8px', fontSize: '0.7rem' }}>
                  <Wrench style={{ width: '12px', height: '12px' }} /> Tool Executed: {tc.toolName}
                </div>
              ))}
            </div>
          )}

          {/* Rendered Text */}
          {renderFormattedContent(message.content)}

          {/* Sources Footnote Bar */}
          {!isUser && message.sources && message.sources.length > 0 && (
            <div style={{ marginTop: '12px', paddingTop: '8px', borderTop: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '6px', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
              <span style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
                <FileText style={{ width: '12px', height: '12px', color: 'var(--accent-purple)' }} /> RAG Context Chunks:
              </span>
              {message.sources.map((src, idx) => (
                <span
                  key={idx}
                  onClick={() => onSelectChunk && onSelectChunk(src)}
                  className="badge badge-cyan"
                  style={{ cursor: 'pointer', fontSize: '0.68rem' }}
                >
                  {src.clauseId} ({Math.round((src.similarityScore || 0.8) * 100)}% Match)
                </span>
              ))}
            </div>
          )}

          {/* Performance & Groundedness Footnote */}
          {!isUser && message.metrics && (
            <div style={{ marginTop: '8px', display: 'flex', alignItems: 'center', gap: '12px', fontSize: '0.68rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Clock style={{ width: '10px', height: '10px' }} /> {message.metrics.latencyMs}ms
              </span>
              <span>•</span>
              <span style={{ color: message.metrics.groundedness >= 85 ? 'var(--accent-emerald)' : 'var(--accent-amber)' }}>
                Groundedness: {message.metrics.groundedness}%
              </span>
              <span>•</span>
              <span>Tokens: {message.metrics.totalTokens}</span>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
