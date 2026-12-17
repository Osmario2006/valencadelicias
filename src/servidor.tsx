import { renderToString } from 'react-dom/server'
import App from './App'
import PaginaHistoria from './PaginaHistoria'

export const paginas = {
  'index.html': () => renderToString(<App />),
  'historia.html': () => renderToString(<PaginaHistoria />),
}
