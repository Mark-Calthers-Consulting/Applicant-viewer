import assert from 'node:assert/strict';
import test from 'node:test';
import { getPositionOptions, matchesPosition } from './positions.js';

test('position options include the full sheet and sort alphabetically without changing records', () => {
  const applicants = [
    ...Array.from({ length: 20 }, () => ({ 'Position Applying for': 'Sales Manager' })),
    { 'Position Applying for': 'Accountant' },
    { 'Position Applying for': 'HR Manager (Lagos)' },
    { 'Position Applying for': 'HR Manager (Abuja)' },
  ];
  const original = structuredClone(applicants);
  assert.deepEqual(getPositionOptions(applicants), ['Accountant', 'HR Manager (Abuja)', 'HR Manager (Lagos)', 'Sales Manager']);
  assert.deepEqual(applicants, original);
});

test('formatting variants share one option and all matching applicants are included', () => {
  const variants = [' HR Manager ', 'hr manager', '\u200BHR\u00a0\u00a0Manager', 'HR\tManager'];
  const applicants = variants.map(value => ({ 'Position Applying for': value }));
  const options = getPositionOptions(applicants);
  assert.deepEqual(options, ['HR Manager']);
  assert.equal(applicants.filter(applicant => matchesPosition(applicant['Position Applying for'], options[0])).length, 4);
  assert.equal(matchesPosition('HR Manager (Lagos)', options[0]), false);
});

test('empty positions are excluded from options and remain visible with Any position', () => {
  assert.deepEqual(getPositionOptions([{}, { 'Position Applying for': null }, { 'Position Applying for': ' \t\u200B ' }]), []);
  assert.equal(matchesPosition(undefined, ''), true);
  assert.equal(matchesPosition(undefined, 'Accountant'), false);
});

test('newly loaded positions appear without a predefined list', () => {
  const applicants = [{ 'Position Applying for': 'Accountant' }];
  assert.deepEqual(getPositionOptions(applicants), ['Accountant']);
  assert.deepEqual(getPositionOptions([...applicants, { 'Position Applying for': 'Research analyst' }]), ['Accountant', 'Research analyst']);
});
