import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './posthog'
import './clarity'
import './index.css'
import './animations/animations.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
