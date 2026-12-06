import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CV_ACCENT_PALETTES,
  CV_SAMPLE_TEMPLATES,
  COVER_LETTER_STARTERS,
  computeCoverLetterStats,
  computeCvReadiness,
  filterCareerTools,
  getAccentPalette,
} from './careerBuilderUtils';

test('computeCvReadiness scores empty vs sample CV accurately', () => {
  const empty = computeCvReadiness({
    form: {},
    experience: [],
    education: [],
    languages: [],
    certificates: [],
    referees: [],
  });
  assert.equal(empty.score, 0);
  assert.equal(empty.statusLabel, 'Getting started');
  assert.equal(empty.missingChecklist.length, 7);

  const sample = CV_SAMPLE_TEMPLATES['fresh-graduate'];
  const full = computeCvReadiness(sample);
  assert.equal(full.score, 100);
  assert.equal(full.statusLabel, 'Recruiter ready');
  assert.equal(full.missingChecklist.length, 0);
});

test('computeCvReadiness scores partial profiles accurately', () => {
  const partial = computeCvReadiness({
    form: {
      fullName: 'Ange Uwase',
      phone: '+250788111222',
      title: 'Primary Teacher',
      summary: 'Dedicated educator with 3 years classroom teaching across Kigali.',
      skills: 'Lesson Planning, English',
    },
    experience: [{ jobTitle: 'Teacher', employer: 'Bright School' }],
    education: [],
    languages: [],
    certificates: [],
    referees: [],
  });
  assert.equal(partial.score, 65);
  assert.equal(partial.statusLabel, 'Strong draft');
  assert.equal(partial.missingChecklist.includes('Education background'), true);
});

test('computeCoverLetterStats evaluates structure and word count', () => {
  const emptyStats = computeCoverLetterStats({});
  assert.equal(emptyStats.wordCount, 0);
  assert.equal(emptyStats.paragraphCount, 0);
  assert.equal(emptyStats.readinessScore, 0);

  const starter = COVER_LETTER_STARTERS[0];
  const fullStats = computeCoverLetterStats({
    fullName: 'Ange Uwase',
    email: 'ange@example.com',
    companyName: 'Rwanda Development Partners',
    position: starter.position,
    body: starter.body,
  });
  assert.ok(fullStats.wordCount >= 100);
  assert.equal(fullStats.paragraphCount, 3);
  assert.equal(fullStats.readinessScore, 100);
});

test('filterCareerTools filters by category and search query', () => {
  const mockTools = [
    { slug: 'salary-calculator', name: 'Rwanda Salary Calculator', category: 'Compensation & Benefits', description: 'Estimate PAYE and net pay in Rwanda' },
    { slug: 'cv-checklist', name: 'CV Readiness Checklist', category: 'Resume & CV', description: 'Check your CV before applying' },
    { slug: 'tax-calculator', name: 'PAYE Tax Calculator', category: 'Compensation & Benefits', description: 'Compute monthly tax deductions' },
  ];

  assert.equal(filterCareerTools(mockTools, { category: 'All', query: '' }).length, 3);
  assert.equal(filterCareerTools(mockTools, { category: 'Resume & CV', query: '' }).length, 1);
  assert.equal(filterCareerTools(mockTools, { category: 'All', query: 'paye' }).length, 2);
  assert.equal(filterCareerTools(mockTools, { category: 'Resume & CV', query: 'paye' }).length, 0);
});

test('getAccentPalette returns matching palette or blue default', () => {
  assert.equal(getAccentPalette('indigo').hex, '#441da0');
  assert.equal(getAccentPalette('unknown').id, CV_ACCENT_PALETTES[0].id);
});
