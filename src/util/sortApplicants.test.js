import assert from 'node:assert/strict';
import test from 'node:test';
import { sortApplicants } from './sortApplicants.js';

const applicants = [
  { id: 'chukwu', Surname: ' Chukwu', 'Other Names': 'Ngozi ' },
  { id: 'eze', Surname: '\u200BEze', 'Other Names': '\uFEFFAda' },
  { id: 'bello-zainab', Surname: '\u00A0Bello ', 'Other Names': '\tZainab' },
  { id: 'adeyemi', Surname: 'Adeyemi', 'Other Names': 'Temi' },
  { id: 'bello-ada', Surname: 'Bello', 'Other Names': 'Ada' },
  { id: 'd a', Surname: 'Danjuma', 'Other Names': 'Mary Amy' },
  { id: 'd j', Surname: 'Danjuma', 'Other Names': 'Mary  Jane' },
  { id: 'no-surname', 'Other Names': 'Farouk Sadiq' },
  { id: 'blank', Surname: ' \t', 'Other Names': '\u200B ' },
];
const alphabeticalIds = ['adeyemi', 'bello-ada', 'bello-zainab', 'chukwu', 'd a', 'd j', 'eze', 'no-surname'];

test('A to Z follows visible names despite spaces and hidden characters from the sheet', () => {
  assert.deepEqual(sortApplicants(applicants, 'name-asc').map(applicant => applicant.id), [...alphabeticalIds, 'blank']);
});

test('Z to A reverses the same alphabetical order and keeps blank names last', () => {
  assert.deepEqual(sortApplicants(applicants, 'name-desc').map(applicant => applicant.id), [...alphabeticalIds.toReversed(), 'blank']);
});

test('name sorting preserves the original records and their sheet order', () => {
  const original = structuredClone(applicants);
  sortApplicants(applicants, 'name-asc');
  sortApplicants(applicants, 'name-desc');
  assert.deepEqual(applicants, original);
});

test('date sorting still defaults to newest first and puts invalid dates last', () => {
  const dated = [
    { id: 'old', Timestamp: '2025-12-31T23:59:00Z' },
    { id: 'invalid', Timestamp: 'invalid' },
    { id: 'new', Timestamp: '2026-01-01T00:01:00Z' },
  ];
  assert.deepEqual(sortApplicants(dated).map(applicant => applicant.id), ['new', 'old', 'invalid']);
  assert.deepEqual(sortApplicants(dated, 'oldest').map(applicant => applicant.id), ['old', 'new', 'invalid']);
});
