import './style.css';
import { FlightControls } from './game/input';
import { FlightAudio } from './game/audio';
import {
  advancePracticeSector,
  canDock,
  createFlight,
  distance,
  formatTime,
  MISSIONS,
  practiceSectorNumber,
  primaryCoreCount,
  speed,
  stepFlight,
  type FlightState,
  type Mission,
  type MissionId,
} from './game/model';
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
import { awardPilotXp, createDefaultProfile, evaluateCertifications, getShipDefinition } from './game/progression';
import { createDefaultDifficulty } from './game/difficulty';
import { autosaveProfile, loadFromSlot } from './game/saves';
import { adjustReputation } from './game/factions';
import { discoverConnectedSectors } from './game/sectors';
import { completeCampaignChapter, discoverEnvironmentalLog } from './game/campaign';
import { evaluateChallenges } from './game/challenges';
import { RadioComms, RADIO_TEMPLATES } from './game/radio';
import { POWER_PRESETS } from './game/systems';
import { dockingGuidanceText } from './game/docking';
import { AdaptivePerformanceMonitor, createDefaultPerformance } from './game/performance';
import { HangarBayUI } from './ui/hangar_bay';
import { SectorAtlasUI } from './ui/sector_atlas';
import { FactionsStoryUI } from './ui/factions_panel';
import { CareerAndSavesUI } from './ui/career_panel';
import { renderDebriefFlightPath, showCinematicIntro } from './ui/cinematic';
import { CodexModalUI } from './ui/codex_ui';
import { MissionBoardUI } from './ui/mission_board_ui';
import { ErrorRecoveryUI } from './ui/error_recovery_ui';
import { StationServicesUI } from './ui/station_services_ui';
import { SignalDecoderUI } from './ui/signal_decoder_ui';
import { renderLandingShowcase } from './ui/landing_showcase';
import { TacticalScenariosUI } from './ui/tactical_scenarios_ui';
import type { AudioChannels, DifficultySettings, PerformanceSettings, PilotProfile } from './game/types';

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
const radio = new RadioComms();
const perfMonitor = new AdaptivePerformanceMonitor();

const autosaved = loadFromSlot('autosave');
let pilotProfile: PilotProfile = autosaved.ok ? autosaved.profile : createDefaultProfile();
let difficultySettings: DifficultySettings = autosaved.ok ? autosaved.difficulty : createDefaultDifficulty();
let performanceSettings: PerformanceSettings = createDefaultPerformance();
let audioChannels: AudioChannels = audio.getChannels();
let customContractMission: Mission | undefined;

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

function syncPilotHeader(): void {
  element('pilot-rank-badge').textContent = `R${pilotProfile.rank}`;
  element('pilot-credits-badge').textContent = `${pilotProfile.credits.toLocaleString()} CR`;
  const ship = getShipDefinition(pilotProfile.activeShip);
  element('home-ship-name').textContent = (pilotProfile.appearance.shipName || ship.name).toUpperCase();
  element('hud-ship-name').textContent = (pilotProfile.appearance.shipName || ship.name).toUpperCase();
  element('hud-ship-callsign').textContent = ship.callsign;
  element('app').dataset.cockpitTheme = pilotProfile.appearance.cockpitTheme;
  const slot = document.getElementById('landing-showcase-slot');
  if (slot) renderLandingShowcase(slot, pilotProfile);
  autosaveProfile(pilotProfile, difficultySettings);
}

const codexUI = new CodexModalUI();
const stationServicesUI = new StationServicesUI(() => pilotProfile, syncPilotHeader, showToast);
const signalDecoderUI = new SignalDecoderUI(() => pilotProfile, syncPilotHeader, showToast);
const tacticalScenariosUI = new TacticalScenariosUI((mission, diff) => {
  customContractMission = mission;
  difficultySettings = diff;
  missionId = mission.id;
  launch();
});
const missionBoardUI = new MissionBoardUI(() => pilotProfile, mission => {
  customContractMission = mission;
  missionId = mission.id;
  launch();
});
const errorRecoveryUI = new ErrorRecoveryUI(() => {
  pilotProfile = createDefaultProfile();
  difficultySettings = createDefaultDifficulty();
  syncPilotHeader();
  showToast('Safe default profile restored.');
});
const hangarBayUI = new HangarBayUI(() => pilotProfile, {
  onUpdate: syncPilotHeader,
  onToast: showToast,
});

const sectorAtlasUI = new SectorAtlasUI(
  () => pilotProfile,
  mission => {
    customContractMission = mission;
    missionId = mission.id;
    launch();
  }
);

const factionsStoryUI = new FactionsStoryUI(
  () => pilotProfile,
  syncPilotHeader,
  mission => {
    customContractMission = mission;
    missionId = mission.id;
    launch();
  }
);

const careerSavesUI = new CareerAndSavesUI(
  () => pilotProfile,
  () => difficultySettings,
  () => audioChannels,
  () => performanceSettings,
  {
    onProfileReplaced: (p, d) => {
      pilotProfile = p;
      difficultySettings = d;
      syncPilotHeader();
    },
    onDifficultyChange: d => {
      difficultySettings = d;
      autosaveProfile(pilotProfile, difficultySettings);
    },
    onAudioChange: ch => {
      audioChannels = ch;
      audio.setChannels(ch);
    },
    onPerformanceChange: perf => {
      performanceSettings = perf;
      world?.applyPerformance(perf);
    },
    onToast: showToast,
  }
);

const photo = new PhotoStudio({
  flight: () => flight,
  pause,
  resume,
  camera: (camera, fov) => world?.setPhoto(camera, fov),
  capture: () => world?.capturePhoto(),
  toast: showToast,
});

const controls = new FlightControls(key => {
  if (document.querySelector('dialog[open]')) return;
  if (photo.active) { if (key === 'Escape' || key === 'KeyP') photo.exit(); return; }
  if (key === 'KeyP') { photo.toggle(); return; }
  if (key === 'KeyM') toggleAudio();
  if (key === 'KeyQ') cycleTarget();
  if (key === 'KeyC') changeCamera();
  if (key === 'KeyF') pulseShield();
  if (key === 'KeyT') openMap();
  if (flight && key === 'Digit1') { flight.power = { ...POWER_PRESETS.balanced }; showToast('Power: Balanced'); }
  if (flight && key === 'Digit2') { flight.power = { ...POWER_PRESETS.pursuit }; showToast('Power: Engines'); }
  if (flight && key === 'Digit3') { flight.power = { ...POWER_PRESETS.defense }; showToast('Power: Shields'); }
  if (flight && key === 'Digit4') { flight.power = { ...POWER_PRESETS.salvage }; showToast('Power: Salvage'); }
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
    'Z X', 'V', 'G', 'R', keyHint('boost'), keyHint('brake'), 'Esc',
  ];
  hints.forEach((hint, index) => { if (labels[index]) hint.textContent = labels[index]; });
  const manual = document.querySelectorAll('.controls-list kbd');
  const actions: KeyAction[] = ['thrust', 'reverse', 'left', 'boost', 'brake', 'dock', 'mute'];
  manual.forEach((hint, index) => {
    if (index === 6) hint.textContent = 'Esc';
    else if (index === 2) hint.textContent = `${keyHint('left')} / ${keyHint('right')}`;
    else hint.textContent = bindingLabel(controls.bindings, actions[index > 6 ? index - 1 : index]);
  });
  element('manual-shortcuts').textContent = `${keyHint('signal')} selects the next signal. ${keyHint('camera')} changes camera. ${keyHint('shield')} activates a shield pulse. G engages tractor beam. R repairs emergencies. Z/X strafes, V dashes, B quick-turns. 1-4 shifts power. ${keyHint('map')} opens the sector map.`;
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
  customContractMission = undefined;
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
  const wasRestored = restoredFlight !== null;
  flight = restoredFlight ?? createFlight(missionId, undefined, {
    profile: pilotProfile,
    difficulty: difficultySettings,
    customMission: customContractMission,
  });
  restoredFlight = null;
  customContractMission = undefined;
  missionId = flight.mission.id;
  flight.phase = 'flying';
  recorder = new FlightRecorder(flight);
  latestReplay = null;
  element<HTMLButtonElement>('review-flight').hidden = true;
  clearCheckpoint();
  checkpointTimer = 0;
  targeting.reset();
  tutorial.reset();
  radio.clear();
  audio.setMusicIntensity('exploration');
  const launchLine = RADIO_TEMPLATES.launch[0];
  radio.push(launchLine[0], launchLine[1], launchLine[2], 'routine', 5.0);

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
  const req = primaryCoreCount(flight);
  element('core-total').textContent = String(req);
  element('core-progress').innerHTML = Array.from({ length: req }, () => '<span></span>').join('');
  element('toast').classList.remove('visible');
  accumulator = hudTimer = 0;
  syncPilotHeader();
  updateHUD();

  if (wasRestored) {
    controls.active = true;
    showToast('Expedition restored. Follow your selected signal.');
  } else {
    controls.active = false;
    showCinematicIntro(flight.mission, () => {
      controls.active = true;
      element<HTMLButtonElement>('pause-button').focus({ preventScroll: true });
      showToast('Survey signal acquired. First target straight ahead.');
    });
  }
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
  syncPilotHeader();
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

  if (complete && !flight.mission.practice) {
    pilotProfile.credits += flight.creditsEarned;
    pilotProfile.totalContracts++;
    pilotProfile.totalOptionalCargo += flight.optionalCollected;
    if (flight.mission.category === 'rescue') {
      pilotProfile.rescuedPilots += flight.collected;
    }
    if (flight.mission.faction) {
      adjustReputation(pilotProfile, flight.mission.faction, 12);
    }
    if (flight.mission.sectorId) {
      discoverConnectedSectors(pilotProfile, flight.mission.sectorId);
    }
    if (flight.mission.chainId === 'kepler_anomaly' && flight.mission.chainStep) {
      completeCampaignChapter(pilotProfile, flight.mission.chainStep);
    }
    awardPilotXp(pilotProfile, 220 + flight.collected * 40 + flight.optionalCollected * 90);
    const remainingSec = Math.max(0, flight.mission.duration - flight.elapsed);
    evaluateCertifications(pilotProfile, flight.metrics.maxSpeed, remainingSec);
    evaluateChallenges(flight, pilotProfile);
    syncPilotHeader();
  }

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
  element('result-copy').textContent = complete ? 'All targets recovered. The frontier logs your flight.' : flight.failure;
  element('result-score').textContent = score.toLocaleString();
  element('result-credits').textContent = `+${flight.creditsEarned.toLocaleString()} CR`;
  element('result-time').textContent = formatTime(flight.elapsed);
  element('result-cores').textContent = `${flight.collected} / ${primaryCoreCount(flight)}`;
  element('result-hull').textContent = `${Math.round(flight.hull)}%`;
  element('result-optional').textContent = String(flight.optionalCollected);
  renderDebriefFlightPath(element<HTMLCanvasElement>('debrief-path-canvas'), flight);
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
  const req = primaryCoreCount(flight);
  element('core-total').textContent = String(req);
  element('core-progress').innerHTML = Array.from({ length: req }, () => '<span></span>').join('');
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
  const req = primaryCoreCount(flight);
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
  element('hull-meter').style.width = `${Math.min(100, (flight.hull / flight.maxHull) * 100)}%`;
  element('fuel-meter').style.width = `${Math.min(100, (flight.fuel / flight.maxFuel) * 100)}%`;
  element('hull-meter').classList.toggle('danger-meter', flight.hull < 35);
  element('fuel-meter').classList.toggle('boost-active', flight.boosting);

  element('pwr-eng').textContent = `ENG ${flight.power.engines}%`;
  element('pwr-shd').textContent = `SHD ${flight.power.shields}%`;
  element('pwr-sal').textContent = `SAL ${flight.power.salvage}%`;
  element('tractor-status').textContent = flight.tractor.pulling
    ? `LOCKED · ${Math.round(flight.tractor.distance)}m`
    : flight.tractor.active
      ? 'SCANNING'
      : 'STANDBY';

  const activeEmergency = flight.emergencies.find(e => e.active);
  const emBanner = element('emergency-banner');
  emBanner.hidden = !activeEmergency;
  if (activeEmergency) {
    element('emergency-title').textContent = activeEmergency.label;
    element('emergency-desc').textContent = activeEmergency.description;
    element('emergency-progress').style.width = `${Math.min(100, (activeEmergency.repairProgress / activeEmergency.repairRequired) * 100)}%`;
  }

  const radioMsg = radio.active();
  const radioBanner = element('radio-banner');
  radioBanner.hidden = !radioMsg || !audioChannels.subtitles;
  if (radioMsg && audioChannels.subtitles) {
    element('radio-speaker').textContent = `${radioMsg.speaker.toUpperCase()} · ${radioMsg.channel}`;
    element('radio-text').textContent = radioMsg.text;
  }

  const heading = (Math.round(flight.heading * 180 / Math.PI) % 360 + 360) % 360;
  element('heading-value').textContent = `${heading.toString().padStart(3, '0')}°`;
  element('core-progress').querySelectorAll('span').forEach((node, index) => {
    const c = flight!.cores.filter(core => !core.optional)[index];
    if (c) node.classList.toggle('secured', c.collected);
  });

  const allCollected = flight.collected >= req;
  element('objective-title').textContent = allCollected ? 'Bring your ship home' : 'Recover primary targets';
  const docking = canDock(flight);
  element('dock-button').hidden = !docking || flight.phase !== 'flying';
  element('docking-corridor-status').textContent = dockingGuidanceText(flight.docking, docking);
  element('flight-hint').textContent = allCollected
    ? docking
      ? `Extraction ready. Press ${keyHint('dock')} or tap Dock.`
      : distance(flight.position) < 23
        ? `Hold ${keyHint('brake')} to brake below 12 m/s.`
        : 'Follow the amber signal into the landing corridor.'
    : 'Fly through targets or hold G for tractor beam recovery.';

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
  element('marker-text').textContent = `${allCollected ? 'STATION' : 'TARGET'} / ${Math.round(distance(target, flight.position))} m`;
  drawRadar(element<HTMLCanvasElement>('radar'), flight);
}

function animate(now: number): void {
  const rawDt = Math.max(0.001, (now - previousTime) / 1000);
  const dt = Math.min(rawDt, 0.1);
  previousTime = now;

  if (perfMonitor.sampleFrame(rawDt * 1000, performanceSettings, dt)) {
    world?.applyPerformance(performanceSettings);
  }

  const input = controls.sample();
  if (flight?.phase === 'flying') {
    radio.step(dt);
    checkpointTimer += dt;
    if (checkpointTimer >= 5) { saveCheckpoint(flight); checkpointTimer = 0; }
    accumulator += dt;
    while (accumulator >= fixedStep && flight.phase === 'flying') {
      const events = stepFlight(flight, input, fixedStep, {
        difficulty: difficultySettings,
        profile: pilotProfile,
      });
      recorder?.capture(flight, events);
      accumulator -= fixedStep;
      for (const event of events) {
        audio.play(event.type);
        if (event.type === 'collect') {
          world?.burst(flight.cores[event.id]);
          const allDone = flight.collected >= primaryCoreCount(flight);
          if (allDone) {
            audio.setMusicIntensity('extraction');
            const line = RADIO_TEMPLATES.readyToDock[0];
            radio.push(line[0], line[1], line[2], 'routine', 5.0);
          }
          showToast(allDone ? 'Every primary target secured. Return to the landing corridor.' : `Target secured. ${flight.collected} of ${primaryCoreCount(flight)} recovered.`);
        } else if (event.type === 'supply') {
          world?.burst(flight.position);
          showToast(event.kind === 'repair' ? 'Repair kit recovered · hull restored.' : 'Reserve cell recovered · boost reserve restored.');
        } else if (event.type === 'impact') {
          if (event.nx !== undefined && event.nz !== undefined) {
            world?.emitDirectionalImpact(flight.position.x, flight.position.z, event.nx, event.nz);
          } else {
            world?.burst(flight.position, true);
          }
          const flash = element('damage-flash');
          flash.classList.remove('flash');
          void flash.offsetWidth;
          flash.classList.add('flash');
          showToast(`Collision detected. Hull integrity ${Math.round(flight.hull)}%.`);
        } else if (event.type === 'emergency') {
          audio.setMusicIntensity('danger');
          const line = RADIO_TEMPLATES.emergency[0];
          radio.push(line[0], line[1], line[2], 'alert', 6.0);
          showToast(`Emergency: ${event.kind.replace('_', ' ')}! Hold R to repair.`);
        } else if (event.type === 'repaired') {
          audio.setMusicIntensity(flight.collected >= primaryCoreCount(flight) ? 'extraction' : 'exploration');
          showToast('Subsystem repaired and online.');
        } else if (event.type === 'landmark') {
          const lm = flight.landmarks.find(l => l.id === event.id);
          if (lm?.logId) discoverEnvironmentalLog(pilotProfile, lm.logId);
          showToast(`Landmark discovered: ${lm?.name ?? 'Orbital Relic'}.`);
        } else if (event.type === 'env_event') {
          const line = RADIO_TEMPLATES.envEvent[0];
          radio.push(line[0], line[1], line[2], 'alert', 5.0);
          showToast(`Environmental alert: ${event.kind.replace('_', ' ').toUpperCase()}`);
        } else if (event.type !== 'complete' || !continueFlightSchool()) {
          showResult();
        }
      }
    }
  } else {
    accumulator = 0;
  }

  world?.render(flight, dt, input.steer);
  audio.update(flight ? speed(flight) : 0, flight?.boosting ?? false, flight?.phase === 'flying');
  hudTimer += dt;
  if (flight && hudTimer > 0.1) { updateHUD(); hudTimer = 0; }
  requestAnimationFrame(animate);
}

element('launch-button').addEventListener('click', launch);
element('open-hangar-btn').addEventListener('click', () => hangarBayUI.open());
element('card-hangar').addEventListener('click', () => hangarBayUI.open());
element('open-atlas-btn').addEventListener('click', () => sectorAtlasUI.open());
element('card-atlas').addEventListener('click', () => sectorAtlasUI.open());
element('open-factions-btn').addEventListener('click', () => factionsStoryUI.open());
element('card-story').addEventListener('click', () => factionsStoryUI.open());
element('open-career-btn').addEventListener('click', () => careerSavesUI.open());
element('open-codex-btn').addEventListener('click', () => codexUI.open());
element('open-chains-btn').addEventListener('click', () => missionBoardUI.open());
element('card-services')?.addEventListener('click', () => stationServicesUI.open());
element('card-decoder')?.addEventListener('click', () => signalDecoderUI.open());
element('open-trials-btn')?.addEventListener('click', () => tacticalScenariosUI.open());

document.querySelectorAll<HTMLButtonElement>('[data-power-preset]').forEach(btn => {
  btn.addEventListener('click', () => {
    if (!flight) return;
    const preset = btn.dataset.powerPreset as keyof typeof POWER_PRESETS;
    flight.power = { ...POWER_PRESETS[preset] };
    updateHUD();
  });
});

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
  showToast(stored ? 'Expedition saved in this browser.' : 'Browser storage is unavailable.');
});
window.addEventListener('beforeunload', () => {
  if (flight) saveCheckpoint(flight);
  const slot = document.getElementById('landing-showcase-slot');
  if (slot) renderLandingShowcase(slot, pilotProfile);
  autosaveProfile(pilotProfile, difficultySettings);
});

function cycleTarget(): void {
  if (!flight || flight.phase !== 'flying') return;
  const target = targeting.cycle(flight);
  audio.play('scanner');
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
    showToast('Shield pulse active · impacts absorbed.');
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
  const events = stepFlight(flight, { thrust: 0, steer: 0, boost: false, brake: true, dock: true }, fixedStep, {
    difficulty: difficultySettings,
    profile: pilotProfile,
  });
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
syncPilotHeader();
updateKeyboardHints();
element('app').dataset.scene = 'menu';

try {
  world = new OrbitalWorld(element('universe'), preferences.quality);
  world.setCamera(flightSettings.camera);
  world.onDistortionChange(level => {
    const el = element('hazard-distortion');
    el.style.opacity = performanceSettings.screenDistortion ? String(level * 0.45) : '0';
  });
  applyAccessibility();
  applyHangar();
  world.renderer.domElement.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    pause();
    element('unsupported-screen').hidden = false;
  errorRecoveryUI.open('webgl');
  });
  requestAnimationFrame(animate);
} catch (error) {
  console.error('Orbital Frontier could not initialize WebGL.', error);
  element('unsupported-screen').hidden = false;
  errorRecoveryUI.open('webgl');
  element<HTMLButtonElement>('launch-button').disabled = true;
}
