import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildMailtoHref,
  buildWhatsAppHref,
  calculateChecklistProgress,
  filterGalleryItems,
  filterPrograms,
  generateReferenceCode,
  isSafeHttpOrAssetUrl,
  parseRoute,
  slugify,
  validateAlumniForm,
  validateApplicationForm,
  validateContactForm,
} from './schoolUtils';
import {
  ACADEMIC_PROGRAMS,
  DEFAULT_GALLERY_ITEMS,
  DOCUMENT_CHECKLIST,
} from '../data/schoolData';

test('parseRoute resolves all 11 routes and defaults unknown routes to home', () => {
  assert.equal(parseRoute(''), 'home');
  assert.equal(parseRoute('#/'), 'home');
  assert.equal(parseRoute('#/about'), 'about');
  assert.equal(parseRoute('#/academics?tab=calendar'), 'academics');
  assert.equal(parseRoute('#/student-life'), 'student-life');
  assert.equal(parseRoute('#/ADMISSIONS'), 'admissions');
  assert.equal(parseRoute('#/news'), 'news');
  assert.equal(parseRoute('#/alumni'), 'alumni');
  assert.equal(parseRoute('#/gallery'), 'gallery');
  assert.equal(parseRoute('#/resources'), 'resources');
  assert.equal(parseRoute('#/contact'), 'contact');
  assert.equal(parseRoute('#/admin'), 'admin');
  assert.equal(parseRoute('#/nonexistent'), 'home');
});

test('slugify and URL safety helpers sanitize inputs cleanly', () => {
  assert.equal(slugify('Admissions Open 2026!'), 'admissions-open-2026');
  assert.equal(isSafeHttpOrAssetUrl('/assets/form.pdf'), true);
  assert.equal(isSafeHttpOrAssetUrl('https://example.com/doc.pdf'), true);
  assert.equal(isSafeHttpOrAssetUrl('javascript:alert(1)'), false);
});

test('validateApplicationForm enforces required fields and allows optional email', () => {
  const emptyErrors = validateApplicationForm({
    studentName: '',
    guardianName: '',
    email: '',
    phone: '',
    entryLevel: '',
    boardingStatus: 'Boarding',
    previousSchool: '',
    notes: '',
  });
  assert.ok(emptyErrors.studentName);
  assert.ok(emptyErrors.guardianName);
  assert.ok(emptyErrors.phone);
  assert.ok(emptyErrors.entryLevel);
  assert.equal(emptyErrors.email, undefined);

  const validErrors = validateApplicationForm({
    studentName: 'Ahebwa Grace',
    guardianName: 'Tumusiime John',
    email: 'guardian@example.com',
    phone: '+256 775 113 449',
    entryLevel: 'Senior One (S.1)',
    boardingStatus: 'Boarding',
    previousSchool: 'Nyakisi Primary School',
    notes: 'Interested in science track',
  });
  assert.deepEqual(validErrors, {});
});

test('validateContactForm validates email and message length', () => {
  const errors = validateContactForm({
    name: 'A',
    email: 'bad',
    phone: '123',
    subject: 'Inquiry',
    message: 'Short',
  });
  assert.ok(errors.name);
  assert.ok(errors.email);
  assert.ok(errors.phone);
  assert.ok(errors.message);

  const ok = validateContactForm({
    name: 'Kato David',
    email: 'kato@example.com',
    phone: '+256772095247',
    subject: 'Visit request',
    message: 'Hello, we would like to visit the campus on Friday morning.',
  });
  assert.deepEqual(ok, {});
});

test('validateAlumniForm checks completion year and email', () => {
  const bad = validateAlumniForm({
    fullName: 'X',
    completionYear: '99',
    levelCompleted: 'Both',
    profession: '',
    institutionOrEmployer: '',
    location: '',
    email: 'nope',
    phone: '',
    story: '',
    consentPublicDisplay: false,
  });
  assert.ok(bad.fullName);
  assert.ok(bad.completionYear);
  assert.ok(bad.email);
});

test('generateReferenceCode produces deterministic THSN codes', () => {
  const ts = Date.UTC(2026, 5, 15, 10, 0, 0, 42);
  const code = generateReferenceCode('Kyomuhendo Ronald', ts);
  assert.match(code, /^THSN-KR-\d{5}$/);
});

test('filterGalleryItems filters accurately and keeps all on all category', () => {
  assert.equal(filterGalleryItems(DEFAULT_GALLERY_ITEMS, 'all').length, DEFAULT_GALLERY_ITEMS.length);
  const awards = filterGalleryItems(DEFAULT_GALLERY_ITEMS, 'awards');
  assert.ok(awards.length > 0);
  assert.equal(awards.every((i) => i.category === 'awards'), true);
});

test('filterPrograms returns matching academic levels', () => {
  assert.equal(filterPrograms(ACADEMIC_PROGRAMS, 'all').length, 2);
  assert.equal(filterPrograms(ACADEMIC_PROGRAMS, 'olevel').length, 1);
  assert.equal(filterPrograms(ACADEMIC_PROGRAMS, 'alevel')[0].code, 'UACE');
});

test('calculateChecklistProgress deduplicates and tracks required items', () => {
  const p = calculateChecklistProgress(DOCUMENT_CHECKLIST, ['results-slip', 'results-slip', 'prev-report', 'bogus-id']);
  assert.equal(p.checkedCount, 2);
  assert.equal(p.requiredChecked, 2);
  assert.equal(p.requiredTotal, 4);
  assert.equal(p.percent, Math.round((2 / DOCUMENT_CHECKLIST.length) * 100));
});

test('buildMailtoHref and buildWhatsAppHref encode links safely', () => {
  const href = buildMailtoHref('trinityhighschoolnyakisi@gmail.com', 'Admission Inquiry', 'Hello Trinity High');
  assert.equal(href.startsWith('mailto:trinityhighschoolnyakisi%40gmail.com?'), true);
  assert.equal(href.includes('Admission%20Inquiry'), true);
  const wa = buildWhatsAppHref('+256 775 113 449', 'Hello school');
  assert.equal(wa, 'https://wa.me/256775113449?text=Hello%20school');
});
