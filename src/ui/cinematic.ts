import type { FlightState, Mission } from '../game/types';
import { WORLD_RADIUS } from '../game/model';

export function showCinematicIntro(mission: Mission, onComplete: () => void): void {
  const existing = document.getElementById('cinematic-intro');
  existing?.remove();

  const reduced = document.getElementById('app')?.dataset.motion === 'reduced';
  if (reduced) {
    onComplete();
    return;
  }

  const overlay = document.createElement('div');
  overlay.id = 'cinematic-intro';
  overlay.className = 'cinematic-intro';
  overlay.innerHTML = `
    <div class="cinematic-card">
      <span class="eyebrow">ORBITAL INSERTION · ${mission.subtitle.toUpperCase()}</span>
      <h2>${mission.name}</h2>
      <p>${mission.description}</p>
      <div class="cinematic-meta">
        <span>TARGETS: ${mission.cores}</span>
        <span>SECTOR: ${(mission.sectorId ?? 'kepler_hub').replace(/_/g, ' ').toUpperCase()}</span>
        <span>PAYOUT: ${mission.rewardCredits ?? 600} CR</span>
      </div>
      <button id="skip-cinematic" class="text-button">Skip briefing →</button>
    </div>
  `;
  document.body.appendChild(overlay);

  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    overlay.classList.add('fade-out');
    setTimeout(() => {
      overlay.remove();
      onComplete();
    }, 260);
  };

  overlay.querySelector('#skip-cinematic')?.addEventListener('click', finish);
  setTimeout(finish, 2100);
}

export function renderDebriefFlightPath(canvas: HTMLCanvasElement, state: FlightState): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#080c10';
  ctx.fillRect(0, 0, w, h);

  const scale = (w * 0.44) / WORLD_RADIUS;
  const cx = w / 2;
  const cy = h / 2;

  // Boundary ring
  ctx.strokeStyle = 'rgba(173,245,215,0.16)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(cx, cy, WORLD_RADIUS * scale, 0, Math.PI * 2);
  ctx.stroke();

  // Station
  ctx.fillStyle = '#e5b878';
  ctx.beginPath();
  ctx.arc(cx, cy, 4, 0, Math.PI * 2);
  ctx.fill();

  // Collected targets
  for (const c of state.cores) {
    ctx.fillStyle = c.collected ? '#adf5d7' : 'rgba(229,184,120,0.45)';
    ctx.beginPath();
    ctx.arc(cx + c.x * scale, cy + c.z * scale, c.optional ? 2.5 : 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Flight path
  if (state.flightPath.length > 1) {
    ctx.strokeStyle = '#7cc6fe';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    state.flightPath.forEach((pt, idx) => {
      const px = cx + pt.x * scale;
      const py = cy + pt.z * scale;
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();
  }
}
