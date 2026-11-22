import { debriefScore, reviewFlight } from '../game/debrief';
import type { FlightState } from '../game/model';
import { element } from './interface';

export function installDebrief(): void {
  document.querySelector('.result-stats')!.insertAdjacentHTML('afterend', `
    <details class="debrief-details">
      <summary>Flight analysis · <span id="flight-grade"></span></summary>
      <p id="review-feedback"></p>
      <dl>
        <dt>Core recovery</dt><dd id="points-recovery"></dd>
        <dt>Hull preservation</dt><dd id="points-hull"></dd>
        <dt>Extraction time</dt><dd id="points-time"></dd>
        <dt>Distance flown</dt><dd id="review-distance"></dd>
        <dt>Average / peak speed</dt><dd id="review-speed"></dd>
        <dt>Time spent boosting</dt><dd id="review-boost"></dd>
        <dt>Total hull damage</dt><dd id="review-damage"></dd>
      </dl>
      <p class="manual-footnote">S: no damage and at least half the window remaining. A: 80% hull and a quarter remaining. B: 50% hull. C: a completed extraction. Practice and unfinished flights have no completion grade.</p>
    </details>`);
}

export function renderDebrief(state: FlightState): void {
  const score = debriefScore(state);
  const review = reviewFlight(state);
  element('flight-grade').textContent = review.grade;
  element('review-feedback').textContent = review.feedback;
  element('points-recovery').textContent = score.recovery.toLocaleString();
  element('points-hull').textContent = score.preservation.toLocaleString();
  element('points-time').textContent = score.extraction.toLocaleString();
  element('review-distance').textContent = `${Math.round(state.metrics.travelled)} m`;
  element('review-speed').textContent = `${Math.round(review.averageSpeed)} / ${Math.round(state.metrics.maxSpeed)} m/s`;
  element('review-boost').textContent = `${state.metrics.boostSeconds.toFixed(1)} s · ${Math.round(review.boostShare * 100)}%`;
  element('review-damage').textContent = `${state.metrics.damageTaken}%`;
  const details = document.querySelector<HTMLDetailsElement>('.debrief-details');
  if (details) details.open = false;
}
