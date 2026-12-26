# JobPilot MVP

JobPilot is a local-first, isolated MVP for resume-grounded job matching and application workflow testing. It does not connect to real job boards, submit real applications, share resume data, or request credentials. The repository includes a GitHub Pages workflow for this fixture-only demo.

## Run

Requires only Node.js (for the test command) and a browser. From this folder:

```powershell
node --test tests/app.test.js
node -e "const http=require('http'),fs=require('fs'),path=require('path');const root=process.cwd();const types={'.html':'text/html','.js':'text/javascript','.css':'text/css'};http.createServer((req,res)=>{const p=path.join(root,req.url==='/'?'index.html':req.url);if(!fs.existsSync(p)){res.writeHead(404);return res.end('Not found')}res.writeHead(200,{'Content-Type':types[path.extname(p)]||'text/plain'});fs.createReadStream(p).pipe(res)}).listen(4173,()=>console.log('Local preview http://localhost:4173'));"
```

Then open [http://localhost:4173](http://localhost:4173). Stop the server with `Ctrl+C`.

## GitHub Pages

Every push to `main` runs the fixture tests and deploys the static demo through GitHub Pages. The published site still uses fictional jobs and mock submission outcomes; it cannot apply to real jobs.

## What is included

- Browser-local resume text upload/paste, fictional sample data, heuristic extraction, and an editable reviewed profile.
- Configurable roles, locations, work mode, source, experience, keywords, and an explicit “open to working from India” filter.
- Mock worldwide jobs including US and Europe employers, with visible employer region, work-from-India status, eligibility, and restrictions.
- Explainable matching and grounded application drafts built only from reviewed profile fields.
- Mock portal outcomes for success, duplicate blocking, manual handoff (login/CAPTCHA), and errors.
- Application statuses, per-application history, run logs, review mode, auto mode, pause, stop, daily schedule, and deduplication.
- Local-only privacy controls and delete-all-data flow.
- The daily schedule runs automatically while this page is open; a browser/background service would be needed for closed-browser scheduling.

## Honest limitations

This is a fixture-based MVP. The PDF input control intentionally asks for pasted text because the app has no dependency or server for PDF parsing. Real sources, login, CAPTCHA, work authorization validation, tax/contractor evaluation, and actual submission are out of scope. The UI keeps those cases visible and hands them back to the user instead of guessing or claiming success. The daily schedule executes only while the local page is open.
