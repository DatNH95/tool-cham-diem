const assert=require('node:assert/strict'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
(async()=>{const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
try{const context=await browser.newContext(),a=await context.newPage(),b=await context.newPage();const url=pathToFileURL(path.resolve('index.html')).href;
for(const page of [a,b])await page.goto(url);
await b.evaluate(()=>switchEditorDemoJudge('demo-judge-02'));
for(const [page,score,note]of [[a,3,'Nhận xét của A'],[b,4,'Nhận xét của B']])await page.evaluate(({score,note})=>{selectCategory('tru-cot-1');openProfileForScoring(PROFILES_BY_CATEGORY['tru-cot-1'][0].id);const cat=getCategoryById('tru-cot-1'),r=getOrCreateEvaluation(PROFILES_BY_CATEGORY['tru-cot-1'][0].id,cat);cat.criteria.forEach(c=>{r.scores[c.code]=score;r.notes[c.code]=note;});submitProfileEvaluation();},{score,note});
for(const [page,id,expected,note]of [[a,'demo-judge-01',60,'Nhận xét của A'],[b,'demo-judge-02',80,'Nhận xét của B']]){
 await page.reload();assert.equal(await page.evaluate(()=>getEditorJudgeId()),id,'Reload remembers tab account');
 const result=await page.evaluate(()=>{const r=appState.evaluations[PROFILES_BY_CATEGORY['tru-cot-1'][0].id];return {id:r.judgeId,score:computeJudgeScore(getCategoryById('tru-cot-1'),r).score100,note:r.notes['DD-1'],status:r.status};});
 assert.deepEqual(result,{id,score:expected,note,status:'completed'});
}
await a.evaluate(()=>goToStep(2));
const names=await a.locator('.editor-submitted-judges').innerText();assert(names.includes('Nguyễn Minh Anh')&&names.includes('Trần Hoàng Nam'));
await a.evaluate(()=>switchEditorDemoJudge('demo-judge-02'));assert.equal(await a.evaluate(()=>appState.evaluations[PROFILES_BY_CATEGORY['tru-cot-1'][0].id].scores['DD-1']),4);
await a.evaluate(()=>switchEditorDemoJudge('demo-judge-01'));assert.equal(await a.evaluate(()=>appState.evaluations[PROFILES_BY_CATEGORY['tru-cot-1'][0].id].scores['DD-1']),3);
assert.equal(await a.evaluate(()=>{const original=localStorage.setItem;localStorage.setItem=()=>{throw Error('Quota');};const ok=switchEditorDemoJudge('demo-judge-02');localStorage.setItem=original;return !ok&&getEditorJudgeId()==='demo-judge-01';}),true);
assert.equal(await a.evaluate(()=>{const key=getEditorJudgeStorageKey('demo-judge-03');localStorage.setItem(key,'{broken');const ok=switchEditorDemoJudge('demo-judge-03');return !ok&&getEditorJudgeId()==='demo-judge-01'&&localStorage.getItem(key)==='{broken';}),true,'Corrupt storage remains untouched and account switch rolls back');
await a.evaluate(()=>openProfileForScoring(PROFILES_BY_CATEGORY['tru-cot-1'][0].id));
const role=a.getByRole('combobox',{name:'Vai trò'});
const judge=a.getByRole('combobox',{name:'Chuyển BGK',exact:true});
assert.equal(await judge.count(),0);
await role.selectOption('admin');
assert(await judge.isVisible());
await judge.selectOption('demo-judge-02');
assert.match(await a.locator('.judge-scoring').innerText(),/80.0\/100[\s\S]*Nhận xét của B/);
assert.equal(await a.locator('#editor-complete,[data-score]').count(),0);
for(const width of [1440,1024,768,390,320]){
 await a.setViewportSize({width,height:900});
 const layout=await a.evaluate(()=>{
  const columns=document.querySelector('.judge-columns');
  const dossier=columns.querySelector('.judge-dossier');
  const ballot=columns.querySelector('.judge-scoring');
  const picker=document.querySelector('#editor-judge-preview');
  return {overflow:document.documentElement.scrollWidth>innerWidth,aligned:dossier.getBoundingClientRect().top===ballot.getBoundingClientRect().top,pickerFits:picker.getBoundingClientRect().right<=innerWidth,grid:columns.children.length===2};
 });
 assert(!layout.overflow&&layout.pickerFits&&layout.grid,'Admin layout at '+width+'px');
 if(width>=1024)assert(layout.aligned);
}
await a.getByRole('button',{name:'Đọc hồ sơ & minh chứng',exact:true}).click();
assert(!(await a.locator('.judge-scoring').isVisible()));
await judge.selectOption('demo-judge-01');
assert(await a.locator('.judge-scoring').isVisible());

assert.equal(await a.evaluate(()=>getEditorJudgeId()),'demo-judge-01');
await role.selectOption('bgk');
assert.equal(await judge.count(),0);
assert.equal(await a.locator('[data-score="3"]').getAttribute('aria-pressed'),'true');
console.log('PASS: two simultaneous pages, separate ballots 60/80, notes, completion, reload, switching, failed save guard.');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
