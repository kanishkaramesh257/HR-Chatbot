import React, { useState } from 'react';
import { Wrench, Play, CheckCircle2, AlertCircle, Terminal, FileCode, History } from 'lucide-react';
import { toolEngine } from '../services/toolEngine';
import { INITIAL_EMPLOYEES } from '../data/employeeDb';

export function ToolHub({ activeEmployee }) {
  const tools = toolEngine.getAvailableTools();
  const [selectedTool, setSelectedTool] = useState(tools[0]);
  const [employeeId, setEmployeeId] = useState(activeEmployee.id);
  const [toolInputs, setToolInputs] = useState({
    leave_type: "PTO",
    start_date: "2026-09-01",
    end_date: "2026-09-05",
    reason: "Vacation",
    course_cost: "600",
    category: "Course/Conference",
    issue_type: "Hardware Request",
    urgency: "Medium",
    description: "MacBook dual USB-C dock replacement",
    query: "maternity parental leave duration"
  });

  const [lastResult, setLastResult] = useState(null);
  const [logs, setLogs] = useState(toolEngine.executionLogs);

  const handleRunTool = (e) => {
    e.preventDefault();
    let res = null;

    if (selectedTool.name === "check_leave_balance") {
      res = toolEngine.checkLeaveBalance({ employee_id: employeeId, leave_type: toolInputs.leave_type });
    } else if (selectedTool.name === "submit_leave_request") {
      res = toolEngine.submitLeaveRequest({
        employee_id: employeeId,
        start_date: toolInputs.start_date,
        end_date: toolInputs.end_date,
        leave_type: toolInputs.leave_type,
        reason: toolInputs.reason
      });
    } else if (selectedTool.name === "calculate_learning_stipend") {
      res = toolEngine.calculateLearningStipend({
        employee_id: employeeId,
        course_cost: parseFloat(toolInputs.course_cost),
        category: toolInputs.category
      });
    } else if (selectedTool.name === "create_it_ticket") {
      res = toolEngine.createITTicket({
        employee_id: employeeId,
        issue_type: toolInputs.issue_type,
        urgency: toolInputs.urgency,
        description: toolInputs.description
      });
    } else if (selectedTool.name === "search_policy_documents") {
      res = toolEngine.searchPolicyDocs({ query: toolInputs.query });
    }

    setLastResult(res);
    setLogs([...toolEngine.executionLogs]);
  };

  return (
    <div style={{ flex: 1, display: 'flex', height: 'calc(100vh - 65px)', overflow: 'hidden' }}>
      
      {/* Left Tools Selector */}
      <div style={{ width: '340px', borderRight: '1px solid var(--border-color)', padding: '20px', background: 'var(--bg-card-hover)', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <h2 style={{ fontSize: '1rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-cyan)' }}>
          <Wrench style={{ width: '18px', height: '18px' }} /> HR Function Calling Catalog
        </h2>
        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          Select an external HR tool to test parameter schemas and view structured JSON responses.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {tools.map(tool => (
            <div
              key={tool.name}
              onClick={() => setSelectedTool(tool)}
              className="glass-card"
              style={{
                padding: '12px 14px',
                cursor: 'pointer',
                border: selectedTool.name === tool.name ? '1px solid var(--border-glow)' : '1px solid var(--border-color)',
                background: selectedTool.name === tool.name ? '#e0f2fe' : 'var(--bg-card-hover)'
              }}
            >
              <div style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-mono)', marginBottom: '4px' }}>
                {tool.name}()
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                {tool.description}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main Sandbox Workspace */}
      <div style={{ flex: 1, padding: '30px 40px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '24px' }}>
        
        {/* Form Container */}
        <div className="glass-panel" style={{ padding: '24px', borderRadius: '16px', border: '1px solid var(--border-color)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
            <div>
              <span className="badge badge-cyan" style={{ marginBottom: '4px' }}>Tool Sandbox</span>
              <h2 style={{ fontSize: '1.3rem', fontWeight: 800, fontFamily: 'var(--font-mono)' }}>
                {selectedTool.name}()
              </h2>
            </div>
            <button onClick={handleRunTool} className="btn-primary">
              <Play style={{ width: '16px', height: '16px' }} /> Execute Function
            </button>
          </div>

          <form onSubmit={handleRunTool} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Target Employee</label>
              <select
                value={employeeId}
                onChange={(e) => setEmployeeId(e.target.value)}
                style={{ width: '100%', background: '#ffffff', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '8px 12px', color: 'var(--text-primary)', outline: 'none' }}
              >
                {INITIAL_EMPLOYEES.map(emp => (
                  <option key={emp.id} value={emp.id}>{emp.name} ({emp.id})</option>
                ))}
              </select>
            </div>

            {selectedTool.name === "check_leave_balance" && (
              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Leave Type</label>
                <select
                  value={toolInputs.leave_type}
                  onChange={(e) => setToolInputs({ ...toolInputs, leave_type: e.target.value })}
                  style={{ width: '100%', background: '#ffffff', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '8px 12px', color: 'var(--text-primary)', outline: 'none' }}
                >
                  <option value="PTO">PTO (Annual Paid Time Off)</option>
                  <option value="Sick">Sick Leave</option>
                </select>
              </div>
            )}

            {selectedTool.name === "submit_leave_request" && (
              <>
                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Start Date</label>
                  <input type="date" value={toolInputs.start_date} onChange={(e) => setToolInputs({ ...toolInputs, start_date: e.target.value })} style={{ width: '100%', background: '#ffffff', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '8px 12px', color: 'var(--text-primary)' }} />
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>End Date</label>
                  <input type="date" value={toolInputs.end_date} onChange={(e) => setToolInputs({ ...toolInputs, end_date: e.target.value })} style={{ width: '100%', background: '#ffffff', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '8px 12px', color: 'var(--text-primary)' }} />
                </div>
              </>
            )}

            {selectedTool.name === "calculate_learning_stipend" && (
              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Course / Exam Cost ($USD)</label>
                <input type="number" value={toolInputs.course_cost} onChange={(e) => setToolInputs({ ...toolInputs, course_cost: e.target.value })} style={{ width: '100%', background: '#ffffff', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '8px 12px', color: 'var(--text-primary)' }} />
              </div>
            )}

            {selectedTool.name === "create_it_ticket" && (
              <div style={{ gridColumn: 'span 2' }}>
                <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Issue Description</label>
                <input type="text" value={toolInputs.description} onChange={(e) => setToolInputs({ ...toolInputs, description: e.target.value })} style={{ width: '100%', background: '#ffffff', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '8px 12px', color: 'var(--text-primary)' }} />
              </div>
            )}

            {selectedTool.name === "search_policy_documents" && (
              <div style={{ gridColumn: 'span 2' }}>
                <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>RAG Query String</label>
                <input type="text" value={toolInputs.query} onChange={(e) => setToolInputs({ ...toolInputs, query: e.target.value })} style={{ width: '100%', background: '#ffffff', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '8px 12px', color: 'var(--text-primary)' }} />
              </div>
            )}
          </form>
        </div>

        {/* Live Result JSON Viewer */}
        {lastResult && (
          <div className="glass-panel" style={{ padding: '20px', borderRadius: '16px', border: '1px solid var(--border-glow)' }}>
            <h3 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--accent-emerald)', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <CheckCircle2 style={{ width: '16px', height: '16px' }} /> Structured Output Result JSON
            </h3>
            <pre style={{ background: '#f8fafc', padding: '16px', borderRadius: '12px', fontFamily: 'var(--font-mono)', fontSize: '0.82rem', color: 'var(--accent-emerald)', overflowX: 'auto', border: '1px solid var(--border-color)' }}>
              {JSON.stringify(lastResult, null, 2)}
            </pre>
          </div>
        )}

        {/* Audit Log */}
        <div>
          <h3 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)' }}>
            <History style={{ width: '16px', height: '16px' }} /> Execution History Audit Trail
          </h3>
          <div style={{ background: '#ffffff', borderRadius: '12px', border: '1px solid var(--border-color)', overflow: 'hidden', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.8rem' }}>
              <thead>
                <tr style={{ background: '#f8fafc', color: 'var(--text-muted)' }}>
                  <th style={{ padding: '10px 14px' }}>Time</th>
                  <th style={{ padding: '10px 14px' }}>Tool Invoked</th>
                  <th style={{ padding: '10px 14px' }}>Parameters</th>
                  <th style={{ padding: '10px 14px' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log, idx) => (
                  <tr key={idx} style={{ borderTop: '1px solid var(--border-color)' }}>
                    <td style={{ padding: '10px 14px', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>{log.timestamp}</td>
                    <td style={{ padding: '10px 14px', fontWeight: 600, color: 'var(--accent-purple)' }}>{log.toolName}</td>
                    <td style={{ padding: '10px 14px', fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)' }}>{JSON.stringify(log.inputParams)}</td>
                    <td style={{ padding: '10px 14px' }}>
                      <span className="badge badge-emerald">SUCCESS</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>

    </div>
  );
}
