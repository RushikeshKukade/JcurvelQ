/**
 * MockEventEmitter
 * Replays a fixture event sequence with realistic timing using setTimeout.
 * Timing is driven by the `_delay` field on each event (ms from start of replay).
 */

export class MockEventEmitter {
  constructor(fixture, onEvent, onDone) {
    this.fixture = fixture;
    this.onEvent = onEvent;
    this.onDone = onDone;
    this.timers = [];
    this.running = false;
  }

  start() {
    if (this.running) return;
    this.running = true;

    this.fixture.forEach((event, i) => {
      const delay = event._delay ?? i * 300;
      const { _delay, ...cleanEvent } = event;

      const timer = setTimeout(() => {
        if (!this.running) return;
        this.onEvent(cleanEvent);

        // Fire onDone after the last event
        if (i === this.fixture.length - 1) {
          setTimeout(() => {
            if (this.running && this.onDone) this.onDone();
          }, 200);
        }
      }, delay);

      this.timers.push(timer);
    });
  }

  stop() {
    this.running = false;
    this.timers.forEach(clearTimeout);
    this.timers = [];
  }
}
