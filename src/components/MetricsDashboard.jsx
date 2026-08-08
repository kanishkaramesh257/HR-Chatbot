import React, { useState } from 'react';
import { BarChart3, Play, CheckCircle2, XCircle, Clock, Zap, Cpu, Award, RefreshCw } from 'lucide-react';
import { evaluationEngine } from '../services/evaluationEngine';

export function MetricsDashboard() {
  const [aggregate, setAggregate] = useState(evaluationEngine.getAggregateMetrics());
  const [benchmarks, setBenchmarks] = useState(evaluationEngine.benchmarkResults);
  const [isRunningBenchmarks, setIsRunningBenchmarks] = useState(false);

  const handleRunBenchmarks = async () => {
    setIsRunningBenchmarks(true);
    const res = await evaluationEngine.runBenchmarkSuite();
    setBenchmarks(res);
    setAggregate(evaluationEngine.getAggregateMetrics());
    setIsRunningBenchmarks(false);
  };

  return (
    <div style={{ flex: 1, padding: '30px 40px', overflowY: 'auto', background: 'var(--bg-secondary)', height: 'calc(100vh - 65px)' }}>
      
      {/* Title */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
        <div>
          <span className="badge badge-purple" style={{ marginBottom: '6px' }}>Real-time RAG Analytics</span>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--text-primary)' }}>
            Evaluation & Performance Dashboard
          </h1>
        </div>
        <button
          onClick={handleRunBenchmarks}
          disabled={isRunningBenchmarks}
          className="btn-primary"
        >
          <Play style={{ width: '16px', height: '16px' }} />
          {isRunningBenchmarks ? 'Running 6 Test Benchmarks...' : 'Run Automated Benchmark Suite'}
        </button>
      </div>

      {/* Metrics Cards Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '28px' }}>
        
        {/* Groundedness Gauge */}
        <div className="glass-panel" style={{ padding: '20px', borderRadius: '16px', border: '1px solid var(--border-color)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>Groundedness Score</span>
            <Award style={{ width: '18px', height: '18px', color: '#34d399' }} />
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: '#34d399' }}>
            {aggregate.avgGroundedness}%
          </div>
          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '4px' }}>
            Context alignment & anti-hallucination index
          </div>
        </div>

        {/* Context Relevance */}
        <div className="glass-panel" style={{ padding: '20px', borderRadius: '16px', border: '1px solid var(--border-color)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>Context Recall @ K=3</span>
            <BarChart3 style={{ width: '18px', height: '18px', color: '#22d3ee' }} />
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: '#22d3ee' }}>
            {aggregate.avgRelevance}%
          </div>
          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '4px' }}>
            Cosine vector similarity retrieval precision
          </div>
        </div>

        {/* Latency */}
        <div className="glass-panel" style={{ padding: '20px', borderRadius: '16px', border: '1px solid var(--border-color)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>Avg Generation Latency</span>
            <Clock style={{ width: '18px', height: '18px', color: '#a78bfa' }} />
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: '#a78bfa' }}>
            {aggregate.avgLatency} <span style={{ fontSize: '1rem', fontWeight: 600 }}>ms</span>
          </div>
          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '4px' }}>
            End-to-end RAG + LLM execution time
          </div>
        </div>

        {/* Tokens */}
        <div className="glass-panel" style={{ padding: '20px', borderRadius: '16px', border: '1px solid var(--border-color)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>Tokens Consumed</span>
            <Zap style={{ width: '18px', height: '18px', color: '#fbbf24' }} />
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: '#fbbf24' }}>
            {aggregate.totalTokensUsed}
          </div>
          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '4px' }}>
            Prompt context + completion budget
          </div>
        </div>

      </div>

      {/* Benchmark Suite Results Table */}
      <div className="glass-panel" style={{ padding: '24px', borderRadius: '16px', border: '1px solid var(--border-color)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
          <div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>
              Automated RAG Accuracy Benchmark Suite
            </h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Evaluates 6 standardized HR scenarios against vector similarity thresholds and expected policy clauses.
            </p>
          </div>
          {benchmarks && (
            <div className="badge badge-emerald" style={{ padding: '6px 12px', fontSize: '0.85rem' }}>
              Pass Rate: {benchmarks.passRate}% ({benchmarks.passedCount}/{benchmarks.totalTests} Passed)
            </div>
          )}
        </div>

        {benchmarks ? (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.82rem' }}>
              <thead>
                <tr style={{ background: '#f8fafc', color: 'var(--text-muted)' }}>
                  <th style={{ padding: '12px' }}>Test ID</th>
                  <th style={{ padding: '12px' }}>Query Scenario</th>
                  <th style={{ padding: '12px' }}>Expected Clause</th>
                  <th style={{ padding: '12px' }}>Top Retrieved Clause</th>
                  <th style={{ padding: '12px' }}>Cosine Score</th>
                  <th style={{ padding: '12px' }}>Latency</th>
                  <th style={{ padding: '12px' }}>Result</th>
                </tr>
              </thead>
              <tbody>
                {benchmarks.testDetails.map(test => (
                  <tr key={test.id} style={{ borderTop: '1px solid var(--border-color)' }}>
                    <td style={{ padding: '12px', fontFamily: 'var(--font-mono)', fontWeight: 600, color: 'var(--accent-purple)' }}>{test.id}</td>
                    <td style={{ padding: '12px', color: 'var(--text-primary)' }}>{test.query}</td>
                    <td style={{ padding: '12px', fontFamily: 'var(--font-mono)', color: 'var(--accent-cyan)' }}>{test.expectedClause}</td>
                    <td style={{ padding: '12px', fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)' }}>{test.topRetrievedClause}</td>
                    <td style={{ padding: '12px', fontFamily: 'var(--font-mono)', color: '#34d399' }}>{test.topScore}</td>
                    <td style={{ padding: '12px', color: 'var(--text-muted)' }}>{test.retrievalLatency}ms</td>
                    <td style={{ padding: '12px' }}>
                      {test.passed ? (
                        <span className="badge badge-emerald"><CheckCircle2 style={{ width: '12px', height: '12px' }} /> PASSED</span>
                      ) : (
                        <span className="badge badge-amber"><XCircle style={{ width: '12px', height: '12px' }} /> REVIEW</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div style={{ padding: '40px 0', textAlign: 'center', color: 'var(--text-muted)' }}>
            Click "Run Automated Benchmark Suite" to execute instant accuracy verification across all policy domains.
          </div>
        )}
      </div>

    </div>
  );
}
