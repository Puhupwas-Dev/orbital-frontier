import { WORLD_RADIUS, type FlightState } from '../game/model';

export function drawRadar(canvas: HTMLCanvasElement, state: FlightState): void {
  const context = canvas.getContext('2d');
  if (!context) return;
  const radius = 77, center = 90;
  const scale = radius / WORLD_RADIUS;
  context.setTransform(canvas.width / 180, 0, 0, canvas.height / 180, 0, 0);
  context.clearRect(0, 0, 180, 180);
  context.strokeStyle = 'rgba(190,220,207,.13)';
  context.lineWidth = 0.6;
  for (const r of [radius / 3, radius * 2 / 3, radius]) {
    context.beginPath(); context.arc(center, center, r, 0, Math.PI * 2); context.stroke();
  }
  context.beginPath(); context.moveTo(center, 8); context.lineTo(center, 172); context.moveTo(8, center); context.lineTo(172, center); context.stroke();
  context.font = '8px monospace'; context.fillStyle = 'rgba(190,220,207,.42)'; context.textAlign = 'center';
  context.fillText('N', 90, 7); context.fillText('S', 90, 179); context.fillText('W', 4, 93); context.fillText('E', 176, 93);
  context.save(); context.beginPath(); context.arc(center, center, radius, 0, Math.PI * 2); context.clip();
  context.fillStyle = 'rgba(190,200,188,.27)';
  for (const asteroid of state.asteroids) {
    context.beginPath(); context.arc(center + asteroid.x * scale, center + asteroid.z * scale, Math.max(0.8, asteroid.radius * scale), 0, Math.PI * 2); context.fill();
  }
  const angle = state.elapsed * 0.7;
  context.strokeStyle = 'rgba(173,245,215,.15)';
  context.beginPath(); context.moveTo(center, center); context.lineTo(center + Math.sin(angle) * radius, center - Math.cos(angle) * radius); context.stroke();
  for (const core of state.cores) {
    if (core.collected) continue;
    context.fillStyle = '#adf5d7';
    context.beginPath(); context.arc(center + core.x * scale, center + core.z * scale, 2.5, 0, Math.PI * 2); context.fill();
  }
  context.strokeStyle = '#e5b878'; context.lineWidth = 1;
  for (const supply of state.supplies) {
    if (supply.collected) continue;
    context.fillStyle = supply.kind === 'repair' ? '#e5b878' : '#8ebfff';
    context.fillRect(center + supply.x * scale - 1.5, center + supply.z * scale - 1.5, 3, 3);
  }
  context.strokeRect(center - 2.5, center - 2.5, 5, 5);
  context.translate(center + state.position.x * scale, center + state.position.z * scale);
  context.rotate(state.heading);
  context.fillStyle = '#f2f5ef'; context.beginPath(); context.moveTo(0, -5); context.lineTo(-3, 3); context.lineTo(0, 1); context.lineTo(3, 3); context.closePath(); context.fill();
  context.restore();
}
