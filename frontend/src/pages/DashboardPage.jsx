import { useEffect, useState } from "react";
import { fetchDashboard, uploadLogFile } from "../api";

const emptyAnalysis = null;

const formatPercent = (value) => `${Number(value || 0).toFixed(2)}%`;

const getHealthTone = (analysis) => {
  if (!analysis) {
    return {
      label: "Waiting for analysis",
      toneClass: "text-slate-600",
      chipClass: "bg-slate-100 text-slate-700 border border-slate-200"
    };
  }

  if (analysis.anomalyDetected) {
    return {
      label: "Critical attention needed",
      toneClass: "text-rose-600",
      chipClass: "bg-rose-50 text-rose-700 border border-rose-200"
    };
  }

  if (analysis.errorCount > 0 || analysis.warningCount > 0) {
    return {
      label: "Stable with warnings",
      toneClass: "text-amber-600",
      chipClass: "bg-amber-50 text-amber-700 border border-amber-200"
    };
  }

  return {
    label: "Healthy and stable",
    toneClass: "text-emerald-600",
    chipClass: "bg-emerald-50 text-emerald-700 border border-emerald-200"
  };
};

const getInsightItems = (analysis) => {
  if (!analysis) {
    return [];
  }

  return [
    {
      title: "Risk Level",
      value: analysis.anomalyDetected ? "High" : analysis.errorCount > 0 ? "Moderate" : "Low"
    },
    {
      title: "Entries Reviewed",
      value: `${analysis.totalEntries} lines`
    },
    {
      title: "Primary Signal",
      value: analysis.mostFrequentError
    }
  ];
};

const getSignals = (analysis) => {
  if (!analysis) {
    return [];
  }

  return [
    {
      title: "Monitoring Score",
      value: `${Math.max(100 - Math.round(analysis.errorRate || 0), 0)}/100`,
      theme: "signal-card signal-card-cyan"
    },
    {
      title: "Warning Pressure",
      value: analysis.warningCount > 0 ? `${analysis.warningCount} alerts` : "Quiet",
      theme: "signal-card signal-card-amber"
    },
    {
      title: "Error Burst",
      value: analysis.errorCount > 0 ? `${analysis.errorCount} errors` : "No burst",
      theme: "signal-card signal-card-rose"
    },
    {
      title: "Analyzer Verdict",
      value: analysis.anomalyDetected ? "Investigate now" : "Operating normally",
      theme: "signal-card signal-card-emerald"
    }
  ];
};

function DashboardPage({ token, user, onLogout }) {
  const [analysis, setAnalysis] = useState(emptyAnalysis);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadDashboard = async () => {
    setLoading(true);
    setError("");

    const { ok, data } = await fetchDashboard(token);

    if (!ok) {
      setError(data.message || "Failed to fetch dashboard.");
      setLoading(false);
      return;
    }

    setAnalysis(data.analysis);
    setLoading(false);
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleFileUpload = async (event) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    setUploading(true);
    setError("");
    setSuccess("");

    const { ok, data } = await uploadLogFile(token, file);

    if (!ok) {
      setError(data.message || "Upload failed.");
      setUploading(false);
      return;
    }

    setAnalysis(data.analysis);
    setSuccess("Log file uploaded and analyzed successfully.");
    setUploading(false);
    event.target.value = "";
  };

  const healthTone = getHealthTone(analysis);
  const insightItems = getInsightItems(analysis);
  const signals = getSignals(analysis);
  const errorBarWidth = analysis ? `${Math.min(analysis.errorRate || 0, 100)}%` : "0%";
  const warningRate = analysis?.totalEntries
    ? ((analysis.warningCount / analysis.totalEntries) * 100).toFixed(2)
    : "0.00";
  const successRate = analysis?.totalEntries
    ? (((analysis.totalEntries - analysis.errorCount) / analysis.totalEntries) * 100).toFixed(2)
    : "100.00";

  return (
    <div className="dashboard-page">
      <section className="dashboard-hero">
        <div className="hero-copy">
          <span className="badge">Secure Dashboard</span>
          <h1 className="bg-gradient-to-r from-sky-700 via-cyan-500 to-emerald-500 bg-clip-text text-transparent">
            Smart AI Log Analyzer
          </h1>
          <p className="hero-subtitle">
            Welcome back, {user?.name || "User"}. Review system health, upload fresh logs, and detect
            reliability issues from one polished command center.
          </p>

          <div className="hero-highlights">
            <div className={`status-chip ${healthTone.chipClass}`}>{healthTone.label}</div>
            <div className="hero-meta">
              <span>Latest file:</span>
              <strong>{analysis?.fileName || "No upload yet"}</strong>
            </div>
          </div>
        </div>

        <div className="hero-actions-card">
          <div className="hero-actions-card-inner">
            <p className="eyebrow">Quick Actions</p>
            <h2>Upload and inspect your newest server log</h2>
            <p className="muted">
              Supported format: plain `.txt` log files with INFO, WARNING, and ERROR entries.
            </p>

            <div className="header-actions">
              <label className="upload-button">
                {uploading ? "Uploading..." : "Upload .txt Log"}
                <input type="file" accept=".txt" onChange={handleFileUpload} disabled={uploading} />
              </label>
              <button className="secondary-button" onClick={onLogout}>
                Logout
              </button>
            </div>
          </div>
        </div>
      </section>

      {error ? <div className="alert error">{error}</div> : null}
      {success ? <div className="alert success">{success}</div> : null}

      {loading ? (
        <div className="empty-state">Loading dashboard...</div>
      ) : analysis ? (
        <>
          <section className="overview-panel">
            <div className="overview-text">
              <p className="eyebrow">System Overview</p>
              <h2 className={healthTone.toneClass}>Current system status: {healthTone.label}</h2>
              <p className="muted">
                {analysis.suggestion} This summary updates every time a new file is analyzed.
              </p>
            </div>

            <div className="insight-strip">
              {insightItems.map((item) => (
                <div key={item.title} className="insight-pill">
                  <span>{item.title}</span>
                  <strong>{item.value}</strong>
                </div>
              ))}
            </div>
          </section>

          <section className="signal-grid">
            {signals.map((signal) => (
              <div key={signal.title} className={signal.theme}>
                <span>{signal.title}</span>
                <strong>{signal.value}</strong>
              </div>
            ))}
          </section>

          <section className="card-grid">
            <div className="metric-card featured-metric">
              <span>Total Logs</span>
              <strong>{analysis.totalEntries}</strong>
              <small>Processed entries in the latest upload</small>
            </div>
            <div className="metric-card">
              <span>Errors</span>
              <strong>{analysis.errorCount}</strong>
              <small>Detected ERROR-level lines</small>
            </div>
            <div className="metric-card">
              <span>Warnings</span>
              <strong>{analysis.warningCount}</strong>
              <small>Detected WARNING-level lines</small>
            </div>
            <div className="metric-card">
              <span>Anomaly Status</span>
              <strong className={analysis.anomalyDetected ? "danger-text" : "safe-text"}>
                {analysis.anomalyDetected ? "Detected" : "Normal"}
              </strong>
              <small>{formatPercent(analysis.errorRate)} error rate</small>
            </div>
          </section>

          <section className="health-grid">
            <div className="detail-card detail-card-hero">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">Reliability Snapshot</p>
                  <h3>Error and warning distribution</h3>
                </div>
              </div>

              <div className="progress-group">
                <div className="progress-row">
                  <div className="progress-label">
                    <span>Error Rate</span>
                    <strong>{formatPercent(analysis.errorRate)}</strong>
                  </div>
                  <div className="progress-track">
                    <div className="progress-fill progress-fill-danger" style={{ width: errorBarWidth }} />
                  </div>
                </div>

                <div className="progress-row">
                  <div className="progress-label">
                    <span>Warning Rate</span>
                    <strong>{warningRate}%</strong>
                  </div>
                  <div className="progress-track">
                    <div className="progress-fill progress-fill-warning" style={{ width: `${warningRate}%` }} />
                  </div>
                </div>

                <div className="progress-row">
                  <div className="progress-label">
                    <span>Healthy Entry Rate</span>
                    <strong>{successRate}%</strong>
                  </div>
                  <div className="progress-track">
                    <div className="progress-fill progress-fill-success" style={{ width: `${successRate}%` }} />
                  </div>
                </div>
              </div>
            </div>

            <div className="detail-card color-card color-card-blue">
              <p className="eyebrow">Latest Upload</p>
              <h3>{analysis.fileName}</h3>
              <p className="muted">This file is currently powering the metrics shown on your dashboard.</p>
              <div className="mini-stat-row">
                <div className="mini-stat">
                  <span>File status</span>
                  <strong>Processed</strong>
                </div>
                <div className="mini-stat">
                  <span>Coverage</span>
                  <strong>{analysis.totalEntries} lines</strong>
                </div>
              </div>
            </div>
          </section>

          <section className="details-grid">
            <div className="detail-card large color-card color-card-purple">
              <p className="eyebrow">Frequent Error</p>
              <h3>Most repeated failure signal</h3>
              <p className="detail-copy">{analysis.mostFrequentError}</p>
              <div className="detail-footer-note">Use this as the first place to begin your investigation.</div>
            </div>

            <div className="detail-card large color-card color-card-green">
              <p className="eyebrow">Suggestion</p>
              <h3>Recommended next step</h3>
              <p className="detail-copy">{analysis.suggestion}</p>
              <div className="detail-footer-note">This recommendation is generated from the current error and warning mix.</div>
            </div>

            <div className="detail-card large color-card color-card-orange">
              <p className="eyebrow">Operational Summary</p>
              <h3>Quick read for this upload</h3>
              <div className="summary-grid">
                <div className="summary-box">
                  <span>Errors</span>
                  <strong>{analysis.errorCount}</strong>
                </div>
                <div className="summary-box">
                  <span>Warnings</span>
                  <strong>{analysis.warningCount}</strong>
                </div>
                <div className="summary-box">
                  <span>Error Rate</span>
                  <strong>{formatPercent(analysis.errorRate)}</strong>
                </div>
                <div className="summary-box">
                  <span>Verdict</span>
                  <strong>{analysis.anomalyDetected ? "Watch closely" : "All clear"}</strong>
                </div>
              </div>
            </div>

            <div className="detail-card large full-width">
              <p className="eyebrow">Repeated Patterns</p>
              <h3>Top 3 repeated log lines</h3>
              {analysis.topRepeatedLines?.length ? (
                <div className="pattern-list">
                  {analysis.topRepeatedLines.map((line, index) => (
                    <div key={line} className="pattern-item">
                      <span className="pattern-rank">#{index + 1}</span>
                      <p>{line}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="detail-copy">No repeated log lines available.</p>
              )}
            </div>
          </section>
        </>
      ) : (
        <div className="empty-state">
          <h2>No analysis found yet</h2>
          <p>Upload a `.txt` log file to generate your first dashboard report and unlock system insights.</p>
        </div>
      )}
    </div>
  );
}

export default DashboardPage;
