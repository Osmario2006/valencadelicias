import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './index.css'
import App from './App'

const raiz = document.getElementById('root')!
const pagina = (
  <StrictMode>
    <App />
  </StrictMode>
)
// Publicado, o HTML já vem preenchido; em desenvolvimento, vem vazio.
if (raiz.firstElementChild) hydrateRoot(raiz, pagina)
else createRoot(raiz).render(pagina)
