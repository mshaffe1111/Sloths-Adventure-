/**
 * clipverdict — what clipcheck.mjs says at the end, and what it may not say (ENG-W6HERD, 12-30). On a busy machine all six of its walks broke off after ten minutes: what they had found by then was thrown away, and the check said
 * "19 stale known entries", as if every known place had been mended. A place nobody looked at is not mended, and a new breach there would have gone unseen just the same. So: whatever was not looked at is named first and fails,
 * and no entry is called stale, unless every walk went to its end and every screen opened.
 */
export function verdictOf({ fresh, known, stale, missed, broke, fullRun, secs = 0, out = '' }) {
  const unseen = missed.length + broke.length, staleN = fullRun && !unseen ? stale.length : 0, n = (k, one, many) => `${k} ${k === 1 ? one : many}`;
  const parts = []; if (fresh) parts.push(n(fresh, 'new breach', 'new breaches')); if (broke.length) parts.push(`NOT LOOKED AT: ${n(broke.length, 'walk broke off', 'walks broke off')} before the end`); if (missed.length) parts.push(`NOT LOOKED AT: ${n(missed.length, 'screen or planted check', 'screens or planted checks')}`); if (staleN) parts.push(n(staleN, 'stale known entry', 'stale known entries'));
  const tail = unseen && fullRun && stale.length ? `; ${n(stale.length, 'known entry', 'known entries')} not seen this time, which says nothing: do not take one off the list` : '';
  return { line: `${parts.length ? `FAIL: ${parts.join('; ')}${tail}` : 'PASS'}${known ? ` (${known} known)` : ''} (${secs} s; contact sheet and breaches.json in ${out})`, code: fresh || staleN ? 1 : unseen ? 2 : 0, staleN };
}
