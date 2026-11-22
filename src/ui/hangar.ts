import { getLivery, LIVERIES, type Livery } from '../game/livery';
import { saveFlightSettings, type FlightSettings } from '../game/settings';
import { element } from './interface';

export function installHangar(settings: FlightSettings, paint: (livery: Livery) => void): () => void {
  element('settings-dialog').insertAdjacentHTML('beforeend', `
    <fieldset class="hangar-panel">
      <legend>Pathfinder hangar</legend>
      <label for="livery-setting">Ship finish</label>
      <select id="livery-setting">${LIVERIES.map(livery => `<option value="${livery.id}">${livery.title}</option>`).join('')}</select>
      <div id="livery-swatches" class="livery-swatches" aria-hidden="true"></div>
      <p id="livery-description"></p>
      <p class="manual-footnote">Finishes change your hull, trim, canopy and engine lighting. Flight performance stays the same.</p>
    </fieldset>`);
  const select = element<HTMLSelectElement>('livery-setting');
  select.value = settings.livery;
  const apply = () => {
    const livery = getLivery(settings.livery);
    paint(livery);
    element('livery-description').textContent = livery.description;
    element('livery-swatches').replaceChildren();
    for (const color of [livery.hull, livery.trim, livery.engine, livery.canopy]) {
      const swatch = document.createElement('span');
      swatch.style.backgroundColor = `#${color.toString(16).padStart(6, '0')}`;
      element('livery-swatches').append(swatch);
    }
  };
  select.addEventListener('change', () => {
    settings.livery = getLivery(select.value).id;
    saveFlightSettings(settings);
    apply();
  });
  apply();
  return apply;
}
