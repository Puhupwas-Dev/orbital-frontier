import { createFlight, MISSIONS, WORLD_RADIUS } from '../game/model';
import {
  exportReplayJSON, formatReplayTime, MAX_REPLAY_FILE_BYTES, parseReplayJSON, readReplays, replayAt, replayEvents, saveReplay,
  type FlightReplay, type ReplayEventKind,
} from '../game/replay';
import { element } from './interface';

const PLAYBACK_RATES = [0.5, 1, 2] as const;
const MAX_VISIBLE_MARKERS = 60;

export function installReplayViewer(): ReplayViewer {
  const dialog = element<HTMLDialogElement>('records-dialog');
  const archive = document.createElement('section');
  archive.id = 'replay-archive';
  archive.className = 'replay-archive';
  archive.setAttribute('aria-labelledby', 'replay-archive-title');
  archive.innerHTML = `
    <h3 id="replay-archive-title" tabindex="-1">Flight recordings</h3>
    <p>Recent routes are saved only in this browser. Select a flight to review its path and telemetry.</p>
    <ol id="replay-list" class="record-list"></ol>
    <div class="replay-import">
      <label for="replay-import-file">Import a replay file (JSON, up to 1 MB)</label>
      <input id="replay-import-file" type="file" accept=".json,application/json">
      <div id="replay-import-preview" class="replay-import-preview" hidden></div>
      <button id="replay-import-save" class="toggle-button" type="button" disabled>Save imported replay</button>
      <p id="replay-import-status" role="status" aria-live="polite"></p>
    </div>`;
  dialog.append(archive);

  const player = document.createElement('section');
  player.id = 'replay-player';
  player.className = 'replay-player';
  player.hidden = true;
  player.setAttribute('aria-labelledby', 'replay-title');
  player.innerHTML = `
    <div class="replay-heading">
      <div><p class="eyebrow">FLIGHT RECORDER</p><h3 id="replay-title"></h3></div>
      <button id="replay-back" class="secondary-button" type="button">Back to pilot log</button>
    </div>
    <p id="replay-summary" class="replay-summary"></p>
    <div class="replay-map-wrap"><canvas id="replay-map" aria-label="Sector map showing the recorded flight route"></canvas></div>
    <div class="replay-controls">
      <button id="replay-toggle" class="toggle-button" type="button" aria-pressed="false">Play route</button>
      <label for="replay-rate">Playback speed</label>
      <select id="replay-rate">
        <option value="0.5">Half speed</option><option value="1" selected>Normal speed</option><option value="2">Double speed</option>
      </select>
    </div>
    <label class="replay-timeline-label" for="replay-timeline">Flight timeline <output id="replay-time"></output></label>
    <input id="replay-timeline" class="replay-timeline" type="range" min="0" max="1000" step="1" value="0" aria-label="Seek through the flight recording">
    <dl class="replay-telemetry">
      <div><dt>Speed</dt><dd id="replay-speed"></dd></div>
      <div><dt>Hull</dt><dd id="replay-hull"></dd></div>
      <div><dt>Reserve</dt><dd id="replay-fuel"></dd></div>
      <div><dt>Heat</dt><dd id="replay-heat"></dd></div>
      <div><dt>Cores</dt><dd id="replay-cores"></dd></div>
    </dl>
    <h4>Flight events</h4>
    <ol id="replay-events" class="replay-events"></ol>
    <button id="replay-export" class="secondary-button" type="button">Download this replay</button>`;
  dialog.append(player);

  return new ReplayViewer(dialog, archive, player);
}

export class ReplayViewer {
  private replay: FlightReplay | null = null;
  private playing = false;
  private elapsed = 0;
  private rate = 1;
  private frameRequest = 0;
  private lastFrameAt = 0;
  private staticFlight: ReturnType<typeof createFlight> | null = null;
  private importedReplay: FlightReplay | null = null;
  private importRevision = 0;
  private readonly list: HTMLOListElement;
  private readonly canvas: HTMLCanvasElement;
  private readonly timeline: HTMLInputElement;
  private readonly toggle: HTMLButtonElement;
  private readonly rateSelect: HTMLSelectElement;
  private readonly summary: HTMLElement;
  private readonly timeOutput: HTMLOutputElement;
  private readonly eventsList: HTMLOListElement;
  private readonly importInput: HTMLInputElement;
  private readonly importPreview: HTMLElement;
  private readonly importButton: HTMLButtonElement;
  private readonly importStatus: HTMLElement;

  constructor(
    private readonly dialog: HTMLDialogElement,
    private readonly archive: HTMLElement,
    private readonly player: HTMLElement,
  ) {
    this.list = element<HTMLOListElement>('replay-list');
    this.canvas = element<HTMLCanvasElement>('replay-map');
    this.timeline = element<HTMLInputElement>('replay-timeline');
    this.toggle = element<HTMLButtonElement>('replay-toggle');
    this.rateSelect = element<HTMLSelectElement>('replay-rate');
    this.summary = element('replay-summary');
    this.timeOutput = element<HTMLOutputElement>('replay-time');
    this.eventsList = element<HTMLOListElement>('replay-events');
    this.importInput = element<HTMLInputElement>('replay-import-file');
    this.importPreview = element('replay-import-preview');
    this.importButton = element<HTMLButtonElement>('replay-import-save');
    this.importStatus = element('replay-import-status');

    element<HTMLButtonElement>('replay-back').addEventListener('click', () => this.showArchive());
    this.toggle.addEventListener('click', () => this.togglePlayback());
    this.rateSelect.addEventListener('change', () => this.setRate(this.rateSelect.value));
    this.timeline.addEventListener('input', () => {
      if (!this.replay) return;
      this.stop();
      const fraction = Number(this.timeline.value) / 1000;
      this.seek(this.startTime() + (this.endTime() - this.startTime()) * fraction);
    });
    element<HTMLButtonElement>('replay-export').addEventListener('click', () => this.download());
    this.importInput.addEventListener('change', () => { void this.inspectImport(); });
    this.importButton.addEventListener('click', () => this.commitImport());
    this.dialog.addEventListener('close', () => { this.stop(); this.resetImport(); this.showArchive(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.stop(); });
    window.addEventListener('resize', () => { if (this.replay && !this.player.hidden) { this.resizeCanvas(); this.draw(); } });
  }

  renderArchive(): void {
    const saved = readReplays();
    this.list.replaceChildren();
    if (!saved.length) {
      const item = document.createElement('li');
      item.className = 'replay-empty';
      item.textContent = 'No saved recordings yet. Finish or lose a flight to create one.';
      this.list.append(item);
      return;
    }
    for (const replay of saved) {
      const item = document.createElement('li');
      const title = document.createElement('strong');
      const details = document.createElement('span');
      const actions = document.createElement('div');
      actions.className = 'replay-actions';
      const view = document.createElement('button');
      view.type = 'button';
      view.className = 'toggle-button';
      view.textContent = 'Review route';
      view.addEventListener('click', () => this.show(replay));
      const download = document.createElement('button');
      download.type = 'button';
      download.className = 'toggle-button';
      download.textContent = 'Download JSON';
      download.addEventListener('click', () => this.download(replay));
      const mission = MISSIONS.find(candidate => candidate.id === replay.mission);
      title.textContent = `${replay.phase === 'complete' ? '✓' : '×'} ${mission?.name ?? 'Unknown flight'} · ${replay.frames.length} samples`;
      details.textContent = `${new Date(replay.createdAt).toLocaleString()} · ${formatReplayTime(replay.endedAt - replay.startedAt)} recorded · seed ${replay.seed}`;
      actions.append(view, download);
      item.append(title, details, actions);
      this.list.append(item);
    }
  }

  show(replay: FlightReplay): void {
    this.stop();
    this.replay = replay;
    this.elapsed = this.startTime();
    this.staticFlight = createFlight(replay.mission, replay.seed);
    this.archive.hidden = true;
    this.player.hidden = false;
    this.dialog.classList.add('replay-modal');
    const mission = MISSIONS.find(candidate => candidate.id === replay.mission);
    element('replay-title').textContent = `${mission?.name ?? 'Flight'} · ${replay.phase === 'complete' ? 'recovered' : 'lost signal'}`;
    this.timeline.value = '0';
    this.timeline.disabled = this.endTime() <= this.startTime();
    this.eventsList.replaceChildren();
    this.renderEvents();
    this.rate = 1;
    this.rateSelect.value = '1';
    this.toggle.disabled = this.endTime() <= this.startTime();
    this.renderAt(this.elapsed);
    this.resizeCanvas();
    this.draw();
    element<HTMLButtonElement>('replay-back').focus({ preventScroll: true });
  }

  showArchive(): void {
    this.stop();
    this.replay = null;
    this.staticFlight = null;
    this.player.hidden = true;
    this.archive.hidden = false;
    this.dialog.classList.remove('replay-modal');
    this.renderArchive();
    const firstAction = this.list.querySelector<HTMLButtonElement>('button');
    (firstAction ?? element<HTMLHeadingElement>('replay-archive-title')).focus({ preventScroll: true });
  }

  private async inspectImport(): Promise<void> {
    const revision = ++this.importRevision;
    this.importedReplay = null;
    this.importPreview.replaceChildren();
    this.importPreview.hidden = true;
    this.importButton.disabled = true;
    const file = this.importInput.files?.[0];
    if (!file) { this.importMessage('Choose a replay file.'); return; }
    if (file.size > MAX_REPLAY_FILE_BYTES) {
      this.importMessage('That replay file is too large. The limit is 1 MB.', true);
      return;
    }
    this.importMessage('Checking replay file…');
    try {
      const replay = parseReplayJSON(await file.text());
      if (revision !== this.importRevision) return;
      this.importedReplay = replay;
      const mission = MISSIONS.find(candidate => candidate.id === replay.mission);
      const title = document.createElement('strong');
      title.textContent = `${mission?.name ?? 'Flight'} · ${replay.phase === 'complete' ? 'completed' : 'failed'}`;
      const details = document.createElement('p');
      details.textContent = `${new Date(replay.createdAt).toLocaleString()} · ${replay.frames.length} samples · ${formatReplayTime(replay.endedAt - replay.startedAt)} recorded · ${replayEvents(replay).length} events`;
      const note = document.createElement('p');
      note.textContent = readReplays().some(saved => saved.id === replay.id) ? 'This recording already exists and will be updated.' : 'Your current recordings stay in place. The oldest is removed only if the archive is full.';
      this.importPreview.append(title, details, note);
      this.importPreview.hidden = false;
      this.importButton.disabled = false;
      this.importMessage('Replay checked. Nothing is saved until you choose Save imported replay.');
    } catch (error) {
      if (revision !== this.importRevision) return;
      this.importMessage(error instanceof Error ? error.message : 'The selected replay could not be read.', true);
    }
  }

  private commitImport(): void {
    if (!this.importedReplay) return;
    this.importButton.disabled = true;
    if (!saveReplay(this.importedReplay)) {
      this.importButton.disabled = false;
      this.importMessage('Browser storage could not save this replay. Your existing recordings are unchanged.', true);
      return;
    }
    this.importedReplay = null;
    this.importInput.value = '';
    this.importPreview.replaceChildren();
    this.importPreview.hidden = true;
    this.importMessage('Replay saved in this browser.');
    this.renderArchive();
  }

  private resetImport(): void {
    this.importRevision++;
    this.importedReplay = null;
    this.importInput.value = '';
    this.importPreview.replaceChildren();
    this.importPreview.hidden = true;
    this.importButton.disabled = true;
    this.importMessage('');
  }

  private importMessage(message: string, error = false): void {
    this.importStatus.textContent = message;
    this.importStatus.dataset.error = String(error);
  }

  private startTime(): number { return this.replay?.frames[0]?.elapsed ?? 0; }
  private endTime(): number { return this.replay?.frames.at(-1)?.elapsed ?? 0; }

  private setRate(value: string): void {
    const parsed = Number(value);
    this.rate = PLAYBACK_RATES.includes(parsed as typeof PLAYBACK_RATES[number]) ? parsed : 1;
    this.rateSelect.value = String(this.rate);
  }

  private togglePlayback(): void {
    if (!this.replay || this.endTime() <= this.startTime()) return;
    if (this.playing) { this.stop(); return; }
    if (this.elapsed >= this.endTime()) this.seek(this.startTime());
    this.playing = true;
    this.toggle.textContent = 'Pause route';
    this.toggle.setAttribute('aria-pressed', 'true');
    this.lastFrameAt = performance.now();
    this.frameRequest = requestAnimationFrame(time => this.advance(time));
  }

  private advance(now: number): void {
    if (!this.playing || !this.replay) return;
    const delta = Math.max(0, Math.min(0.25, (now - this.lastFrameAt) / 1000));
    this.lastFrameAt = now;
    const next = Math.min(this.endTime(), this.elapsed + delta * this.rate);
    this.renderAt(next);
    if (next >= this.endTime()) { this.stop(); return; }
    this.frameRequest = requestAnimationFrame(time => this.advance(time));
  }

  private stop(): void {
    this.playing = false;
    if (this.frameRequest) cancelAnimationFrame(this.frameRequest);
    this.frameRequest = 0;
    if (this.toggle) {
      this.toggle.textContent = 'Play route';
      this.toggle.setAttribute('aria-pressed', 'false');
    }
  }

  private seek(elapsed: number): void {
    if (!this.replay) return;
    this.renderAt(elapsed);
  }

  private renderAt(elapsed: number): void {
    if (!this.replay) return;
    this.elapsed = Math.max(this.startTime(), Math.min(this.endTime(), Number.isFinite(elapsed) ? elapsed : this.startTime()));
    const current = replayAt(this.replay, this.elapsed);
    const length = this.endTime() - this.startTime();
    this.timeline.value = String(length > 0 ? Math.round((this.elapsed - this.startTime()) / length * 1000) : 0);
    const mission = MISSIONS.find(candidate => candidate.id === this.replay!.mission);
    this.timeOutput.textContent = `${formatReplayTime(this.elapsed)} / ${formatReplayTime(this.endTime())}`;
    this.summary.textContent = `${mission?.name ?? 'Flight'} · ${formatReplayTime(this.elapsed)} · ${Math.round(current.x)} m / ${Math.round(current.z)} m · ${this.replay.phase === 'complete' ? 'expedition complete' : 'expedition failed'}`;
    element('replay-speed').textContent = `${Math.round(current.speed)} m/s`;
    element('replay-hull').textContent = `${Math.round(current.hull)}%`;
    element('replay-fuel').textContent = `${Math.round(current.fuel)}%`;
    element('replay-heat').textContent = `${Math.round(current.heat)}%`;
    const total = this.staticFlight?.mission.cores ?? mission?.cores ?? 0;
    element('replay-cores').textContent = `${current.cores} / ${total}`;
    this.draw(current.x, current.z, current.heading);
  }

  private renderEvents(): void {
    if (!this.replay) return;
    const events = replayEvents(this.replay);
    if (!events.length) {
      const item = document.createElement('li');
      item.textContent = 'No recorded events.';
      this.eventsList.append(item);
      return;
    }
    const stride = Math.max(1, Math.ceil(events.length / MAX_VISIBLE_MARKERS));
    const visible = events.filter((_, index) => index % stride === 0 || index === events.length - 1);
    for (const event of visible) {
      const item = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'replay-event';
      button.textContent = `${formatReplayTime(event.elapsed)} · ${eventLabel(event.kind)}`;
      button.addEventListener('click', () => { this.stop(); this.seek(event.elapsed); });
      item.append(button);
      this.eventsList.append(item);
    }
    if (visible.length < events.length) {
      const note = document.createElement('li');
      note.className = 'replay-event-note';
      note.textContent = `${events.length - visible.length} more events are marked on the route.`;
      this.eventsList.append(note);
    }
  }

  private resizeCanvas(): void {
    const bounds = this.canvas.getBoundingClientRect();
    const size = Math.max(240, Math.min(960, Math.floor(Math.min(bounds.width || 560, bounds.height || 560))));
    const ratio = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
    this.canvas.width = Math.round(size * ratio);
    this.canvas.height = Math.round(size * ratio);
  }

  private draw(shipX?: number, shipZ?: number, heading?: number): void {
    if (!this.replay || !this.staticFlight) return;
    const context = this.canvas.getContext('2d');
    if (!context) return;
    if (this.canvas.width === 0 || this.canvas.height === 0) this.resizeCanvas();
    const width = this.canvas.width;
    const height = this.canvas.height;
    const centerX = width / 2;
    const centerY = height / 2;
    const scale = Math.min(width, height) / (WORLD_RADIUS * 2.1);
    const pointX = (x: number) => centerX + x * scale;
    const pointY = (z: number) => centerY + z * scale;
    context.clearRect(0, 0, width, height);
    context.fillStyle = '#080c10';
    context.fillRect(0, 0, width, height);
    context.strokeStyle = 'rgba(141, 167, 152, .18)';
    context.lineWidth = Math.max(1, width / 700);
    context.beginPath();
    context.arc(centerX, centerY, WORLD_RADIUS * scale, 0, Math.PI * 2);
    context.stroke();
    for (const radius of [150, 300, 450]) {
      context.beginPath();
      context.arc(centerX, centerY, radius * scale, 0, Math.PI * 2);
      context.stroke();
    }
    context.fillStyle = '#8c9a92';
    for (const asteroid of this.staticFlight.asteroids) {
      context.beginPath();
      context.arc(pointX(asteroid.x), pointY(asteroid.z), Math.max(1, asteroid.radius * scale * 0.45), 0, Math.PI * 2);
      context.fill();
    }
    context.fillStyle = '#e7b77c';
    context.beginPath();
    context.arc(centerX, centerY, Math.max(3, 8 * scale), 0, Math.PI * 2);
    context.fill();
    context.fillStyle = '#85f2c4';
    for (const core of this.staticFlight.cores) {
      context.beginPath();
      context.arc(pointX(core.x), pointY(core.z), Math.max(2, 6 * scale), 0, Math.PI * 2);
      context.fill();
    }
    const traveled = this.replay.frames.filter(frame => frame.elapsed <= this.elapsed);
    if (traveled.length) {
      context.strokeStyle = '#9df1c7';
      context.lineWidth = Math.max(2, width / 300);
      context.lineJoin = 'round';
      context.lineCap = 'round';
      context.beginPath();
      traveled.forEach((frame, index) => index === 0 ? context.moveTo(pointX(frame.x), pointY(frame.z)) : context.lineTo(pointX(frame.x), pointY(frame.z)));
      context.stroke();
      for (const frame of traveled) this.drawMarkers(context, frame, pointX, pointY, scale);
    }
    const current = replayAt(this.replay, this.elapsed);
    const x = shipX ?? current.x;
    const z = shipZ ?? current.z;
    const angle = heading ?? current.heading;
    context.save();
    context.translate(pointX(x), pointY(z));
    context.rotate(angle);
    context.fillStyle = '#ffffff';
    context.beginPath();
    context.moveTo(0, -Math.max(6, 13 * scale));
    context.lineTo(Math.max(4, 7 * scale), Math.max(4, 8 * scale));
    context.lineTo(0, Math.max(2, 4 * scale));
    context.lineTo(-Math.max(4, 7 * scale), Math.max(4, 8 * scale));
    context.closePath();
    context.fill();
    context.restore();
  }

  private drawMarkers(
    context: CanvasRenderingContext2D,
    frame: FlightReplay['frames'][number],
    pointX: (x: number) => number,
    pointY: (z: number) => number,
    scale: number,
  ): void {
    const colors: Record<ReplayEventKind, string> = {
      core: '#85f2c4', repair: '#96d8ff', reserve: '#b5a4ff', impact: '#ff957a', complete: '#fff0a6', failed: '#ff5e5e',
    };
    frame.events.forEach((event, index) => {
      context.fillStyle = colors[event];
      context.beginPath();
      context.arc(pointX(frame.x) + index * Math.max(2, 2 * scale), pointY(frame.z), Math.max(3, 5 * scale), 0, Math.PI * 2);
      context.fill();
    });
  }

  private download(replay = this.replay): void {
    if (!replay) return;
    let url = '';
    try {
      const blob = new Blob([exportReplayJSON(replay)], { type: 'application/json' });
      url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `orbital-frontier-${replay.mission}-${replay.seed}-replay.json`;
      link.click();
    } catch {
      this.summary.textContent = 'This browser could not download the replay. The saved recording is still available here.';
      return;
    }
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}

function eventLabel(kind: ReplayEventKind): string {
  switch (kind) {
    case 'core': return 'Survey core recovered';
    case 'repair': return 'Repair kit recovered';
    case 'reserve': return 'Reserve cell recovered';
    case 'impact': return 'Impact';
    case 'complete': return 'Mission complete';
    case 'failed': return 'Mission failed';
  }
}
