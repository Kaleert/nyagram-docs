import React from 'react'
import { BrowserRouter } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import ErrorBoundary from './ErrorBoundary'
import { SettingsProvider } from './context/SettingsContext'
import './index.css'

const isRust = /^\/rust(?:\/|$)/.test(window.location.pathname)
document.documentElement.dataset.edition = isRust ? 'rust' : 'java'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <SettingsProvider>
        <HelmetProvider>
          <BrowserRouter basename={isRust ? '/rust' : '/'}>
            <App isRust={isRust} />
          </BrowserRouter>
        </HelmetProvider>
      </SettingsProvider>
    </ErrorBoundary>
  </React.StrictMode>,
)
