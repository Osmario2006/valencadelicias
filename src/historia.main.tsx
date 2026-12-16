import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/eb-garamond'
import '@fontsource-variable/eb-garamond/wght-italic.css'
import './index.css'
import PaginaHistoria from './PaginaHistoria'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PaginaHistoria />
  </StrictMode>,
)
