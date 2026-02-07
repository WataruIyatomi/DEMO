import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

// Double defense against white screen of death
window.onerror = function(message, source, lineno, colno, error) {
  const root = document.getElementById('root');
  if (root) {
    root.innerHTML = `
      <div style="padding: 20px; color: #ef4444; font-family: sans-serif;">
        <h1>Application Error</h1>
        <p>Something went wrong initializing the application.</p>
        <pre style="background: #f3f4f6; padding: 10px; border-radius: 4px; overflow: auto;">
          ${message} at ${source}:${lineno}:${colno}
        </pre>
      </div>
    `;
  }
  console.error("Global Error Caught:", error);
};

document.addEventListener('DOMContentLoaded', () => {
  try {
    const rootElement = document.getElementById('root');
    if (!rootElement) {
      throw new Error("Could not find root element to mount to");
    }

    const root = ReactDOM.createRoot(rootElement);
    root.render(
      <React.StrictMode>
        <App />
      </React.StrictMode>
    );
  } catch (error) {
    console.error("Mounting Error:", error);
    const rootElement = document.getElementById('root');
    if (rootElement) {
      rootElement.innerHTML = `
        <div style="padding: 20px; color: #ef4444;">
          <h2>Critical Startup Error</h2>
          <p>${error instanceof Error ? error.message : String(error)}</p>
        </div>
      `;
    }
  }
});