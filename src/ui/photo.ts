import type { FlightState } from '../game/model';
import { element } from './interface';

export interface PhotoCamera {
  yaw: number;
  elevation: number;
  distance: number;
}

interface PhotoHooks {
  flight: () => FlightState | null;
  pause: () => void;
  resume: () => void;
  camera: (camera: PhotoCamera | null) => void;
  capture: () => string | undefined;
  toast: (message: string) => void;
}

export class PhotoStudio {
  active = false;
  private wasFlying = false;

  constructor(private hooks: PhotoHooks) {
    element('flight-tools').insertAdjacentHTML('beforeend', '<button id="photo-button">Photo mode [P]</button>');
    element('app').insertAdjacentHTML('beforeend', `
      <section id="photo-controls" class="photo-controls" aria-label="Photo composition" hidden>
        <div><strong>PHOTO MODE</strong><span>Your expedition is paused.</span></div>
        <label for="photo-yaw">Orbit<input id="photo-yaw" type="range" min="-180" max="180" value="35"></label>
        <label for="photo-elevation">Height<input id="photo-elevation" type="range" min="10" max="80" value="25"></label>
        <label for="photo-distance">Distance<input id="photo-distance" type="range" min="20" max="180" value="65"></label>
        <button id="photo-capture">Save PNG</button><button id="photo-exit">Return to cockpit</button>
      </section>`);
    element('photo-button').addEventListener('click', () => this.enter());
    element('photo-exit').addEventListener('click', () => this.exit());
    for (const id of ['photo-yaw', 'photo-elevation', 'photo-distance']) element(id).addEventListener('input', () => this.compose());
    element('photo-capture').addEventListener('click', () => this.capture());
  }

  enter(): void {
    const flight = this.hooks.flight();
    if (this.active || !flight || !['flying', 'paused'].includes(flight.phase) || document.querySelector('dialog[open]')) return;
    this.wasFlying = flight.phase === 'flying';
    if (this.wasFlying) this.hooks.pause();
    this.active = true;
    element('app').dataset.photo = 'true';
    element('photo-controls').hidden = false;
    this.compose();
    element<HTMLButtonElement>('photo-exit').focus();
  }

  exit(): void {
    if (!this.active) return;
    this.active = false;
    delete element('app').dataset.photo;
    element('photo-controls').hidden = true;
    this.hooks.camera(null);
    if (this.wasFlying) this.hooks.resume();
  }

  toggle(): void {
    if (this.active) this.exit(); else this.enter();
  }

  private compose(): void {
    if (!this.active) return;
    this.hooks.camera({
      yaw: Number(element<HTMLInputElement>('photo-yaw').value) * Math.PI / 180,
      elevation: Number(element<HTMLInputElement>('photo-elevation').value) * Math.PI / 180,
      distance: Number(element<HTMLInputElement>('photo-distance').value),
    });
  }

  private capture(): void {
    try {
      const png = this.hooks.capture();
      if (!png) throw new Error('Renderer unavailable');
      const link = document.createElement('a');
      link.href = png;
      link.download = `orbital-frontier-${new Date().toISOString().slice(0, 10)}.png`;
      link.click();
      this.hooks.toast('Photo saved as a PNG image.');
    } catch { this.hooks.toast('This browser could not save the photo. Try a screenshot instead.'); }
  }
}
