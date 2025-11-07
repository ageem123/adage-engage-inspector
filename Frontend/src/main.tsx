import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

/**
 * Application entry point.
 * Mounts the root App component to the DOM.
 * Only initializes if not already mounted to prevent duplicate React instances.
 *
 * The inspector looks for an element with data-adage-engage-inspector attribute
 * to mount the React application.
 */
const rootElement = document.querySelector('[data-adage-engage-inspector]');

if (rootElement && !rootElement.hasAttribute('data-umbraco-engage-inspector-initialized')) {
  // Mark as initialized to prevent duplicate mounting
  rootElement.setAttribute('data-umbraco-engage-inspector-initialized', 'true');

  ReactDOM.createRoot(rootElement).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
}
