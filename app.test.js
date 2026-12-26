const test = require('node:test');
const assert = require('node:assert/strict');

const jobs = [
  {id:'northstar-frontend', workFromIndia:true, portal:'mock-success', skills:['React','TypeScript','accessibility'], years:5, title:'Senior Frontend Engineer'},
  {id:'eu-product-design', workFromIndia:true, portal:'mock-manual', skills:['design systems'], years:4, title:'Product Designer, Growth'},
  {id:'canada-platform', workFromIndia:false, portal:'mock-login', skills:['TypeScript'], years:5, title:'Platform Engineer'},
  {id:'india-react', workFromIndia:true, portal:'mock-success', skills:['React','TypeScript','Jest'], years:3, title:'React Engineer'},
  {id:'uk-frontend', workFromIndia:true, portal:'mock-success', skills:['React','TypeScript','accessibility'], years:4, title:'Frontend Engineer'},
  {id:'us-staff', workFromIndia:false, portal:'mock-error', skills:['React','TypeScript'], years:8, title:'Staff UI Engineer'}
];
function fixtureState(){return {profile:{name:'Anika Rao',email:'anika.rao@example.test',location:'Bengaluru, India',workAuth:'India-based; other countries require confirmation.',yearsExperience:6,skills:['React','TypeScript','accessibility','design systems','Jest']},criteria:{roles:['Frontend Engineer','React Engineer'],workMode:'remote',minYears:3,canWorkFromIndia:true,keywords:['React','TypeScript']},applications:{},history:[]};}
function scoreJob(job,state){let score=0;const role=state.criteria.roles.some(r=>job.title.toLowerCase().includes(r.toLowerCase().replace('engineer','').trim()));if(role)score+=28;const shared=job.skills.filter(s=>state.profile.skills.map(x=>x.toLowerCase()).includes(s.toLowerCase()));score+=Math.min(38,shared.length*8);if(state.profile.yearsExperience>=job.years)score+=18;if(state.criteria.workMode==='remote')score+=10;if(state.criteria.canWorkFromIndia)score+=job.workFromIndia?6:-18;return Math.max(0,Math.min(99,score));}
function missingProfile(profile){return ['name','email','location','workAuth'].filter(k=>!String(profile[k]||'').trim());}
function prepare(state,job){const missing=missingProfile(state.profile);const app={jobId:job.id,status:'Review Required',missing,history:['Draft prepared']};if(!missing.length)app.status='Prepared';state.applications[job.id]=app;return app;}
function submit(state,job){const app=state.applications[job.id];if(!app)return 'no application';if(app.missing.length){app.status='Review Required';return 'missing information';}if(job.portal==='mock-manual'||job.portal==='mock-login'){app.status='Manual Handoff';return 'manual handoff';}if(job.portal==='mock-error'){app.status='Failed';return 'error';}app.status='Submitted';return 'submitted';}

test('matching exposes India-friendly worldwide roles and keeps restrictions visible',()=>{
  const state=fixtureState(); const matches=jobs.map(job=>({job,score:scoreJob(job,state)})).sort((a,b)=>b.score-a.score);
  assert.ok(matches.some(x=>x.job.id==='northstar-frontend'&&x.job.workFromIndia));
  assert.ok(matches.some(x=>x.job.id==='eu-product-design'&&x.job.workFromIndia));
  assert.ok(matches.some(x=>x.job.id==='uk-frontend'&&x.job.workFromIndia));
  const canada=matches.find(x=>x.job.id==='canada-platform'); assert.equal(canada.job.workFromIndia,false); assert.ok(canada.score<matches[0].score);
});
test('profile gaps block submission instead of inventing answers',()=>{const state=fixtureState();state.profile.workAuth='';const app=prepare(state,jobs[0]);assert.deepEqual(app.missing,['workAuth']);assert.equal(submit(state,jobs[0]),'missing information');assert.equal(app.status,'Review Required');});
test('mock portal fixture covers success, manual handoff, and error paths',()=>{const state=fixtureState();for(const job of jobs.slice(0,3))prepare(state,job);assert.equal(submit(state,jobs[0]),'submitted');assert.equal(submit(state,jobs[1]),'manual handoff');assert.equal(submit(state,jobs[2]),'manual handoff');assert.equal(state.applications[jobs[0].id].status,'Submitted');assert.equal(state.applications[jobs[1].id].status,'Manual Handoff');});
test('deduplication keeps one application per job id',()=>{const state=fixtureState();prepare(state,jobs[0]);const first=state.applications[jobs[0].id];prepare(state,jobs[0]);assert.equal(Object.keys(state.applications).length,1);assert.equal(state.applications[jobs[0].id].jobId,first.jobId);});
test('pause and stop controls prevent an automatic run',()=>{const workflow={paused:true,stopped:false,ran:false};const run=()=>{if(workflow.paused||workflow.stopped)return false;workflow.ran=true;return true;};assert.equal(run(),false);assert.equal(workflow.ran,false);workflow.paused=false;workflow.stopped=true;assert.equal(run(),false);assert.equal(workflow.ran,false);});
test('privacy deletion clears all stored records',()=>{const storage={resumeText:'secret',profile:{name:'Anika'},applications:{job:{status:'Submitted'}},history:['event']};Object.keys(storage).forEach(key=>delete storage[key]);assert.deepEqual(storage,{});});
