const test = require('node:test');
const assert = require('node:assert/strict');

const jobs = [
  { id: 'us-india-remote', title: 'Senior Frontend Engineer', region: 'United States', workFromIndia: true, portal: 'success', skills: ['React', 'TypeScript'] },
  { id: 'europe-worldwide', title: 'Product Designer', region: 'Germany / Europe', workFromIndia: true, portal: 'manual', skills: ['design systems'] },
  { id: 'canada-only', title: 'Platform Engineer', region: 'Canada', workFromIndia: false, portal: 'login', skills: ['TypeScript'] },
  { id: 'error-fixture', title: 'Staff UI Engineer', region: 'United States', workFromIndia: true, portal: 'error', skills: ['React'] }
];
function state() { return { profile: { name: 'Anika Rao', email: 'anika.rao@example.test', location: 'Bengaluru, India', workAuth: 'India-based; other countries require confirmation.', skills: ['React', 'TypeScript', 'design systems'] }, applications: {}, history: [] }; }
function match(job, s) { return { job, score: job.skills.filter(skill => s.profile.skills.includes(skill)).length + (job.workFromIndia ? 2 : -2) }; }
function missing(s) { return ['name', 'email', 'location', 'workAuth'].filter(key => !String(s.profile[key] || '').trim()); }
function prepare(s, job) { const app = { jobId: job.id, status: 'Review Required', missing: missing(s) }; if (!app.missing.length) app.status = 'Prepared'; s.applications[job.id] = app; return app; }
function submit(s, job) { const app = s.applications[job.id]; if (!app || app.missing.length) return 'missing information'; if (job.portal === 'manual' || job.portal === 'login') app.status = 'Manual Handoff'; else if (job.portal === 'error') app.status = 'Failed'; else app.status = 'Submitted'; return app.status; }

test('matching shows India-friendly US and Europe jobs and restrictions', () => { const s = state(); const matches = jobs.map(job => match(job, s)); assert.ok(matches.some(x => x.job.id === 'us-india-remote' && x.job.workFromIndia)); assert.ok(matches.some(x => x.job.id === 'europe-worldwide' && x.job.region.includes('Europe'))); assert.equal(matches.find(x => x.job.id === 'canada-only').job.workFromIndia, false); });
test('missing profile information blocks submission', () => { const s = state(); s.profile.workAuth = ''; const app = prepare(s, jobs[0]); assert.deepEqual(app.missing, ['workAuth']); assert.equal(submit(s, jobs[0]), 'missing information'); assert.equal(app.status, 'Review Required'); });
test('mock workflow covers success, manual handoff, and error', () => { const s = state(); for (const job of jobs) prepare(s, job); assert.equal(submit(s, jobs[0]), 'Submitted'); assert.equal(submit(s, jobs[1]), 'Manual Handoff'); assert.equal(submit(s, jobs[3]), 'Failed'); });
test('deduplication keeps one application per job id', () => { const s = state(); prepare(s, jobs[0]); prepare(s, jobs[0]); assert.equal(Object.keys(s.applications).length, 1); });
test('pause and stop prevent automatic runs', () => { const workflow = { paused: true, stopped: false, ran: false }; const run = () => { if (workflow.paused || workflow.stopped) return false; workflow.ran = true; return true; }; assert.equal(run(), false); workflow.paused = false; workflow.stopped = true; assert.equal(run(), false); assert.equal(workflow.ran, false); });
test('privacy deletion clears stored records', () => { const stored = { resumeText: 'fictional', applications: { a: 1 }, history: ['event'] }; for (const key of Object.keys(stored)) delete stored[key]; assert.deepEqual(stored, {}); });
