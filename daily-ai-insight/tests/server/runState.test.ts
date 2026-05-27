import { beforeEach, describe, expect, it } from 'vitest';
import {
  getRunState,
  resetIdle,
  setDone,
  setRunning,
} from '../../server/runState.js';

describe('runState', () => {
  beforeEach(() => {
    resetIdle();
  });

  it('starts idle', () => {
    expect(getRunState().status).toBe('idle');
  });

  it('setRunning returns false when already running', () => {
    expect(setRunning('run-a')).toBe(true);
    expect(setRunning('run-b')).toBe(false);
    expect(getRunState().status).toBe('running');
  });

  it('transitions to done', () => {
    setRunning('run-a');
    setDone('run-a');
    expect(getRunState().status).toBe('done');
  });
});
