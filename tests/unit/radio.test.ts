import { describe, expect, it } from 'vitest';
import { RadioComms } from '../../src/game/radio';

describe('radio comms', () => {
  it('queues routine transmissions and prioritizes alerts', () => {
    const radio = new RadioComms();
    radio.push('Vance', 'ATC', 'Launch clear', 'routine', 3);
    radio.push('Relay', 'NET', 'Signal locked', 'routine', 3);
    expect(radio.active()?.text).toBe('Launch clear');

    radio.push('Ship AI', 'SYS', 'Manifold fault', 'alert', 4);
    expect(radio.active()?.text).toBe('Manifold fault');

    radio.step(4.5);
    expect(radio.active()?.text).toBe('Signal locked');
  });
});
