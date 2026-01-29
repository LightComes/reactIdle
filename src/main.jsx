import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import BouncingBall from './game/BouncingBall'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BouncingBall></BouncingBall>
  </StrictMode>,
)
