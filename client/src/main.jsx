import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import {BrowserRouter} from 'react-router-dom'
import { AuthcontextProvider } from './components/context/Authcontext.jsx'
import { SocketContextProvider } from './Context/socketContext.jsx'
import { VisibleChatProvider } from './components/context/VisibleChat.jsx'
createRoot(document.getElementById('root')).render(
  <VisibleChatProvider>

<AuthcontextProvider>
  <SocketContextProvider>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </SocketContextProvider>
</AuthcontextProvider>




  </VisibleChatProvider>




)
