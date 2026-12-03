import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { initAuth } from './lib/auth'
import { loadToday } from './lib/today'
import { loadCatalog } from './tools/registry'

initAuth()
loadToday().catch(() => undefined)

const root = createRoot(document.getElementById('root')!)

function start() {
  root.render(<div className="page"><p className="muted" style={{ textAlign: 'center', marginTop: 48 }}>Đang tải…</p></div>)
  loadCatalog()
    .then(() => root.render(<StrictMode><App /></StrictMode>))
    .catch((e: Error) =>
      root.render(
        <div className="page" style={{ textAlign: 'center', marginTop: 48 }}>
          <p>{e.message}</p>
          <button type="button" className="btn" onClick={start}>Thử lại</button>
        </div>,
      ),
    )
}

start()
