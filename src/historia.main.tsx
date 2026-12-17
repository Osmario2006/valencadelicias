import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './index.css'
import PaginaHistoria from './PaginaHistoria'

const raiz = document.getElementById('root')!
const pagina = (
  <StrictMode>
    <PaginaHistoria />
  </StrictMode>
)
// Publicado, o HTML já vem preenchido; em desenvolvimento, vem vazio.
if (raiz.firstElementChild) hydrateRoot(raiz, pagina)
else createRoot(raiz).render(pagina)
