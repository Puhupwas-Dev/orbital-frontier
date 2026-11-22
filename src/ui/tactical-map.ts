import { distance, WORLD_RADIUS, type FlightState } from '../game/model';
import { bearingTo, steeringAdvice, type Targeting } from '../game/navigation';
import { element, icon } from './interface';
import { drawRadar } from './radar';

export function installTacticalMap(select: (id: number) => void): void {
  element('flight-tools').insertAdjacentHTML('beforeend', '<button id="map-button">Sector map [T]</button>');
  element('app').insertAdjacentHTML('beforeend', `
    <dialog id="map-dialog" class="modal map-modal" aria-labelledby="map-title">
      <div class="dialog-heading"><span class="eyebrow">SECTOR OVERVIEW</span><button class="icon-button" data-close-dialog aria-label="Close sector map">${icon('close')}</button></div>
      <h2 id="map-title">Plot your next approach.</h2>
      <p>Flight pauses while the map is open. Choose a signal below or click its mint dot.</p>
      <div class="map-body"><canvas id="sector-map" width="720" height="720" aria-label="Sector map with survey cores, supplies and extraction station"></canvas><div><p id="map-position"></p><div id="map-targets" class="map-targets"></div></div></div>
      <p class="manual-footnote">Mint circles: cores · amber square: station · amber pickups: repair · blue pickups: reserve. The line points toward your selected signal.</p>
    </dialog>`);
  element('map-targets').addEventListener('click', event => {
    const button = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-map-target]');
    if (button) select(Number(button.dataset.mapTarget));
  });
}

export function mapCoordinates(canvas: HTMLCanvasElement, clientX: number, clientY: number): { x: number; z: number } {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width * 180 - 90) * WORLD_RADIUS / 77,
    z: ((clientY - rect.top) / rect.height * 180 - 90) * WORLD_RADIUS / 77,
  };
}

export function renderTacticalMap(state: FlightState, targeting: Targeting): void {
  const target = targeting.target(state);
  const canvas = element<HTMLCanvasElement>('sector-map');
  drawRadar(canvas, state);
  const context = canvas.getContext('2d');
  if (context) {
    const scale = 77 / WORLD_RADIUS;
    context.strokeStyle = '#adf5d7';
    context.lineWidth = 0.5;
    context.setLineDash([2, 2]);
    context.beginPath();
    context.moveTo(90 + state.position.x * scale, 90 + state.position.z * scale);
    context.lineTo(90 + target.x * scale, 90 + target.z * scale);
    context.stroke();
    context.setLineDash([]);
  }
  element('map-position').textContent = `Ship: ${Math.round(state.position.x)} E / ${Math.round(-state.position.z)} N · ${state.collected}/${state.mission.cores} recovered`;
  const list = element('map-targets');
  list.replaceChildren();
  for (const core of [...state.cores].filter(core => !core.collected).sort((a, b) => distance(a, state.position) - distance(b, state.position))) {
    const button = document.createElement('button');
    button.dataset.mapTarget = String(core.id);
    button.setAttribute('aria-pressed', String(core.id === target.id));
    button.textContent = `Core ${core.id + 1} · ${Math.round(distance(core, state.position))} m · ${steeringAdvice(bearingTo(state.position, state.heading, core))}`;
    list.append(button);
  }
  if (!list.childElementCount) list.textContent = 'All cores secured. Follow the station line to extraction.';
}
