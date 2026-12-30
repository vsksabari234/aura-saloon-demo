import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SIMPLE_LOADER_TIMING,
  evaluateSimpleLoader,
  shouldPreviewLoader,
  shouldSkipLoader,
} from './loadingScreen';

test('skips loader on /admin routes and ?autostart=1', () => {
  assert.equal(shouldSkipLoader({ pathname: '/admin', search: '' }), true);
  assert.equal(shouldSkipLoader({ pathname: '/admin/slots', search: '' }), true);
  assert.equal(shouldSkipLoader({ pathname: '/', search: '?autostart=1' }), true);
  assert.equal(shouldSkipLoader({ pathname: '/', search: '' }), false);
  assert.equal(shouldPreviewLoader('?loader=preview'), true);
  assert.equal(shouldPreviewLoader(''), false);
});

test('exits promptly as soon as assets are ready without forcing a wait', () => {
  const exiting = evaluateSimpleLoader({
    elapsedMs: 180,
    assetsReady: true,
    readyAtMs: 120,
    reducedMotion: false,
  });
  assert.equal(exiting.phase, 'exiting');
  assert.ok(exiting.exitProgress > 0 && exiting.exitProgress < 1);

  const done = evaluateSimpleLoader({
    elapsedMs: 120 + SIMPLE_LOADER_TIMING.exitFadeMs + 10,
    assetsReady: true,
    readyAtMs: 120,
    reducedMotion: false,
  });
  assert.equal(done.phase, 'done');
  assert.equal(done.exitProgress, 1);
});

test('hard safety timeout prevents the loader from getting stuck', () => {
  const waiting = evaluateSimpleLoader({
    elapsedMs: 600,
    assetsReady: false,
    readyAtMs: null,
    reducedMotion: false,
  });
  assert.equal(waiting.phase, 'loading');

  const timedOut = evaluateSimpleLoader({
    elapsedMs: SIMPLE_LOADER_TIMING.hardTimeoutMs + 10,
    assetsReady: false,
    readyAtMs: null,
    reducedMotion: false,
  });
  assert.equal(timedOut.phase, 'exiting');

  const done = evaluateSimpleLoader({
    elapsedMs: SIMPLE_LOADER_TIMING.hardTimeoutMs + SIMPLE_LOADER_TIMING.exitFadeMs + 20,
    assetsReady: false,
    readyAtMs: null,
    reducedMotion: false,
  });
  assert.equal(done.phase, 'done');
});

test('reduced motion uses a quick fade once ready', () => {
  const done = evaluateSimpleLoader({
    elapsedMs: 100 + SIMPLE_LOADER_TIMING.reducedFadeMs + 10,
    assetsReady: true,
    readyAtMs: 100,
    reducedMotion: true,
  });
  assert.equal(done.phase, 'done');
});
