import React from 'react';
import ReactDOM from 'react-dom/client';
import BurnAwayBoard from './BurnAwayBoard.jsx';
import './index.css';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div
          style={{
            padding: 20,
            fontFamily: 'monospace',
            color: '#991b1b',
            background: '#fef2f2',
            minHeight: '100vh',
          }}
        >
          <h2 style={{ fontSize: 16, fontWeight: 'bold', marginBottom: 8 }}>
            Draw Board Runtime Error
          </h2>
          <pre style={{ whiteSpace: 'pre-wrap', fontSize: 12 }}>
            {String(this.state.error?.stack || this.state.error?.message || this.state.error)}
          </pre>
        </div>
      );
    }
    return this.props.children;
  }
}

window.addEventListener('error', (e) => {
  const root = document.getElementById('root');
  if (root && !root.innerHTML.trim()) {
    root.innerHTML = `<pre style="padding:20px;color:#991b1b;background:#fef2f2;white-space:pre-wrap;font-family:monospace;">Runtime Error: ${e.message}\n${e.filename}:${e.lineno}</pre>`;
  }
});

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <BurnAwayBoard />
    </ErrorBoundary>
  </React.StrictMode>
);
