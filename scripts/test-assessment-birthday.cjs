const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
const fixture = { exports: {} };
vm.runInNewContext(ts.transpileModule(fs.readFileSync('src/utils/assessmentBirthday.ts', 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText, { module: fixture, exports: fixture.exports, Date });
const { validBirthday, birthdayFromDisplay, birthdayToDisplay } = fixture.exports;
test('missing, invalid, impossible, future and non-date values require a birthday', () => {
  for (const value of [null, undefined, '', 'Invalid Date', '2020-02-30', '2023-02-29', '2030-01-01', '02/03/2000', 2000, '1899-01-01', '2000-13-01']) assert.equal(validBirthday(value, new Date(2026, 11, 2)), null, String(value));
});
test('valid ISO date and backend UTC timestamp retain the calendar birthday', () => {
  for (const value of ['2000-02-29', '2000-02-29T00:00:00.000Z']) assert.equal(validBirthday(value), '2000-02-29');
  assert.equal(birthdayToDisplay('2000-02-29T00:00:00.000Z'), '29/02/2000');
  assert.equal(birthdayFromDisplay('29/02/2000'), '2000-02-29');
  assert.equal(birthdayFromDisplay('31/02/2000'), null);
});
test('both assessment branches and deep links expose the focused profile screen', () => {
  const nav = fs.readFileSync('src/navigation/AppNavigator.tsx', 'utf8');
  assert.equal((nav.match(/name="CompleteBirthDate"/g) || []).length, 2);
  const onboarding = nav.slice(nav.indexOf(') : !assessmentDone ? ('), nav.indexOf('// ── Logged in + assessment done'));
  for (const screen of ['LessonViewer', 'JobDetail', 'EditProfile', 'Configuracoes', 'MyCertificates']) assert(onboarding.includes(`name="${screen}"`), screen);
  const links = fs.readFileSync('src/navigation/linking.ts', 'utf8');
  assert.equal((links.match(/CompleteBirthDate: 'perfil\/data-nascimento'/g) || []).length, 2);
});
test('birthday gating precedes chat, manual pathway selection and completion', () => {
  const source = fs.readFileSync('src/screens/BotAssessmentScreen.tsx', 'utf8');
  assert(source.indexOf('if (!validBirthday(user?.dob) || (profileRequired && !isFirst))') < source.indexOf("api.post('/bot/chat'"));
  assert(source.includes("res.data.stage === 'profile_required'"));
  assert(source.includes('greetingSent.current = false'));
  assert(source.includes('[user?.id, user?.dob, isFocused]'));
  assert(source.includes('if (!missing && isFocused && !greetingSent.current)'));
  assert(source.includes("navigation.navigate('CompleteBirthDate')"));
  assert(source.includes("navigation.navigate('Main')"));
});
test('focused profile patch contains only birthday and requires server confirmation', () => {
  const source = fs.readFileSync('src/screens/CompleteBirthDateScreen.tsx', 'utf8');
  assert(source.includes('api.patch(`/users/${user.id}`, { dob: birthday })'));
  assert(source.includes('if (!validBirthday(response.data?.dob)) throw'));
  assert(source.indexOf('await updateUser(') < source.indexOf("navigation.navigate('BotAssessment');"));
  assert(source.includes('if (saving || !user) return'));
});
test('date picker confirms its displayed clamped day', () => {
  const source = fs.readFileSync('src/components/DatePicker.tsx', 'utf8');
  assert(source.includes('String(safeDay).padStart'));
});
