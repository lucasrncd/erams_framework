import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { checkBackendHealth, sendEchoMessage } from '../services/api';
import '../css/ConnectionTest.css';

/**
 * ConnectionTest Component
 * Interactive end-to-end diagnostic harness for verifying
 * React (Vite, port 5173) ↔ Express (Node.js, port 5000) connectivity.
 */
export default function ConnectionTest() {
  // Connection state: 'idle' | 'checking' | 'connected' | 'disconnected'
  const [connectionStatus, setConnectionStatus] = useState('checking');
  const [overallLatency, setOverallLatency] = useState(null);
  const [lastCheckTime, setLastCheckTime] = useState(null);
  const [errorMessage, setErrorMessage] = useState(null);

  // Health Check Test state
  const [healthLoading, setHealthLoading] = useState(false);
  const [healthResponse, setHealthResponse] = useState(null);
  const [healthStatus, setHealthStatus] = useState(null);
  const [healthLatency, setHealthLatency] = useState(null);

  // Echo Test state
  const [echoMessage, setEchoMessage] = useState('Hello from React (Vite)!');
  const [echoSender, setEchoSender] = useState('React Frontend (Port 5173)');
  const [echoLoading, setEchoLoading] = useState(false);
  const [echoResponse, setEchoResponse] = useState(null);
  const [echoStatus, setEchoStatus] = useState(null);
  const [echoLatency, setEchoLatency] = useState(null);

  // Diagnostic Console Logs
  const [logs, setLogs] = useState(() => [
    {
      id: 1,
      timestamp: new Date().toLocaleTimeString(),
      tag: 'SYSTEM',
      message: 'Diagnostic harness initialized. Testing Express connection on port 5000...',
    },
  ]);
  const [isConsoleCollapsed, setIsConsoleCollapsed] = useState(false);
  const [copied, setCopied] = useState(false);
  const consoleBottomRef = useRef(null);

  // Helper to append log entries
  const addLog = (tag, message) => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs((prev) => [...prev, { id: Date.now() + Math.random(), timestamp, tag, message }]);
  };

  // Auto-scroll console
  useEffect(() => {
    if (consoleBottomRef.current) {
      consoleBottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs]);

  // Execute health ping
  const handlePingHealth = async (isInitial = false) => {
    setHealthLoading(true);
    if (!isInitial) {
      addLog('GET', '/api/health -> Sending request...');
    }

    try {
      const res = await checkBackendHealth();
      setHealthResponse(res.data);
      setHealthStatus(res.status);
      setHealthLatency(res.latencyMs);

      setConnectionStatus('connected');
      setOverallLatency(res.latencyMs);
      setLastCheckTime(new Date().toLocaleTimeString());
      setErrorMessage(null);

      addLog('GET', `/api/health -> ${res.status} OK (${res.latencyMs}ms) Server: "${res.data.server}"`);
    } catch (err) {
      const status = err.status || 0;
      setHealthResponse(err.data || { error: err.message });
      setHealthStatus(status);
      setHealthLatency(null);

      setConnectionStatus('disconnected');
      setErrorMessage(err.message);
      setLastCheckTime(new Date().toLocaleTimeString());

      addLog('ERROR', `/api/health -> Failed: ${err.message}`);
    } finally {
      setHealthLoading(false);
    }
  };

  // Auto-ping on initial load
  useEffect(() => {
    let isMounted = true;
    (async () => {
      try {
        const res = await checkBackendHealth();
        if (!isMounted) return;
        setHealthResponse(res.data);
        setHealthStatus(res.status);
        setHealthLatency(res.latencyMs);
        setConnectionStatus('connected');
        setOverallLatency(res.latencyMs);
        setLastCheckTime(new Date().toLocaleTimeString());
        setErrorMessage(null);
        addLog('GET', `/api/health -> ${res.status} OK (${res.latencyMs}ms) Server: "${res.data.server}"`);
      } catch (err) {
        if (!isMounted) return;
        const status = err.status || 0;
        setHealthResponse(err.data || { error: err.message });
        setHealthStatus(status);
        setHealthLatency(null);
        setConnectionStatus('disconnected');
        setErrorMessage(err.message);
        setLastCheckTime(new Date().toLocaleTimeString());
        addLog('ERROR', `/api/health -> Initial check failed: ${err.message}`);
      }
    })();

    return () => {
      isMounted = false;
    };
  }, []);

  // Execute echo POST test
  const handleSendEcho = async (e) => {
    if (e) e.preventDefault();
    setEchoLoading(true);
    addLog('POST', `/api/test-echo -> Sent: "${echoMessage}" from "${echoSender}"`);

    try {
      const res = await sendEchoMessage(echoMessage, echoSender);
      setEchoResponse(res.data);
      setEchoStatus(res.status);
      setEchoLatency(res.latencyMs);

      addLog('POST', `/api/test-echo -> ${res.status} OK (${res.latencyMs}ms) - Payload parsed & echoed back`);
    } catch (err) {
      const status = err.status || 0;
      setEchoResponse(err.data || { error: err.message });
      setEchoStatus(status);
      setEchoLatency(null);

      addLog('ERROR', `/api/test-echo -> Failed (${status}): ${err.message}`);
    } finally {
      setEchoLoading(false);
    }
  };

  // Test empty payload to demonstrate 400 Bad Request error handling
  const handleSendEmptyPayload = async () => {
    setEchoLoading(true);
    addLog('POST', '/api/test-echo -> Sending intentionally empty payload {}...');

    try {
      const res = await fetch('/api/test-echo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      const data = await res.json();
      setEchoResponse(data);
      setEchoStatus(res.status);

      if (!res.ok) {
        addLog('POST', `/api/test-echo -> ${res.status} Bad Request (Expected): "${data.error}"`);
      } else {
        addLog('POST', `/api/test-echo -> ${res.status} OK`);
      }
    } catch (err) {
      addLog('ERROR', `/api/test-echo -> Network failure: ${err.message}`);
    } finally {
      setEchoLoading(false);
    }
  };

  const handleClearLogs = () => {
    setLogs([]);
  };

  const handleCopyLogs = () => {
    const text = logs
      .map((l) => `[${l.timestamp}] [${l.tag}] ${l.message}`)
      .join('\n');
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="conn-page">
      <div className="conn-container">
        {/* Navigation Bar */}
        <div className="conn-top-bar">
          <Link to="/login" className="conn-back-link">
            ← Back to Login
          </Link>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <Link to="/register" className="conn-back-link">
              Go to Register →
            </Link>
          </div>
        </div>

        {/* Header & Status Banner */}
        <div className="conn-header-card">
          <div className="conn-title-group">
            <h1>
              <span>⚡</span> Frontend ↔ Backend Connectivity Test
            </h1>
            <p>
              Live diagnostic dashboard testing HTTP communication, CORS, and JSON parsing.
            </p>
          </div>

          <div className="conn-badge-wrapper">
            {connectionStatus === 'connected' && (
              <div className="conn-badge connected">
                <span className="conn-dot" />
                <span>Connected to Backend (Port 5000)</span>
                {overallLatency !== null && <span>· {overallLatency}ms</span>}
              </div>
            )}

            {connectionStatus === 'disconnected' && (
              <div className="conn-badge disconnected">
                <span className="conn-dot" />
                <span>Disconnected</span>
              </div>
            )}

            {connectionStatus === 'checking' && (
              <div className="conn-badge checking">
                <span className="conn-dot" />
                <span>Checking Connection...</span>
              </div>
            )}

            {lastCheckTime && (
              <span className="conn-sub-status">Last checked: {lastCheckTime}</span>
            )}
          </div>
        </div>

        {/* Troubleshooting Alert when Disconnected */}
        {connectionStatus === 'disconnected' && (
          <div className="conn-alert conn-alert-error">
            <span className="conn-alert-icon">⚠️</span>
            <div className="conn-alert-content">
              <div className="conn-alert-title">Cannot Connect to Express Backend</div>
              <div>{errorMessage || 'The backend server did not respond.'}</div>
              <ul className="conn-alert-tips">
                <li>
                  Make sure <code>npm run dev</code> is running in the <code>/backend</code> terminal.
                </li>
                <li>
                  Verify backend is listening on <code>http://localhost:5000</code>.
                </li>
                <li>
                  Ensure the Vite development proxy is active in <code>frontend/vite.config.js</code>.
                </li>
              </ul>
            </div>
            <button
              onClick={() => handlePingHealth()}
              disabled={healthLoading}
              className="conn-btn conn-btn-secondary"
              style={{ alignSelf: 'center' }}
            >
              Retry Connection
            </button>
          </div>
        )}

        {/* Grid for Tests */}
        <div className="conn-grid">
          {/* Test 1: Health Check (GET) */}
          <div className="conn-card">
            <div className="conn-card-header">
              <div>
                <h2>Test 1: Health Check</h2>
                <p>Verifies GET route, CORS headers & Express responsiveness</p>
              </div>
              <span className="conn-method-tag get">GET /api/health</span>
            </div>

            <p style={{ margin: 0, fontSize: '0.875rem', color: '#555555' }}>
              Pings the Express health endpoint via the Vite development proxy (<code>/api/health</code> → <code>http://localhost:5000/api/health</code>).
            </p>

            <button
              onClick={() => handlePingHealth()}
              disabled={healthLoading}
              className="conn-btn"
            >
              {healthLoading ? (
                <>
                  <span className="conn-spinner" />
                  <span>Pinging Server...</span>
                </>
              ) : (
                <>
                  <span>📡</span>
                  <span>Ping Health Endpoint</span>
                </>
              )}
            </button>

            {/* Response Preview */}
            <div className="conn-response-box">
              <div className="conn-response-meta">
                <span>Response Data:</span>
                {healthStatus !== null && (
                  <span
                    className={`conn-status-pill ${
                      healthStatus === 200 ? 'ok' : 'err'
                    }`}
                  >
                    {healthStatus === 200 ? `HTTP 200 OK (${healthLatency}ms)` : `HTTP ${healthStatus}`}
                  </span>
                )}
              </div>
              <pre className="conn-json-preview">
                {healthResponse
                  ? JSON.stringify(healthResponse, null, 2)
                  : '// Click "Ping Health Endpoint" to view response'}
              </pre>
            </div>
          </div>

          {/* Test 2: Payload Echo (POST) */}
          <div className="conn-card">
            <div className="conn-card-header">
              <div>
                <h2>Test 2: Payload Echo</h2>
                <p>Verifies POST communication & Express JSON body parsing</p>
              </div>
              <span className="conn-method-tag post">POST /api/test-echo</span>
            </div>

            <form onSubmit={handleSendEcho} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
              <div className="conn-form-group">
                <label className="conn-label">Message Payload</label>
                <input
                  type="text"
                  className="conn-input"
                  value={echoMessage}
                  onChange={(e) => setEchoMessage(e.target.value)}
                  placeholder="Type a message to send to Express..."
                />
              </div>

              <div className="conn-form-group">
                <label className="conn-label">Sender Identity</label>
                <input
                  type="text"
                  className="conn-input"
                  value={echoSender}
                  onChange={(e) => setEchoSender(e.target.value)}
                  placeholder="Sender (e.g. React Frontend)"
                />
              </div>

              <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                <button
                  type="submit"
                  disabled={echoLoading}
                  className="conn-btn"
                  style={{ flex: 1 }}
                >
                  {echoLoading ? (
                    <>
                      <span className="conn-spinner" />
                      <span>Sending...</span>
                    </>
                  ) : (
                    <>
                      <span>📤</span>
                      <span>Send POST Payload</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleSendEmptyPayload}
                  disabled={echoLoading}
                  className="conn-btn conn-btn-secondary"
                  title="Sends {} to test 400 Bad Request handling"
                >
                  Test 400 Validation
                </button>
              </div>
            </form>

            {/* Response Preview */}
            <div className="conn-response-box">
              <div className="conn-response-meta">
                <span>Echo Response:</span>
                {echoStatus !== null && (
                  <span
                    className={`conn-status-pill ${
                      echoStatus === 200 ? 'ok' : 'err'
                    }`}
                  >
                    {echoStatus === 200 ? `HTTP 200 OK (${echoLatency}ms)` : `HTTP ${echoStatus}`}
                  </span>
                )}
              </div>
              <pre className="conn-json-preview">
                {echoResponse
                  ? JSON.stringify(echoResponse, null, 2)
                  : '// Send a message above to see Express parse and return it'}
              </pre>
            </div>
          </div>
        </div>

        {/* Raw Diagnostic Console */}
        <div className="conn-console-card">
          <div className="conn-console-header">
            <div className="conn-console-title">
              <div className="conn-console-dots">
                <span className="conn-console-dot red" />
                <span className="conn-console-dot yellow" />
                <span className="conn-console-dot green" />
              </div>
              <span>DIAGNOSTIC TERMINAL LOGS ({logs.length})</span>
            </div>

            <div className="conn-console-actions">
              <button
                type="button"
                onClick={handleCopyLogs}
                disabled={logs.length === 0}
                className="conn-console-btn"
              >
                {copied ? '✓ Copied' : 'Copy Logs'}
              </button>
              <button
                type="button"
                onClick={handleClearLogs}
                disabled={logs.length === 0}
                className="conn-console-btn"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={() => setIsConsoleCollapsed(!isConsoleCollapsed)}
                className="conn-console-btn"
              >
                {isConsoleCollapsed ? 'Expand ▲' : 'Collapse ▼'}
              </button>
            </div>
          </div>

          {!isConsoleCollapsed && (
            <div className="conn-console-body">
              {logs.length === 0 ? (
                <div className="conn-console-empty">No logs recorded yet. Run a test to view live HTTP traffic.</div>
              ) : (
                logs.map((log) => (
                  <div key={log.id} className="conn-console-line">
                    <span className="conn-console-time">[{log.timestamp}]</span>
                    <span
                      className={`conn-console-tag ${
                        log.tag === 'GET'
                          ? 'get'
                          : log.tag === 'POST'
                          ? 'post'
                          : log.tag === 'ERROR'
                          ? 'error'
                          : 'system'
                      }`}
                    >
                      {log.tag}
                    </span>
                    <span className="conn-console-msg">{log.message}</span>
                  </div>
                ))
              )}
              <div ref={consoleBottomRef} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
