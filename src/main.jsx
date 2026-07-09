import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { ThemeProvider } from './context/ThemeContext'
import App from './App'
import './index.css'

// NOTE: We intentionally do NOT wrap the app in <React.StrictMode>.
// StrictMode double-invokes mount effects in development, which breaks
// Tiptap/ProseMirror's event handling — clicking the editor fails to focus it
// and you can't type. This is a known dev-only interaction; removing StrictMode
// has no effect on the production build.
ReactDOM.createRoot(document.getElementById('root')).render(
  <ThemeProvider>
    <AuthProvider>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </AuthProvider>
  </ThemeProvider>
)
