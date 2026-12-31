import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const out=fileURLToPath(new URL('../../docs/screenshots/', import.meta.url));
const base='http://127.0.0.1:5173';
const endpoint='http://127.0.0.1:8000/api';
const accounts={name:'Demo Recruiter',email:'demo.recruiter@example.com',password:'Synthetic-Docs-Only-2026!'};
async function api(route, method='GET', body, token) {
 const headers=token?{Authorization:'Bearer '+token}:{};
 if(body && !(body instanceof FormData)) headers['Content-Type']='application/json';
 const response=await fetch(endpoint+route,{method,headers,body:body instanceof FormData?body:body?JSON.stringify(body):undefined});
 if(!response.ok) throw Error(route+' '+response.status+' '+await response.text());
 return response.json();
}
await mkdir(out,{recursive:true});
const {access_token:token}=await api('/auth/register','POST',accounts);
for(const [title,department,description,skills] of [
 ['Backend Engineer','Engineering','Build Python FastAPI REST APIs, maintain PostgreSQL and SQL databases, write automated tests and deploy using Docker.',['Python','FastAPI','SQL','Docker']],
 ['Data Analyst','Analytics','Analyze business datasets, create dashboards, develop SQL reports and use Python pandas for exploratory data analysis.',['SQL','Python','Pandas','Power BI']]]) {
 await api('/jobs','POST',{title,department,location:'Remote',description,required_skills:skills},token);
}
for(const [name,email,skills] of [
 ['Alex Morgan','alex.morgan@example.com','Python, FastAPI, SQL, PostgreSQL, Docker, Git. Built REST APIs and automated tests.'],
 ['Jordan Lee','jordan.lee@example.com','Python, Pandas, SQL, Excel, Power BI. Developed dashboards and analytical reports.'],
 ['Casey Patel','casey.patel@example.com','JavaScript, React, TypeScript, HTML, CSS, Git. Built responsive interfaces.']]) {
 const form=new FormData();
 form.append('file',new Blob([name+'\n'+email+'\nSkills and sample projects\n'+skills],{type:'text/plain'}),name.toLowerCase().replaceAll(' ','-')+'.txt');
 await api('/resumes/upload','POST',form,token);
}
const browser=await chromium.launch({headless:true});
try {
 const page=await browser.newPage({viewport:{width:1440,height:1000},deviceScaleFactor:1});
 const shot=async name=>{await page.evaluate(()=>document.fonts.ready);await page.locator('.toast').count();await page.waitForTimeout(400);await page.screenshot({path:path.join(out,name+'.png'),animations:'disabled',fullPage:true});};
 await page.goto(base,{waitUntil:'networkidle'});await page.getByRole('heading',{name:'Sign in to your workspace'}).waitFor();await shot('sign-in');
 await page.getByLabel('Work email').fill(accounts.email);await page.getByLabel('Password').fill(accounts.password);
 await page.getByRole('button',{name:'Sign in',exact:true}).click();
 await page.getByText('Alex Morgan',{exact:true}).waitFor();
 await page.getByRole('button',{name:'Candidates',exact:false}).first().click();
 await page.getByPlaceholder('Search candidates, skills or email').waitFor();await shot('candidates');
 await page.getByRole('button',{name:'Jobs',exact:true}).click();await page.getByRole('heading',{name:'Backend Engineer',exact:true}).waitFor();await shot('jobs');
 await page.getByRole('button',{name:'AI Matching',exact:true}).click();
 await page.locator('.match-toolbar select').selectOption({label:'Backend Engineer'});
 await page.getByRole('button',{name:'Run AI matching',exact:true}).click();await page.locator('.match-row').first().waitFor();
 if(await page.locator('.match-row').count()!==3)throw Error('Expected three synthetic candidate results');
 await page.waitForTimeout(2500);await shot('matching');
 await page.getByRole('button',{name:'Interview Studio',exact:true}).click();
 await page.getByLabel('Candidate',{exact:true}).selectOption({label:'Alex Morgan'});
 await page.getByLabel('Job position',{exact:true}).selectOption({label:'Backend Engineer'});
 await page.getByRole('button',{name:'Generate interview questions'}).click();await page.locator('.question').first().waitFor();await shot('interview-studio');
 await page.getByRole('button',{name:'Overview',exact:true}).click();await page.getByText('Recent candidates',{exact:true}).waitFor();await shot('overview');
} finally {await browser.close();}
