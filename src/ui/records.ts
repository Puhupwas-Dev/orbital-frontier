import { ACHIEVEMENTS, readAchievements } from '../game/achievements';
import { element, icon } from './interface';

export function installRecords(): void {
  document.querySelector('.topbar nav')!.insertAdjacentHTML('beforeend', `<button id="records-button" class="icon-button" aria-label="Open pilot log">${icon('orbit')}</button>`);
  element('app').insertAdjacentHTML('beforeend', `
    <dialog id="records-dialog" class="modal" aria-labelledby="records-title">
      <div class="dialog-heading"><span class="eyebrow">PILOT LOG</span><button class="icon-button" data-close-dialog aria-label="Close pilot log">${icon('close')}</button></div>
      <h2 id="records-title">Marks of the frontier.</h2>
      <p>Milestones earned through flying. Stored only in this browser.</p>
      <ul id="achievement-list" class="record-list"></ul>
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
