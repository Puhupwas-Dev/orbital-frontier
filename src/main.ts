import './style.css';
import { FlightControls } from './game/input';
import { FlightAudio } from './game/audio';
import { advancePracticeSector, createFlight, practiceSectorNumber, stepFlight, speed, distance, canDock, formatTime, MISSIONS, type FlightState, type MissionId } from './game/model';
import { readPreferences, savePreferences } from './game/storage';
import { OrbitalWorld } from './scene/world';
import { element, icon, renderInterface } from './ui/interface';
import { drawRadar } from './ui/radar';
import { bearingTo, steeringAdvice, Targeting } from './game/navigation';
import { assessHazards } from './game/hazards';
import { nextCameraMode, readFlightSettings, saveFlightSettings } from './game/settings';
import { activateShield, shieldStatus } from './game/shield';
import { dailyLabel, dailySeed, readDailyRecord, saveDailyRecord } from './game/daily';
import { unlockAchievements } from './game/achievements';
import { installRecords, renderAchievements, renderJournal } from './ui/records';
import { exportJournal, recordFlight } from './game/journal';
import { clearCheckpoint, readCheckpoint, saveCheckpoint } from './game/checkpoint';
import { installTacticalMap, mapCoordinates, renderTacticalMap } from './ui/tactical-map';
import { TutorialGuide } from './game/tutorial';
import { PhotoStudio } from './ui/photo';
import { installAccessibility } from './ui/accessibility';
import { installHangar } from './ui/hangar';
import { installDebrief, renderDebrief } from './ui/debrief';
import { bindingLabel, keyLabel, type KeyAction } from './game/keybindings';
import { KeyboardEditor } from './ui/keybindings';
import { installPilotBackup } from './ui/backup';
import { FlightRecorder, saveReplay, type FlightReplay } from './game/replay';
import { installReplayViewer } from './ui/replay';

renderInterface(element('app'));
installRecords();
const replayViewer = installReplayViewer();
installDebrief();
document.querySelector('#manual-dialog .controls-list')!.insertAdjacentHTML('afterend', '<p id="manual-shortcuts"></p>');
document.querySelector('.launch-row')!.insertAdjacentHTML('afterend', '<button id="restore-flight" class="text-button" hidden>Continue saved expedition</button>');
document.querySelector('#pause-screen .overlay-panel')!.insertAdjacentHTML('beforeend', '<button id="save-exit" class="secondary-button">Save expedition &amp; return home</button>');
document.querySelector('.result-panel')!.insertAdjacentHTML('beforeend', '<p id="achievement-note" class="achievement-note"></p><button id="review-flight" class="secondary-button" hidden>Review this flight</button>');
element('hud').insertAdjacentHTML('beforeend', '<div id="hazard-warning" class="hazard-warning" role="status"></div>');
element('hud').insertAdjacentHTML('beforeend', '<div id="flight-tools" class="flight-tools"><button id="camera-button">Camera · chase <kbd>C</kbd></button></div>');
document.querySelector('.ship-instruments')!.insertAdjacentHTML('beforeend', '<div class="system-readouts"><span>ENGINE HEAT</span><strong id="heat-value">0%</strong></div>');
element('flight-tools').insertAdjacentHTML('beforeend', '<button id="shield-button">Shield ready [F]</button>');
element('hud').insertAdjacentHTML('beforeend', '<details id="tutorial-panel" class="tutorial-panel" aria-label="Flight school guidance" open hidden><summary><span id="lesson-progress"></span><strong id="lesson-title"></strong></summary><p id="lesson-instruction"></p><button id="skip-tutorial">Hide guide</button></details>');
const preferences = readPreferences();
const flightSettings = readFlightSettings();
const audio = new FlightAudio();
element('settings-dialog').insertAdjacentHTML('beforeend', `<div class="setting-row"><label for="volume-setting">Audio volume <output id="volume-output"></output></label><input id="volume-setting" type="range" min="0" max="100" step="5"></div>`);
const volumeControl = element<HTMLInputElement>('volume-setting');
volumeControl.value = String(flightSettings.volume * 100);
function updateVolume(): void {
  flightSettings.volume = Number(volumeControl.value) / 100;
  audio.setVolume(flightSettings.volume);
  element('volume-output').textContent = `${Math.round(flightSettings.volume * 100)}%`;
}
updateVolume();
volumeControl.addEventListener('input', updateVolume);
volumeControl.addEventListener('change', () => saveFlightSettings(flightSettings));
const targeting = new Targeting();
const tutorial = new TutorialGuide();
installTacticalMap(id => {
  if (flight && targeting.select(flight, id)) {
    renderTacticalMap(flight, targeting);
    updateHUD();
  }
});
let world: OrbitalWorld | undefined;
const applyAccessibility = installAccessibility(flightSettings, mode => world?.setMotion(mode));
const applyHangar = installHangar(flightSettings, livery => world?.setLivery(livery));
let flight: FlightState | null = null;
let recorder: FlightRecorder | null = null;
let latestReplay: FlightReplay | null = null;
let restoredFlight: FlightState | null = null;
let checkpointTimer = 0;
element('restore-flight').hidden = !readCheckpoint();
let missionId: MissionId = 'survey';
let previousTime = performance.now();
let accumulator = 0;
let hudTimer = 0;
let toastTimer: ReturnType<typeof setTimeout> | undefined;
let modalPaused = false;
let dialogTrigger: HTMLElement | null = null;
const fixedStep = 1 / 60;
const photo = new PhotoStudio({ flight: () => flight, pause, resume, camera: camera => world?.setPhoto(camera), capture: () => world?.capturePhoto(), toast: showToast });
const controls = new FlightControls(key => {
  if (document.querySelector('dialog[open]')) return;
  if (photo.active) { if (key === 'Escape' || key === 'KeyP') photo.exit(); return; }
  if (key === 'KeyP') { photo.toggle(); return; }
  if (key === 'KeyM') toggleAudio();
  if (key === 'KeyQ') cycleTarget();
  if (key === 'KeyC') changeCamera();
  if (key === 'KeyF') pulseShield();
  if (key === 'KeyT') openMap();
  if (key === 'Escape' && flight) {
    if (flight.phase === 'flying') pause(); else if (flight.phase === 'paused') resume();
  }
});
controls.bindTouch(element('touch-controls'));
new KeyboardEditor(controls.bindings, bindings => { controls.setBindings(bindings); updateKeyboardHints(); });
installPilotBackup(() => { flight = null; controls.active = false; controls.clear(); });

function keyHint(action: KeyAction): string {
  return keyLabel(controls.bindings[action][0]);
}

function updateKeyboardHints(): void {
  element('camera-button').textContent = `Camera · ${flightSettings.camera} [${keyHint('camera')}]`;
  element('map-button').textContent = `Sector map [${keyHint('map')}]`;
  element('photo-button').textContent = `Photo mode [${keyHint('photo')}]`;
  element('cycle-target').textContent = `Next signal [${keyHint('signal')}]`;
  element('dock-button').textContent = `Dock & complete [${keyHint('dock')}]`;
  const hints = document.querySelectorAll('.keyboard-hints kbd');
  const labels = [
    `${keyHint('thrust')} ${keyHint('reverse')}`, `${keyHint('left')} ${keyHint('right')}`,
    keyHint('boost'), keyHint('brake'), 'Esc',
  ];
  hints.forEach((hint, index) => { hint.textContent = labels[index]; });
  const manual = document.querySelectorAll('.controls-list kbd');
  const actions: KeyAction[] = ['thrust', 'reverse', 'left', 'boost', 'brake', 'dock', 'mute'];
  manual.forEach((hint, index) => {
    if (index === 6) hint.textContent = 'Esc';
    else if (index === 2) hint.textContent = `${keyHint('left')} / ${keyHint('right')}`;
    else hint.textContent = bindingLabel(controls.bindings, actions[index > 6 ? index - 1 : index]);
  });
  element('manual-shortcuts').textContent = `${keyHint('signal')} selects the next signal. ${keyHint('camera')} changes camera. ${keyHint('shield')} activates a shield pulse using 25% reserve. ${keyHint('map')} opens the sector map. ${keyHint('photo')} enters photo mode. Boost overheats at 100% and recovers below 25% heat. Amber kits repair hull; blue cells replenish reserve. Flight school provides an open window and no hull damage.`;
  const approach = document.querySelector('#manual-dialog .manual-steps > div:last-child p');
  if (approach) {
    approach.replaceChildren();
    const title = document.createElement('b');
    title.textContent = 'Make a careful approach.';
    approach.append(title, ` Once every core is secured, return within 23 m of the station, brake below 12 m/s, and press ${keyHint('dock')} or tap Dock.`);
  }
  if (flight) updateHUD();
}
element('settings-dialog').insertAdjacentHTML('beforeend', `
  <div class="setting-row"><label for="steering-setting">Steering response<output id="steering-output"></output></label><input id="steering-setting" type="range" min="50" max="100" step="10"></div>
  <div class="setting-row"><label for="invert-setting">Invert steering direction</label><input id="invert-setting" type="checkbox"></div>`);
const steeringControl = element<HTMLInputElement>('steering-setting');
const invertControl = element<HTMLInputElement>('invert-setting');
steeringControl.value = String(flightSettings.steering * 100);
invertControl.checked = flightSettings.invertSteering;
function updateSteering(): void {
  flightSettings.steering = Number(steeringControl.value) / 100;
  flightSettings.invertSteering = invertControl.checked;
  controls.steeringSensitivity = flightSettings.steering;
  controls.invertSteering = flightSettings.invertSteering;
  element('steering-output').textContent = `${Math.round(flightSettings.steering * 100)}% · lower is more precise`;
  saveFlightSettings(flightSettings);
}
steeringControl.addEventListener('input', updateSteering);
invertControl.addEventListener('change', updateSteering);
updateSteering();

function showToast(message: string): void {
  clearTimeout(toastTimer);
  element('toast').textContent = message;
  element('toast').classList.add('visible');
  toastTimer = setTimeout(() => element('toast').classList.remove('visible'), 3400);
}

function updateAudioUI(): void {
  audio.setMuted(preferences.muted);
  const button = element<HTMLButtonElement>('audio-button');
  button.innerHTML = icon(preferences.muted ? 'mute' : 'sound');
  button.setAttribute('aria-label', preferences.muted ? 'Unmute sound' : 'Mute sound');
  button.setAttribute('aria-pressed', String(preferences.muted));
  element('sound-setting').textContent = preferences.muted ? 'Off' : 'On';
  element('sound-setting').setAttribute('aria-pressed', String(!preferences.muted));
}

function toggleAudio(): void {
  preferences.muted = !preferences.muted;
  if (!preferences.muted) void audio.unlock();
  updateAudioUI();
  savePreferences(preferences);
}

function selectMission(id: MissionId): void {
  missionId = id;
  const mission = MISSIONS.find(m => m.id === id)!;
  document.querySelectorAll<HTMLButtonElement>('[data-mission]').forEach(button => {
    const selected = button.dataset.mission === id;
    button.classList.toggle('selected', selected);
    button.setAttribute('aria-pressed', String(selected));
  });
  element('mission-duration').textContent = mission.practice ? 'OPEN' : formatTime(mission.duration);
  element('mission-description').textContent = mission.description + (id === 'daily' ? ` ${dailyLabel()}` : '');
  const best = id === 'daily' ? readDailyRecord(dailySeed()) : preferences.scores[id];
  element('best-score').textContent = best ? `PERSONAL BEST / ${best.toLocaleString()}` : 'YOUR NEXT FRONTIER AWAITS';
}

function launch(): void {
  if (!world) return;
  void audio.unlock();
  controls.clear();
  controls.active = true;
  const wasRestored = restoredFlight !== null;
  flight = restoredFlight ?? createFlight(missionId);
  restoredFlight = null;
  missionId = flight.mission.id;
  flight.phase = 'flying';
  recorder = new FlightRecorder(flight);
  latestReplay = null;
  element<HTMLButtonElement>('review-flight').hidden = true;
  clearCheckpoint();
  checkpointTimer = 0;
  targeting.reset();
  tutorial.reset();
  element<HTMLDetailsElement>('tutorial-panel').open = window.innerHeight > 740 || window.innerWidth > 900;
  world.load(flight);
  world.setMenu(false);
  element('home').hidden = true;
  element('hud').hidden = false;
  element('pause-screen').hidden = true;
  element('result-screen').hidden = true;
  element('app').dataset.scene = 'flight';
  element('hud-mission').textContent = flight.mission.practice
    ? `FLIGHT SCHOOL · SECTOR ${String(practiceSectorNumber(flight.mission.seed)).padStart(2, '0')}`
    : flight.mission.name.toUpperCase();
  element('core-total').textContent = String(flight.mission.cores);
  element('core-progress').innerHTML = Array.from({ length: flight.mission.cores }, () => '<span></span>').join('');
  element('toast').classList.remove('visible');
  accumulator = hudTimer = 0;
  updateHUD();
  element<HTMLButtonElement>('pause-button').focus({ preventScroll: true });
  showToast(wasRestored ? 'Expedition restored. Follow your selected signal.' : 'Survey signal acquired. First core straight ahead.');
}

function pause(): void {
  if (!flight || flight.phase !== 'flying') return;
  flight.phase = 'paused';
  saveCheckpoint(flight);
  controls.active = false;
  controls.clear();
  audio.update(0, false, false);
  element('pause-screen').hidden = false;
  element<HTMLButtonElement>('resume-button').focus({ preventScroll: true });
  element('flight-state-label').textContent = 'FLIGHT PAUSED';
}

function resume(): void {
  if (!flight || flight.phase !== 'paused') return;
  flight.phase = 'flying';
  controls.active = true;
  controls.clear();
  element('pause-screen').hidden = true;
  element('flight-state-label').textContent = 'FLIGHT ACTIVE';
  element<HTMLButtonElement>('pause-button').focus({ preventScroll: true });
  accumulator = 0;
}

function home(): void {
  photo.exit();
  clearCheckpoint();
  element('restore-flight').hidden = true;
  flight = null;
  recorder = null;
  latestReplay = null;
  controls.active = false;
  controls.clear();
  world?.setMenu(true);
  world?.load(createFlight('survey'));
  audio.update(0, false, false);
  element('home').hidden = false;
  element('hud').hidden = true;
  element('pause-screen').hidden = true;
  element('result-screen').hidden = true;
  element('app').dataset.scene = 'menu';
  element('toast').classList.remove('visible');
  selectMission(missionId);
  element<HTMLButtonElement>('launch-button').focus({ preventScroll: true });
}

function showResult(): void {
  if (!flight) return;
  controls.active = false;
  controls.clear();
  const complete = flight.phase === 'complete';
  latestReplay = recorder?.finish(flight) ?? null;
  if (latestReplay) saveReplay(latestReplay);
  element<HTMLButtonElement>('review-flight').hidden = !latestReplay;
  replayViewer.renderArchive();
  renderDebrief(flight);
  clearCheckpoint();
  recordFlight(flight);
  const unlocked = unlockAchievements(flight);
  element('achievement-note').textContent = unlocked.length ? `Milestones earned: ${unlocked.map(a => a.title).join(' · ')}` : '';
  const score = flight.mission.practice ? 0 : complete ? flight.score : flight.collected * 1000;
  const previousBest = missionId === 'daily' ? readDailyRecord(flight.mission.seed) : preferences.scores[missionId] ?? 0;
  const newBest = complete && !flight.mission.practice && score > previousBest;
  if (newBest) {
    if (missionId === 'daily') saveDailyRecord(flight.mission.seed, score);
    else { preferences.scores[missionId] = score; savePreferences(preferences); }
  }
  element('result-eyebrow').textContent = complete ? 'EXPEDITION COMPLETE / MISSION DEBRIEF' : 'SIGNAL LOST / MISSION DEBRIEF';
  element('result-title').textContent = complete ? 'Welcome home.' : 'One more flight.';
  element('result-copy').textContent = complete ? 'All survey cores recovered. A little more of the unknown is known.' : flight.failure;
  element('result-score').textContent = score.toLocaleString();
  element('result-time').textContent = formatTime(flight.elapsed);
  element('result-cores').textContent = `${flight.collected} / ${flight.mission.cores}`;
  element('result-hull').textContent = `${Math.round(flight.hull)}%`;
  element('record-note').textContent = newBest ? 'A NEW PERSONAL BEST. STORED IN THIS BROWSER.' : complete ? `PERSONAL BEST / ${previousBest.toLocaleString()}` : 'THE FRONTIER WILL STILL BE HERE.';
  element('result-screen').hidden = false;
  element('target-marker').hidden = true;
  element('dock-button').hidden = true;
  element('toast').classList.remove('visible');
  element<HTMLButtonElement>('replay-button').focus({ preventScroll: true });
}

function continueFlightSchool(): boolean {
  if (!flight?.mission.practice || flight.phase !== 'complete') return false;
  const replay = recorder?.finish(flight) ?? null;
  if (replay) saveReplay(replay);
  const unlocked = unlockAchievements(flight);
  const next = advancePracticeSector(flight);
  if (!next) return false;
  flight = next;
  recorder = new FlightRecorder(flight);
  tutorial.skip();
  targeting.reset();
  world?.load(flight);
  element('hud-mission').textContent = `FLIGHT SCHOOL · SECTOR ${String(practiceSectorNumber(flight.mission.seed)).padStart(2, '0')}`;
  element('core-total').textContent = String(flight.mission.cores);
  element('core-progress').innerHTML = Array.from({ length: flight.mission.cores }, () => '<span></span>').join('');
  element('dock-button').hidden = true;
  replayViewer.renderArchive();
  saveCheckpoint(flight);
  updateHUD();
  showToast(unlocked.length
    ? `Flight school complete. Sector ${String(practiceSectorNumber(flight.mission.seed)).padStart(2, '0')} is ready.`
    : `Sector secured. Sector ${String(practiceSectorNumber(flight.mission.seed)).padStart(2, '0')} is ready.`);
  return true;
}

function updateHUD(): void {
  if (!flight || !world) return;
  element('core-count').textContent = String(flight.collected);
  const lesson = tutorial.update(flight, controls.bindings);
  element('tutorial-panel').hidden = !lesson.visible;
  element('lesson-progress').textContent = `FLIGHT SCHOOL · ${lesson.progress} / ${lesson.total}`;
  element('lesson-title').textContent = lesson.title;
  element('lesson-instruction').textContent = lesson.instruction;
  element('shield-button').textContent = shieldStatus(flight).replace('[F]', `[${keyHint('shield')}]`);
  element<HTMLButtonElement>('shield-button').disabled = flight.phase !== 'flying' || flight.shieldCooldown > 0 || flight.fuel < 25;
  element('flight-state-label').textContent = flight.phase === 'paused' ? 'FLIGHT PAUSED' : controls.gamepad.label.toUpperCase();
  const hazard = assessHazards(flight);
  if (element('hazard-warning').textContent !== hazard.message) element('hazard-warning').textContent = hazard.message;
  element('hazard-warning').dataset.severity = hazard.severity;
  element('mission-clock').textContent = flight.mission.practice ? 'OPEN' : formatTime(flight.mission.duration - flight.elapsed);
  element('mission-clock').classList.toggle('danger', !flight.mission.practice && flight.mission.duration - flight.elapsed < 30);
  element('ship-speed').textContent = Math.round(speed(flight)).toString().padStart(3, '0');
  element('hull-value').textContent = `${Math.round(flight.hull)}%`;
  element('fuel-value').textContent = `${Math.round(flight.fuel)}%`;
  element('heat-value').textContent = flight.overheated ? 'COOLING' : `${Math.round(flight.heat)}%`;
  element('heat-value').classList.toggle('danger', flight.overheated);
  element('hull-meter').style.width = `${flight.hull}%`;
  element('fuel-meter').style.width = `${flight.fuel}%`;
  element('hull-meter').classList.toggle('danger-meter', flight.hull < 35);
  element('fuel-meter').classList.toggle('boost-active', flight.boosting);
  const heading = (Math.round(flight.heading * 180 / Math.PI) % 360 + 360) % 360;
  element('heading-value').textContent = `${heading.toString().padStart(3, '0')}°`;
  element('core-progress').querySelectorAll('span').forEach((node, index) => node.classList.toggle('secured', flight!.cores[index].collected));
  const allCollected = flight.collected === flight.mission.cores;
  element('objective-title').textContent = allCollected ? 'Bring your ship home' : 'Recover survey cores';
  const docking = canDock(flight);
  element('dock-button').hidden = !docking || flight.phase !== 'flying';
  element('flight-hint').textContent = allCollected ? docking ? `Extraction ready. Press ${keyHint('dock')} or tap Dock.` : distance(flight.position) < 23 ? `Hold ${keyHint('brake')} to brake below 12 m/s.` : 'Follow the amber signal back to the station.' : 'Fly through the glowing cores to recover them.';
  const target = targeting.target(flight);
  element('target-label').textContent = target.label.toUpperCase();
  element('target-bearing').textContent = steeringAdvice(bearingTo(flight.position, flight.heading, target));
  element<HTMLButtonElement>('cycle-target').disabled = allCollected;
  element('target-distance').textContent = `${Math.round(distance(target, flight.position))} m`;
  const projected = world.project(target);
  const marker = element('target-marker');
  marker.hidden = !projected.visible || flight.phase === 'complete' || flight.phase === 'failed';
  marker.style.left = `${projected.x}px`;
  marker.style.top = `${projected.y - element('hud').offsetTop}px`;
  marker.classList.toggle('station-marker', allCollected);
  element('marker-text').textContent = `${allCollected ? 'STATION' : 'CORE'} / ${Math.round(distance(target, flight.position))} m`;
  drawRadar(element<HTMLCanvasElement>('radar'), flight);
}

function animate(now: number): void {
  const dt = Math.min((now - previousTime) / 1000, 0.1);
  previousTime = now;
  const input = controls.sample();
  if (flight?.phase === 'flying') {
    checkpointTimer += dt;
    if (checkpointTimer >= 5) { saveCheckpoint(flight); checkpointTimer = 0; }
    accumulator += dt;
    while (accumulator >= fixedStep && flight.phase === 'flying') {
      const events = stepFlight(flight, input, fixedStep);
      recorder?.capture(flight, events);
      accumulator -= fixedStep;
      for (const event of events) {
        audio.play(event.type);
        if (event.type === 'collect') {
          world?.burst(flight.cores[event.id]);
          showToast(flight.collected === flight.mission.cores ? 'Every core secured. Return to the extraction station.' : `Survey core secured. ${flight.collected} of ${flight.mission.cores} recovered.`);
        } else if (event.type === 'supply') {
          world?.burst(flight.position);
          showToast(event.kind === 'repair' ? 'Repair kit recovered · hull restored by up to 25%.' : 'Reserve cell recovered · boost reserve restored by up to 45%.');
        } else if (event.type === 'impact') {
          world?.burst(flight.position, true);
          const flash = element('damage-flash');
          flash.classList.remove('flash');
          void flash.offsetWidth;
          flash.classList.add('flash');
          showToast(`Collision detected. Hull integrity ${Math.round(flight.hull)}%.`);
        } else if (event.type !== 'complete' || !continueFlightSchool()) { showResult(); }
      }
    }
  } else { accumulator = 0; }
  world?.render(flight, dt, input.steer);
  audio.update(flight ? speed(flight) : 0, flight?.boosting ?? false, flight?.phase === 'flying');
  hudTimer += dt;
  if (flight && hudTimer > 0.1) { updateHUD(); hudTimer = 0; }
  requestAnimationFrame(animate);
}

element('launch-button').addEventListener('click', launch);
element('skip-tutorial').addEventListener('click', () => { tutorial.skip(); updateHUD(); });
element('restore-flight').addEventListener('click', () => {
  restoredFlight = readCheckpoint();
  if (restoredFlight) launch();
  else { element('restore-flight').hidden = true; showToast('That saved expedition is unavailable. Start a new flight.'); }
});
element('save-exit').addEventListener('click', () => {
  if (!flight) return;
  const saved = flight;
  home();
  const stored = saveCheckpoint(saved);
  element('restore-flight').hidden = !stored;
  showToast(stored ? 'Expedition saved in this browser.' : 'Browser storage is unavailable. The expedition could not be saved.');
});
window.addEventListener('beforeunload', () => { if (flight) saveCheckpoint(flight); });
function cycleTarget(): void {
  if (!flight || flight.phase !== 'flying') return;
  const target = targeting.cycle(flight);
  showToast(`Tracking ${target.label.toLowerCase()}.`);
  updateHUD();
}
element('cycle-target').addEventListener('click', cycleTarget);
function changeCamera(): void {
  flightSettings.camera = nextCameraMode(flightSettings.camera);
  world?.setCamera(flightSettings.camera);
  element('camera-button').textContent = `Camera · ${flightSettings.camera} [${keyHint('camera')}]`;
  saveFlightSettings(flightSettings);
}
element('camera-button').addEventListener('click', changeCamera);
function pulseShield(): void {
  if (flight && activateShield(flight)) {
    showToast('Shield pulse active · impacts absorbed for 2.5 seconds.');
    updateHUD();
  }
}
element('shield-button').addEventListener('click', pulseShield);
element('pause-button').addEventListener('click', pause);
element('resume-button').addEventListener('click', resume);
element('pause-restart').addEventListener('click', launch);
element('replay-button').addEventListener('click', launch);
element('return-home').addEventListener('click', home);
element('result-home').addEventListener('click', home);
element('audio-button').addEventListener('click', toggleAudio);
element('sound-setting').addEventListener('click', toggleAudio);
element('retry-graphics').addEventListener('click', () => window.location.reload());
element('dock-button').addEventListener('click', () => {
  if (!flight || flight.phase !== 'flying' || !canDock(flight)) return;
  const events = stepFlight(flight, { thrust: 0, steer: 0, boost: false, brake: true, dock: true }, fixedStep);
  recorder?.capture(flight, events);
  if (events.some(event => event.type === 'complete')) {
    audio.play('complete');
    if (!continueFlightSchool()) showResult();
  }
});
document.querySelectorAll<HTMLButtonElement>('[data-mission]').forEach(button => button.addEventListener('click', () => selectMission(button.dataset.mission as MissionId)));
for (const quality of ['low', 'high'] as const) {
  element(`quality-${quality}`).addEventListener('click', () => {
    preferences.quality = quality;
    world?.setQuality(quality);
    savePreferences(preferences);
    updateQualityUI();
  });
}
function updateQualityUI(): void {
  for (const quality of ['low', 'high']) element(`quality-${quality}`).setAttribute('aria-pressed', String(preferences.quality === quality));
}
function openDialog(id: string): void {
  dialogTrigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  modalPaused = flight?.phase === 'flying';
  if (modalPaused) pause();
  element<HTMLDialogElement>(id).showModal();
}
element('manual-button').addEventListener('click', () => openDialog('manual-dialog'));
function openMap(): void {
  if (!flight || (flight.phase !== 'flying' && flight.phase !== 'paused')) return;
  renderTacticalMap(flight, targeting);
  openDialog('map-dialog');
}
element('map-button').addEventListener('click', openMap);
element('sector-map').addEventListener('click', event => {
  if (!flight) return;
  const point = mapCoordinates(element<HTMLCanvasElement>('sector-map'), event.clientX, event.clientY);
  const nearest = flight.cores.filter(core => !core.collected).sort((a, b) => distance(a, point) - distance(b, point))[0];
  if (nearest && distance(nearest, point) < 45 && targeting.select(flight, nearest.id)) {
    renderTacticalMap(flight, targeting);
    updateHUD();
  }
});
element('records-button').addEventListener('click', () => { renderAchievements(); renderJournal(); replayViewer.renderArchive(); openDialog('records-dialog'); });
element('review-flight').addEventListener('click', () => {
  if (!latestReplay) return;
  replayViewer.renderArchive();
  openDialog('records-dialog');
  replayViewer.show(latestReplay);
});
element('export-journal').addEventListener('click', exportJournal);
element('settings-button').addEventListener('click', () => openDialog('settings-dialog'));
document.querySelectorAll<HTMLButtonElement>('[data-close-dialog]').forEach(button => button.addEventListener('click', () => button.closest('dialog')?.close()));
document.querySelectorAll<HTMLDialogElement>('dialog').forEach(dialog => {
  dialog.addEventListener('close', () => {
    if (modalPaused) { modalPaused = false; resume(); }
    dialogTrigger?.focus({ preventScroll: true });
    dialogTrigger = null;
  });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
});
element('fullscreen-button').addEventListener('click', () => {
  if (document.fullscreenElement) void document.exitFullscreen();
  else void document.documentElement.requestFullscreen().catch(() => showToast('Fullscreen is unavailable in this browser window.'));
});
document.addEventListener('fullscreenchange', () => element('fullscreen-button').setAttribute('aria-label', document.fullscreenElement ? 'Exit fullscreen' : 'Enter fullscreen'));
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
window.addEventListener('blur', pause);
updateAudioUI();
updateQualityUI();
selectMission('survey');
updateKeyboardHints();
element('app').dataset.scene = 'menu';
try {
  world = new OrbitalWorld(element('universe'), preferences.quality);
  world.setCamera(flightSettings.camera);
  applyAccessibility();
  applyHangar();
  world.renderer.domElement.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    pause();
    element('unsupported-screen').hidden = false;
  });
  requestAnimationFrame(animate);
} catch (error) {
  console.error('Orbital Frontier could not initialize WebGL.', error);
  element('unsupported-screen').hidden = false;
  element<HTMLButtonElement>('launch-button').disabled = true;
}
