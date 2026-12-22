import assert from 'node:assert/strict';
import test from 'node:test';
import Papa from 'papaparse';
import { getApplicantField, getBackgroundCheckField, getBackgroundCheckTone, matchesQualification } from './applicantFields.js';

const agreementQuestion = 'If successful with the application process, MCC will conduct a background check on ALL the  information supplied in this form.\n\nBy continuing with the completion of this form, you hereby give Mark Calthers Consulting Limited the authority to conduct the Background Check and Verification of the contents of this form and any attachment/s to it.\n\nDo you have agree to this?';
const objectionQuestion = 'If successful with the application process, MCC will conduct a background check on the contents of this form, do you have any objection to this?';

test('current CSV background-check answers keep their recorded value and agreement meaning', () => {
  const csv = Papa.unparse([
    { [agreementQuestion]: 'Yes' },
    { [agreementQuestion]: 'No' },
  ]);
  const { data } = Papa.parse(csv, { header: true });
  assert.deepEqual(data.map(getBackgroundCheckField), [
    { label: 'Background check agreement', value: 'Yes' },
    { label: 'Background check agreement', value: 'No' },
  ]);
});

test('legacy objection questions retain their original meaning without reversing answers', () => {
  assert.deepEqual(getBackgroundCheckField({ [objectionQuestion]: 'No' }), {
    label: 'Objection to background check', value: 'No',
  });
});

test('background check colors follow the meaning of both current and legacy questions', () => {
  for (const [question, answer, tone] of [
    [agreementQuestion, 'Yes', 'positive'],
    [agreementQuestion, 'No', 'negative'],
    [objectionQuestion, 'Yes', 'negative'],
    [objectionQuestion, 'No', 'positive'],
    [agreementQuestion, '  YES ', 'positive'],
    [agreementQuestion, '', 'neutral'],
    [agreementQuestion, 'Pending', 'neutral'],
  ]) {
    assert.equal(getBackgroundCheckTone(getBackgroundCheckField({ [question]: answer })), tone);
  }
  assert.equal(getBackgroundCheckTone(getBackgroundCheckField({})), 'neutral');
});

test('background checks tolerate question formatting and corrected grammar', () => {
  const formatted = `\uFEFF ${agreementQuestion.replace('Do you have agree', 'Do you agree').replaceAll(' ', '\u00a0')} `;
  assert.deepEqual(getBackgroundCheckField({ [formatted]: 'Yes' }), {
    label: 'Background check agreement', value: 'Yes',
  });
  assert.equal(getBackgroundCheckField({ 'Other background check notes': 'Unrelated' }).value, undefined);
});

test('blank new columns fall back to populated legacy columns', () => {
  const applicant = {
    [agreementQuestion]: ' ',
    [objectionQuestion]: 'Yes',
    "If yes above, what's your current job title?": '',
    "If yes above, what's your current position?": 'Recruitment consultant',
  };
  assert.deepEqual(getBackgroundCheckField(applicant), { label: 'Objection to background check', value: 'Yes' });
  assert.equal(getApplicantField(applicant, "If yes above, what's your current job title?", "If yes above, what's your current position?"), 'Recruitment consultant');
});

test('qualification details follow their header after columns move and older rows remain empty', () => {
  const { data } = Papa.parse(Papa.unparse([
    { 'Highest Educational Qualification': 'Bachelors Degree', 'New form question': 'Other answer', 'Give details of the quaification.': 'BSc in Accounting, 2024' },
    { 'Highest Educational Qualification': 'PGD', 'New form question': '', 'Give details of the quaification.': '' },
  ]), { header: true });
  const headers = ['Give details of the quaification.', 'Give details of the qualification.'];
  assert.equal(getApplicantField(data[0], ...headers), 'BSc in Accounting, 2024');
  assert.equal(getApplicantField(data[1], ...headers), undefined);
  assert.equal(getApplicantField({ 'Give details of the qualification.': 'MSc in Finance' }, ...headers), 'MSc in Finance');
});

test('field lookup handles whitespace, duplicate email fallback, and missing records', () => {
  const applicant = { 'Email Address': ' ', 'Email Address_1': 'recruiting@example.org', 'Month & Year of NYSC  Completion': 'July 2024' };
  assert.equal(getApplicantField(applicant, 'Email Address', 'Email Address_1'), 'recruiting@example.org');
  assert.equal(getApplicantField(applicant, 'Month & Year of NYSC Completion'), 'July 2024');
  assert.equal(getApplicantField(undefined, 'Give details of the quaification.'), undefined);
});

test('qualification filtering supports current form choices and historical degree labels', () => {
  const bachelors = 'B.Edu, BSc. B.Tech, B.A., HND, LLB';
  for (const value of ['Bachelors Degree', 'HND', 'B.Sc', 'B.Ed', 'B.Tech', 'B.A', bachelors]) {
    assert.equal(matchesQualification(value, bachelors), true, value);
  }
  for (const value of ["Masters' Degree", 'MSc., MBA, LLM', 'MSc', 'MBA', 'LLM']) {
    assert.equal(matchesQualification(value, 'MSc., MBA, LLM'), true, value);
  }
  assert.equal(matchesQualification('PGD', bachelors), false);
  assert.equal(matchesQualification('Diploma, NCE, OND', bachelors), false);
  assert.equal(matchesQualification('', bachelors), false);
  assert.equal(matchesQualification('Bachelors Degree', ''), true);
});
