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
  if (root && !root.firstElementChild && !root.textContent.trim()) {
    const pre = document.createElement('pre');
    pre.style.padding = '20px';
    pre.style.color = '#991b1b';
    pre.style.background = '#fef2f2';
    pre.style.whiteSpace = 'pre-wrap';
    pre.style.fontFamily = 'monospace';
    const message = e?.message || 'Unknown runtime error';
    const location = e?.filename ? `\n${e.filename}:${e.lineno ?? 0}` : '';
    pre.textContent = `Runtime Error: ${message}${location}`;
    root.replaceChildren(pre);
  }
});

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <BurnAwayBoard />
    </ErrorBoundary>
  </React.StrictMode>
);
