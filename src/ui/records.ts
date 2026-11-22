import { ACHIEVEMENTS, readAchievements } from '../game/achievements';
import { element, icon } from './interface';
import { readJournal } from '../game/journal';
import { formatTime, MISSIONS } from '../game/model';

export function installRecords(): void {
  document.querySelector('.topbar nav')!.insertAdjacentHTML('beforeend', `<button id="records-button" class="icon-button" aria-label="Open pilot log">${icon('orbit')}</button>`);
  element('app').insertAdjacentHTML('beforeend', `
    <dialog id="records-dialog" class="modal" aria-labelledby="records-title">
      <div class="dialog-heading"><span class="eyebrow">PILOT LOG</span><button class="icon-button" data-close-dialog aria-label="Close pilot log">${icon('close')}</button></div>
      <h2 id="records-title">Marks of the frontier.</h2>
      <p>Milestones earned through flying. Stored only in this browser.</p>
      <ul id="achievement-list" class="record-list"></ul>
      <h3>Recent expeditions</h3>
      <p>Your last twenty completed or failed flights.</p>
      <ol id="journal-list" class="record-list"></ol>
      <button id="export-journal" class="secondary-button">Export flight log</button>
    </dialog>`);
}

export function renderAchievements(): void {
  const earned = readAchievements();
  const list = element('achievement-list');
  list.replaceChildren();
  for (const achievement of ACHIEVEMENTS) {
    const item = document.createElement('li');
    const title = document.createElement('strong');
    const description = document.createElement('span');
    title.textContent = `${earned[achievement.id] ? '✓' : '○'} ${achievement.title}`;
    description.textContent = achievement.description;
    item.classList.toggle('earned', !!earned[achievement.id]);
    item.append(title, description);
    list.append(item);
  }
}

export function renderJournal(): void {
  const list = element('journal-list');
  list.replaceChildren();
  const entries = readJournal();
  if (!entries.length) {
    const item = document.createElement('li');
    item.textContent = 'Your first debrief will appear here.';
    list.append(item);
  }
  for (const entry of entries) {
    const item = document.createElement('li');
    const title = document.createElement('strong');
    const details = document.createElement('span');
    const mission = MISSIONS.find(m => m.id === entry.mission)!;
    title.textContent = `${entry.completed ? '✓' : '×'} ${mission.name} · ${entry.score.toLocaleString()} points`;
    details.textContent = `${new Date(entry.date).toLocaleDateString()} · ${formatTime(entry.elapsed)} · ${entry.cores}/${mission.cores} cores · ${entry.hull}% hull · ${entry.travelled} m flown · peak ${entry.maxSpeed} m/s`;
    item.append(title, details);
    list.append(item);
  }
}
