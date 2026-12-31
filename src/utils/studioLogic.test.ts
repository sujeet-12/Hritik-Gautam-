import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildActivityFeedItems,
  computeArcadeTier,
  computeOwnerAnalytics,
  countActivePresence,
  sanitizePresencePayload,
  sanitizeSavedProjectIds,
  toggleSavedProjectId,
} from './studioLogic';

test('sanitizePresencePayload accepts valid session IDs and maps unknown pages to home', () => {
  const valid = sanitizePresencePayload({
    sessionId: 'sess_12345678abcd',
    page: 'arcade',
  });
  assert.deepEqual(valid, { sessionId: 'sess_12345678abcd', page: 'arcade' });

  const fallback = sanitizePresencePayload({
    sessionId: 'sess_12345678abcd',
    page: 'unknown-route',
  });
  assert.equal(fallback?.page, 'home');

  assert.equal(
    sanitizePresencePayload({ sessionId: 'short', page: 'home' }),
    null,
  );
  assert.equal(
    sanitizePresencePayload({ sessionId: 'bad id with spaces!', page: 'home' }),
    null,
  );
});

test('countActivePresence counts only sessions seen within the active window', () => {
  const now = 1_000_000;
  const count = countActivePresence(
    [
      { lastSeenMs: now - 30_000 },
      { lastSeenMs: now - 179_000 },
      { lastSeenMs: now - 200_000 },
      { lastSeenMs: Number.NaN },
    ],
    now,
    180_000,
  );
  assert.equal(count, 2);
});

test('computeArcadeTier assigns escalating tiers accurately per game', () => {
  assert.equal(computeArcadeTier('runner', 10).id, 'rookie');
  assert.equal(computeArcadeTier('runner', 30).id, 'bronze');
  assert.equal(computeArcadeTier('runner', 90).id, 'silver');
  assert.equal(computeArcadeTier('runner', 160).id, 'gold');
  assert.equal(computeArcadeTier('runner', 260).id, 'legend');
  assert.equal(computeArcadeTier('breaker', 520).id, 'legend');
  assert.equal(computeArcadeTier('snake', 135).id, 'gold');
  assert.equal(computeArcadeTier('catcher', 105).id, 'silver');
});

test('toggleSavedProjectId adds, removes, and respects cap', () => {
  assert.deepEqual(toggleSavedProjectId([], 'codecanvas'), ['codecanvas']);
  assert.deepEqual(
    toggleSavedProjectId(['codecanvas', 'hid-india'], 'codecanvas'),
    ['hid-india'],
  );
  const capped = toggleSavedProjectId(['a', 'b', 'c'], 'd', 3);
  assert.deepEqual(capped, ['d', 'a', 'b']);
});

test('sanitizeSavedProjectIds strips invalid entries and duplicates', () => {
  assert.deepEqual(
    sanitizeSavedProjectIds(['codecanvas', 'codecanvas', 'bad id!', 42, 'aw-website']),
    ['codecanvas', 'aw-website'],
  );
  assert.deepEqual(sanitizeSavedProjectIds('not-an-array'), []);
});

test('buildActivityFeedItems merges guestbook and arcade sorted newest first', () => {
  const feed = buildActivityFeedItems({
    guestbook: [
      {
        id: '1',
        authorName: 'Aarav',
        roleTag: 'Designer',
        message: 'Love the 3D office!',
        createdAtMs: 2000,
      },
    ],
    scores: [
      {
        id: '2',
        playerName: 'Maya',
        gameId: 'snake',
        score: 140,
        createdAtMs: 3000,
      },
    ],
  });
  assert.equal(feed.length, 2);
  assert.equal(feed[0].kind, 'arcade');
  assert.match(feed[0].title, /Ember Snake/);
  assert.equal(feed[1].kind, 'guestbook');
  assert.equal(feed[1].actor, 'Aarav');
});

test('computeOwnerAnalytics aggregates KPIs, game highs, and top reacted items', () => {
  const summary = computeOwnerAnalytics({
    messages: [{ status: 'new' }, { status: 'new' }, { status: 'archived' }],
    guestbook: [{ pinned: true }, { pinned: false }, { pinned: true }],
    scores: [
      { gameId: 'runner', score: 80 },
      { gameId: 'runner', score: 150 },
      { gameId: 'catcher', score: 210 },
    ],
    reactions: {
      codecanvas: { projectId: 'codecanvas', likeCount: 4, fireCount: 2, wowCount: 1 },
      'hid-india': { projectId: 'hid-india', likeCount: 1, fireCount: 0, wowCount: 0 },
    },
    activeVisitors: 3,
  });

  assert.equal(summary.totalMessages, 3);
  assert.equal(summary.unreadMessages, 2);
  assert.equal(summary.archivedMessages, 1);
  assert.equal(summary.totalGuestbook, 3);
  assert.equal(summary.pinnedGuestbook, 2);
  assert.equal(summary.totalArcadeRuns, 3);
  assert.equal(summary.arcadeByGame.runner.count, 2);
  assert.equal(summary.arcadeByGame.runner.highScore, 150);
  assert.equal(summary.arcadeByGame.catcher.highScore, 210);
  assert.equal(summary.totalReactions, 8);
  assert.equal(summary.topReacted[0].id, 'codecanvas');
  assert.equal(summary.activeVisitors, 3);
});
