import { saveFlightSettings, type FlightSettings } from '../game/settings';
import { element } from './interface';

export function installAccessibility(settings: FlightSettings, applyMotion: (mode: FlightSettings['motion']) => void): () => void {
  element('settings-dialog').insertAdjacentHTML('beforeend', `
    <div class="setting-row"><label for="motion-setting">Camera motion</label><select id="motion-setting"><option value="system">Use device preference</option><option value="reduced">Reduce motion</option><option value="full">Full motion</option></select></div>
    <div class="setting-row"><label for="contrast-setting">Higher instrument contrast</label><input id="contrast-setting" type="checkbox"></div>
    <div class="setting-row"><label for="large-text-setting">Larger instrument labels</label><input id="large-text-setting" type="checkbox"></div>`);
  const motion = element<HTMLSelectElement>('motion-setting');
  const contrast = element<HTMLInputElement>('contrast-setting');
  const largeText = element<HTMLInputElement>('large-text-setting');
  motion.value = settings.motion;
  contrast.checked = settings.contrast;
  largeText.checked = settings.largeText;
  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  const apply = () => {
    const root = element('app');
    root.dataset.motion = settings.motion === 'reduced' || (settings.motion === 'system' && media.matches) ? 'reduced' : 'full';
    root.dataset.contrast = String(settings.contrast);
    root.dataset.largeText = String(settings.largeText);
    applyMotion(settings.motion);
  };
  const save = () => {
    settings.motion = motion.value as FlightSettings['motion'];
    settings.contrast = contrast.checked;
    settings.largeText = largeText.checked;
    saveFlightSettings(settings);
    apply();
  };
  for (const control of [motion, contrast, largeText]) control.addEventListener('change', save);
  media.addEventListener('change', apply);
  apply();
  return apply;
}
