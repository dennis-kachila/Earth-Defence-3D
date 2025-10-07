import { state } from './state.js';
import { MAX_EARTH_HEALTH, MAX_PLAYER_HEALTH } from './constants.js';
import * as THREE from 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.module.js';

export function updateUI(){
  document.getElementById('score-display').textContent = state.score;
  document.getElementById('drone-count-display').textContent = state.drones.length;
  const hpPct = Math.max(0, (state.earthHealth / MAX_EARTH_HEALTH) * 100);
  const fill = document.getElementById('health-fill');
  fill.style.width = hpPct + '%';
  if (hpPct > 50) fill.style.background = 'linear-gradient(90deg, #00ff77, #00ffaa)';
  else if (hpPct > 20) fill.style.background = 'linear-gradient(90deg, #ffcc00, #ffaa00)';
  else fill.style.background = 'linear-gradient(90deg, #ff0077, #ff00ff)';
  const playerPct = Math.max(0, (state.playerHealth / MAX_PLAYER_HEALTH) * 100);
  const fighterDisplay = document.getElementById('fighter-health-display');
  fighterDisplay.textContent = playerPct.toFixed(0) + '%';
  fighterDisplay.style.color = playerPct > 50 ? '#00ff77' : playerPct > 20 ? '#ffaa00' : '#ff0077';
}

// --- Targeting Reticle ------------------------------------------------------
// We dynamically create an overlay canvas once.
let hudCanvas, hudCtx;
function ensureHUD(){
  if (hudCanvas) return;
  hudCanvas = document.createElement('canvas');
  hudCanvas.id = 'target-hud';
  hudCanvas.style.position = 'absolute';
  hudCanvas.style.top = 0; hudCanvas.style.left = 0;
  hudCanvas.style.pointerEvents = 'none';
  hudCanvas.style.zIndex = 5;
  document.body.appendChild(hudCanvas);
  resizeHUD();
  window.addEventListener('resize', resizeHUD);
}
function resizeHUD(){
  if (!hudCanvas) return; hudCanvas.width = window.innerWidth; hudCanvas.height = window.innerHeight; hudCtx = hudCanvas.getContext('2d');
}

export function renderTargeting(){
  ensureHUD(); if(!hudCtx || !state.fighter || !state.camera) return;
  hudCtx.clearRect(0,0,hudCanvas.width,hudCanvas.height);
  // Crosshair always at center of screen (targeting HUD)
  const cx = hudCanvas.width/2, cy = hudCanvas.height/2;
  hudCtx.strokeStyle = '#0f0'; hudCtx.lineWidth = 2.5;
  hudCtx.beginPath(); hudCtx.arc(cx, cy, 13, 0, Math.PI*2); hudCtx.stroke();
  hudCtx.beginPath(); hudCtx.moveTo(cx-28, cy); hudCtx.lineTo(cx-8, cy); hudCtx.moveTo(cx+8, cy); hudCtx.lineTo(cx+28, cy); hudCtx.moveTo(cx, cy-28); hudCtx.lineTo(cx, cy-8); hudCtx.moveTo(cx, cy+8); hudCtx.lineTo(cx, cy+28); hudCtx.stroke();
  if (state.currentTarget){
    // Project target position
    const vector = state.currentTarget.position.clone();
    vector.project(state.camera);
    const x = (vector.x * 0.5 + 0.5) * hudCanvas.width;
    const y = (-vector.y * 0.5 + 0.5) * hudCanvas.height;
    const size = 80; // Larger box for visibility
    const locked = Date.now() - state.targetLockStart >= 500; // fallback constant
    hudCtx.strokeStyle = locked? '#f00' : '#0f0';
    hudCtx.lineWidth = 3.5;
    hudCtx.strokeRect(x-size/2, y-size/2, size, size);
  }
}

export function showGameOver(message){
  state.isGameOver = true;
  document.getElementById('game-over-message').textContent = message || 'Earth has fallen.';
  document.getElementById('final-score-display').textContent = state.score;
  document.getElementById('game-over').style.display = 'flex';
}
