import test from 'node:test';
import assert from 'node:assert/strict';
import { getDailyOccasion, getDailyVerse, getTimeGreeting } from '../src/utils/dailyGreeting.ts';

test('getTimeGreeting returns appropriate salutations by hour', () => {
  assert.equal(getTimeGreeting(new Date(2026, 0, 1, 8, 0)).salutation, '早安');
  assert.equal(getTimeGreeting(new Date(2026, 0, 1, 12, 30)).salutation, '午安');
  assert.equal(getTimeGreeting(new Date(2026, 0, 1, 15, 0)).salutation, '午後安好');
  assert.equal(getTimeGreeting(new Date(2026, 0, 1, 20, 0)).salutation, '晚安');
  assert.equal(getTimeGreeting(new Date(2026, 0, 1, 23, 30)).salutation, '夜安');
});

test('getDailyOccasion identifies fixed holidays, floating holidays, and church calendar', () => {
  const christmas = getDailyOccasion(new Date(2026, 11, 25));
  assert.equal(christmas.label, '聖誕節');
  assert.equal(christmas.isHoliday, true);

  // 2026-05-10 is the second Sunday of May
  const mothersDay = getDailyOccasion(new Date(2026, 4, 10));
  assert.equal(mothersDay.label, '母親節');
  assert.equal(mothersDay.isHoliday, true);

  // 2026 Easter Sunday is April 5
  const easter = getDailyOccasion(new Date(2026, 3, 5));
  assert.equal(easter.label, '復活節');
  assert.equal(easter.isHoliday, true);

  const advent = getDailyOccasion(new Date(2026, 11, 2));
  assert.match(advent.label, /^將臨期第 \d 週$/);
});

test('getDailyVerse returns stable content per date and cycles with offset', () => {
  const day = new Date(2026, 11, 2);
  const first = getDailyVerse(day, 0);
  const same = getDailyVerse(day, 0);
  const next = getDailyVerse(day, 1);

  assert.equal(first.id, same.id);
  assert.notEqual(first.id, next.id);
  assert.ok(first.verse.length > 0 && first.reference.length > 0);
});
