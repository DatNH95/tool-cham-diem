const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {performance}=require('node:perf_hooks');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const handoff=process.argv.includes('--handoff');
const root=path.resolve(handoff?'handoff-editor-api':'tmp/editor-integration');
assert(!fs.readFileSync(path.join(root,'index.html'),'utf8').includes('src="shared/header-account.js"'));
const versionTag=/<meta name="travel-awards-handoff-version" content="([a-f0-9]{16})">/;
const release=handoff?fs.readFileSync(path.join(root,'index.html'),'utf8').match(versionTag)?.[1]:'';
if(handoff)assert(release,'Handoff index has a generated release ID');
const ballots=new Map();
let fail=true;
const codes=['DD-1','DD-2','DD-3','DD-4','DD-5'];
const profileTitle='Hồ sơ "kiểm thử" & Đ';
const profileDescription='Mô tả hồ sơ <span id=entity-probe> & nội dung';
async function downloadCategoryWorkbook(page){
 const downloadReady=page.waitForEvent('download');
 await page.getByRole('button',{name:'Xuất Excel',exact:true}).click();
 const download=await downloadReady;
 assert.equal(download.suggestedFilename(),'travel-awards-tru-cot-1.xlsx');
 const zipModule=fs.readFileSync(path.join(root,'shared/jszip.js'));
 const {default:JSZip}=await import('data:text/javascript;base64,'+zipModule.toString('base64'));
 const workbook=await JSZip.loadAsync(fs.readFileSync(await download.path()),{checkCRC32:true});
 return {download,summary:await workbook.file('xl/worksheets/sheet1.xml').async('string'),
   raw:await workbook.file('xl/worksheets/sheet2.xml').async('string')};
}
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try{
  const observedApi=new WeakMap();
  const sharedRequestTimes=[];
  let sharedInFlight=0,peakSharedInFlight=0;
  async function open(role,judgeId,mode='embedded',context){
   const page=context?await context.newPage():await browser.newPage();
   const session = {role,judgeId,name:['id-only','admin-email-only'].includes(mode)?'':'Người chấm '+judgeId,canViewJudgeBallots:role==='admin',logoutUrl:'/editor/logout'};
   if(role==='admin')session.email='admin.test@example.test';
   if(mode==='roster-forbidden'){
    session.userid=session.judgeId;
    delete session.judgeId;
   }
   const apiRequests=[];
   const apiRequestTimes=[];
   const requestDetails=[];
   observedApi.set(page,requestDetails);
   let progressReads=0;
   let marksUnavailableAt;
   let finalSaves=0;
   page.on('pageerror',e=>pageErrors.push(e.message));
   await page.route('https://editor.test/**',async route=>{
    const url=new URL(route.request().url()),q=url.searchParams,module=q.get('module');
    const send=(data,error=0)=>route.fulfill({json:{error,data}});
    if(url.pathname==='/editor/logout')return route.fulfill({body:'Đã kết thúc phiên',contentType:'text/plain'});
    if(url.pathname==='/editor/current-session'||(url.pathname==='/api/travel_award.php'&&module==='me')){
     if(mode==='non-json-session')return route.fulfill({body:'#IP:example',contentType:'text/plain'});
     if(handoff&&mode==='endpoint')assert.equal(module,'me');
     return route.fulfill({json:session});
    }
    if(module){
     assert.equal(url.pathname,'/api/travel_award.php');
     apiRequests.push(module);
     apiRequestTimes.push(performance.now());
     requestDetails.push({module,judgeId:q.get('bgk_id'),profileId:q.get('hoso_id'),time:performance.now()});
     if(mode==='shared-tabs'){
      sharedRequestTimes.push(performance.now());
      peakSharedInFlight=Math.max(peakSharedInFlight,++sharedInFlight);
      await new Promise(resolve=>setTimeout(resolve,120));
      sharedInFlight--;
     }
    }
    if(module==='getListHangMuc'&&mode==='non-json-api')return route.fulfill({body:'#IP:example',contentType:'text/plain'});
    if(module==='getListHangMuc')return send({'tru-cot':{'tru-cot-1':'Điểm đến du lịch của năm <2026>'}});
    if(module==='getListBGK'){
     if(mode==='roster-forbidden'&&apiRequests.filter(module=>module==='getListBGK').length===1)return route.fulfill({status:403});
     const roster=['101','102'].map(userid=>({userid,status:'1',firstname:'BGK',lastname:userid,email:'excluded-judge@example.com'}));
     return send(mode==='sparse-roster'?{0:roster[0],10:roster[1]}:roster);
    }
    if(module==='getListHoSo'||module==='getDetailHoSo'){
     const row={id:'1357',category_code:'tru-cot-1',nomination_name:'Hồ sơ &quot;kiểm thử&quot; &#38; &#x110;'};
     if(module==='getListHoSo')return send(mode==='export-pacing'?[row,{...row,id:'1358',nomination_name:'Hồ sơ thứ hai'}]:[row]);
     return send({...row,form_data:{introduction:'Mô tả hồ sơ &lt;span id=entity-probe&gt; &amp; nội dung',dossier_link:'https://example.com/evidence',representative_email:'excluded@example.com'}});
    }
    if(module==='getMark'){
     const id=q.get('bgk_id');
     assert(role==='admin'||id===judgeId);
     if(mode==='read-retry'&&!q.has('hoso_id')){
      if(marksUnavailableAt===undefined){
       marksUnavailableAt=performance.now();
       return route.fulfill({status:503,headers:{'Retry-After':'1'}});
      }
      assert(performance.now()-marksUnavailableAt>=950,'Retry waits for Partner');
     }
     if(id===null){
      const profileId=q.get('hoso_id');
      assert(profileId==='1357'||(mode==='export-pacing'&&profileId==='1358'));
      progressReads++;
      if(mode==='progress-forbidden'&&progressReads===1)return route.fulfill({status:403});
      return send(Array.from(ballots.values()).flat().filter(row=>row.product_id===profileId));
     }
     return send(ballots.get(id)||[]);
    }
    if(module==='chamDiemHoSo'){
     const form=new URLSearchParams(route.request().postData());
     assert(role==='bgk'||(role==='admin'&&judgeId==='104'));
     assert.equal(form.get('bgk_id'),judgeId);
     assert.equal(form.get('hoso_id'),'1357');
     assert.deepEqual(form.getAll('arrType[]'),codes);
     assert.equal(form.get('arrComment[DD-1]'),'Ghi chú kiểm thử');
     if(form.get('status')==='1'&&fail&&mode!=='roster-forbidden'){fail=false;return send(null,1);}
     const saved=codes.map(type=>({product_id:'1357',judge_account_id:judgeId,type,score:form.get('arrMark['+type+']'),explanation:form.get('arrComment['+type+']'),status:form.get('status')}));
     if(mode==='unconfirmed-save'&&form.get('status')==='1'){
      finalSaves++;
      if(finalSaves===1)return send(null);
      if(finalSaves===2)saved.forEach(row=>{row.status='2';});
      if(finalSaves===3)saved[0].score='3';
     }
     ballots.set(judgeId,saved);
     return send(null);
    }
    if(url.pathname==='/travel-awards/index'){
     const sessionMarkup=mode==='unconfigured'?'':['embedded','non-json-api','roster-forbidden','id-only','shared-tabs'].includes(mode)
      ?'<script type="application/json" id="travel-awards-editor-session">'+JSON.stringify(session)+'</script>'
      :'<meta name="travel-awards-editor-session-endpoint" content="/editor/current-session">';
     const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
     const body=handoff&&mode==='endpoint'?html:html.replace('<meta name="travel-awards-editor-session-endpoint" content="/api/travel_award.php?module=me">','').replace('</head>',sessionMarkup+'</head>');
     return route.fulfill({contentType:'text/html',body});
    }
    if(!url.pathname.startsWith('/travel-awards/'))return route.fulfill({status:404});
    const file=path.join(root,url.pathname.slice('/travel-awards/'.length));
    if(!fs.existsSync(file))return route.fulfill({status:404});
    if(handoff&&url.pathname.includes('/shared/'))assert.equal(q.get('v'),release);
    if(handoff&&url.pathname.includes('/pages/')){
     const body=fs.readFileSync(file,'utf8');
     assert.equal(body.match(versionTag)?.[1],release);
     assert(body.includes('shared/editor-api.js?v='+release));
     if(route.request().resourceType()==='fetch'){
      assert.equal(q.get('v'),release);
      if(mode==='stale-page'&&url.pathname.endsWith('/cham-diem.html'))
       return route.fulfill({contentType:'text/html',body:body.replace(versionTag,'')});
     }
    }
    return route.fulfill({path:file});
   });
   await page.goto('https://editor.test/travel-awards/index'+(mode==='unconfigured'?'?demo=1':''));
   const startupErrors={
    'non-json-session':'API phiên Editor (/editor/current-session) không trả JSON hợp lệ',
    'non-json-api':'API getListHangMuc (/api/travel_award.php) không trả JSON hợp lệ',
    'stale-page':'Trang cham-diem không cùng phiên bản với gói bàn giao.'
   };
   if(startupErrors[mode]){
    await page.locator('#editor-api-status').getByText(startupErrors[mode],{exact:false}).waitFor();
    assert.deepEqual(apiRequests,mode==='non-json-api'?['getListHangMuc']:[]);
    assert.equal(await page.getByText('#IP:example',{exact:false}).count(),0);
    await page.close();
    return;
   }
   await page.getByRole('button',{name:/Điểm đến du lịch của năm/}).first().waitFor();
   assert(await page.getByText('Điểm đến du lịch của năm <2026>',{exact:true}).count());
   assert.deepEqual(apiRequests,['getListHangMuc','getListBGK']);
   if(mode==='shared-tabs')return page;
   if(handoff&&mode==='unconfigured'){
    await page.getByText('0/1 hoàn tất',{exact:true}).waitFor();
    await page.getByText('Mở để tải hồ sơ',{exact:true}).waitFor();
   }
   await page.getByRole('button',{name:'Tiếp tục →',exact:true}).click();
   if(mode==='read-retry'){
    const retry=page.getByRole('button',{name:/Thử lại/});
    await page.getByText(/API getMark đang bận \(HTTP 503\)/).waitFor();
    await retry.click();
    await page.getByRole('button',{name:/Mở phiếu chấm/}).first().waitFor();
    assert.deepEqual(apiRequests,['getListHangMuc','getListBGK','getListHoSo','getMark','getMark']);
    assert(apiRequestTimes.slice(1).every((time,index)=>time-apiRequestTimes[index]>=250),'Partner calls are paced');
    assert(await retry.isHidden());
    await page.evaluate(()=>goToStep(1));
    await page.getByRole('button',{name:'Tiếp tục →',exact:true}).click();
    await page.getByRole('button',{name:/Mở phiếu chấm/}).first().waitFor();
    assert.equal(apiRequests.length,5,'Reopening a category reuses recent reads');
    await page.close();
    return;
   }
   if(handoff&&role==='bgk')assert.equal(await page.getByRole('button',{name:'Xuất Excel',exact:true}).count(),0);
   await page.getByRole('heading',{name:profileTitle,exact:true}).waitFor();
   await page.getByRole('button',{name:/Mở phiếu chấm|Xem lại phiếu|Tiếp tục chấm/}).first().click();
   await page.getByText(profileDescription,{exact:true}).waitFor();
   assert.equal(await page.locator('#entity-probe').count(),0);
   assert.equal(await page.getByText('excluded@example.com').count(),0);
   if(mode==='roster-forbidden'){
    await page.getByText('Không tải được danh sách BGK từ hệ thống.').waitFor();
    await page.getByText(/getListBGK.*HTTP 403/).waitFor();
    await page.getByRole('button',{name:'Thử tải lại BGK'}).click();
    await page.getByText('Xem danh sách 2 BGK',{exact:true}).waitFor();
    for(const code of codes)await page.evaluate(code=>selectCriterionScore(code,4),code);
    await page.locator('[data-editor-criterion="DD-1"]').click();
    await page.locator('#editor-reason-input').fill('Ghi chú kiểm thử');
    await page.getByRole('button',{name:'Lưu nháp',exact:true}).click();
    await page.getByText('Đã lưu nháp vào hệ thống.',{exact:true}).waitFor();
    assert.equal(ballots.get(judgeId)[0].status,'2');
    await page.locator('#editor-complete').click();
    await page.getByText('Đã lưu phiếu vào hệ thống.',{exact:true}).waitFor();
    assert.equal(ballots.get(judgeId)[0].status,'1');
    assert.equal(apiRequests.filter(module=>module==='chamDiemHoSo').length,2);
    await page.close();
    return;
   }
   await page.getByText('Xem danh sách 2 BGK',{exact:true}).click();
   assert.equal(await page.locator('.judge-council-roster li').count(),2);
   assert.equal(await page.getByText('excluded-judge@example.com').count(),0);
   if(mode==='unconfigured'){
    assert.deepEqual(apiRequests,['getListHangMuc','getListBGK','getListHoSo','getDetailHoSo']);
    await page.getByText('Editor chưa truyền mã BGK đang đăng nhập',{exact:true}).waitFor();
    await page.getByRole('button',{name:'Lưu nháp',exact:true}).click();
    await page.locator('#toastMessage').getByText('Editor chưa truyền mã BGK để lưu phiếu.',{exact:true}).waitFor();
    assert(!apiRequests.includes('chamDiemHoSo'));
    await page.close();
   }
   return page;
  }
  const pageErrors=[];
  const sharedBrowser=await browser.newContext();
  await Promise.all([open('bgk','101','shared-tabs',sharedBrowser),open('bgk','101','shared-tabs',sharedBrowser)]);
  assert.equal(sharedRequestTimes.length,4);
  assert.equal(peakSharedInFlight,1,'Tabs share a single Partner request at a time');
  const sharedRequestIntervals=sharedRequestTimes.slice(1).map((time,index)=>time-sharedRequestTimes[index]);
  assert(sharedRequestIntervals.every(interval=>interval>=370),`Both tabs share the cooldown after a response: ${sharedRequestIntervals.map(Math.round).join(', ')} ms`);
  await sharedBrowser.close();
  await open('bgk','101','unconfigured');
  await open('bgk','101','non-json-session');
  await open('bgk','101','non-json-api');
  if(handoff)await open('bgk','101','stale-page');
  await open('bgk','101','read-retry');
  await open('bgk','103','roster-forbidden');
  const first=await open('bgk','101');
  assert.equal(await first.locator('.travel-account-name').textContent(),'BGK 101');
  assert.equal(await first.getByLabel('Chuyển BGK').count(),0);
  assert.equal(await first.locator('.judge-council-state').count(),0);
  for(const code of codes)await first.evaluate(code=>selectCriterionScore(code,4),code);
  await first.locator('[data-editor-criterion="DD-1"]').click();
  await first.locator('#editor-reason-input').fill('Ghi chú kiểm thử');
  assert.equal(await first.locator('#editor-storage-status').innerText(),'Có thay đổi chưa lưu vào hệ thống.');
  await first.getByRole('button',{name:'Lưu nháp',exact:true}).click();
  await first.getByText('Đã lưu nháp vào hệ thống.',{exact:true}).waitFor();
  assert.equal(ballots.get('101')[0].status,'2');
  await first.locator('#editor-complete').click();
  await first.getByText('Hệ thống từ chối yêu cầu.',{exact:true}).waitFor();
  assert(await first.locator('#editor-api-retry').isHidden());
  assert.equal(await first.locator('#editor-reason-input').inputValue(),'Ghi chú kiểm thử');
  await first.locator('#editor-complete').click();
  await first.getByText('Đã lưu phiếu vào hệ thống.',{exact:true}).waitFor();
  // Partner can report a successful POST while marks remain absent, draft or mismatched.
  const unconfirmed=await open('bgk','106','unconfirmed-save');
  for(const code of codes)await unconfirmed.evaluate(code=>selectCriterionScore(code,4),code);
  await unconfirmed.locator('[data-editor-criterion="DD-1"]').click();
  await unconfirmed.locator('#editor-reason-input').fill('Ghi chú kiểm thử');
  for(let attempt=0;attempt<3;attempt++){
   await unconfirmed.locator('#editor-complete').click();
   await unconfirmed.getByText(/Partner chưa xác nhận đủ điểm của phiếu/).waitFor();
   assert.equal(await unconfirmed.getByRole('heading',{name:'Đã hoàn tất phiếu chấm'}).count(),0);
   assert.equal(await unconfirmed.locator('#editor-reason-input').inputValue(),'Ghi chú kiểm thử');
   assert(await unconfirmed.locator('#editor-complete').isEnabled());
  }
  await unconfirmed.locator('#editor-complete').click();
  await unconfirmed.getByText('Đã lưu phiếu vào hệ thống.',{exact:true}).waitFor();
  const completionCalls=observedApi.get(unconfirmed).filter(request=>request.module==='chamDiemHoSo'||request.module==='getMark'&&request.profileId==='1357');
  assert.deepEqual(completionCalls.slice(-8).map(request=>request.module),Array.from({length:4},()=>['chamDiemHoSo','getMark']).flat());
  assert(ballots.get('106').every(row=>row.status==='1'&&row.score==='4'));
  ballots.delete('106');
  await unconfirmed.close();
  const second=await open('bgk','102','id-only');
  assert.equal(await second.locator('.judge-council-owner strong').innerText(),'BGK 102');
  assert.equal(await second.locator('[aria-pressed="true"][data-score]').count(),0);
  const reopened=await open('bgk','101');
  assert(await reopened.locator('[data-score="4"]').isDisabled());
  const admin=await open('admin','','endpoint');
  assert.deepEqual(await admin.locator('.judge-council-state').allTextContents(),['Đã chấm','Chưa chấm']);
  await admin.locator('.travel-account summary').click();
  assert.equal(await admin.locator('.travel-account-name').innerText(),'admin.test');
  assert.equal(await admin.locator('.travel-account-role').innerText(),'Admin');
  await admin.getByText(/Phiên Admin chưa có mã BGK/).waitFor();
  await admin.getByLabel('Chuyển BGK').selectOption('101');
  await admin.getByText('Đã hoàn tất · 80.0/100',{exact:true}).waitFor();
  assert(!observedApi.get(admin).some(request=>request.module==='getMark'&&request.judgeId==='101'));
  await admin.getByLabel('Chuyển BGK').selectOption('102');
  await admin.getByText('BGK này chưa có điểm cho hồ sơ.',{exact:true}).waitFor();
  assert(observedApi.get(admin).some(request=>request.module==='getMark'&&request.judgeId==='102'));
  assert.equal(await admin.locator('#editor-complete').count(),0);
  const sparseAdmin=await open('admin','','sparse-roster');
  assert.deepEqual(await sparseAdmin.locator('.judge-council-roster strong').allTextContents(),['BGK 101','BGK 102']);
  assert.deepEqual(await sparseAdmin.locator('.judge-council-state').allTextContents(),['Đã chấm','Chưa chấm']);
  await sparseAdmin.getByLabel('Chuyển BGK').selectOption('101');
  await sparseAdmin.getByText('Đã hoàn tất · 80.0/100',{exact:true}).waitFor();
  await sparseAdmin.close();
  const completedRows=ballots.get('101');
  const resetScores=[0,'0','0.0','0.00','0.0000',' 0.00 ',null,'','  '];
  const resetStatuses=['1','2','0',0,null,'',undefined];
  const resetRow={...completedRows[0],score:'0.00'};
  const readCases=[
   ...resetScores.flatMap(score=>resetStatuses.map(status=>({
    name:`Reset ${JSON.stringify(score)}, status ${String(status)}`,
    rows:completedRows.map(row=>({...row,score,status})),expected:{status:'unscored',scores:{},notes:{}}
   }))),
   {name:'Deleted rows',rows:[],expected:{status:'unscored',scores:{},notes:{}}},
   {name:'Repeated cleared rows',rows:[resetRow,resetRow],expected:{status:'unscored',scores:{},notes:{}}},
   {name:'Partial reset',rows:[completedRows[0],{...completedRows[1],score:null}],expected:{status:'draft',scores:{'DD-1':4},notes:{'DD-1':'Ghi chú kiểm thử'}}},
   {name:'Other judge and profile isolated',rows:[{...completedRows[0],judge_account_id:'102'},{...completedRows[1],product_id:'1358'},resetRow],expected:{status:'unscored',scores:{},notes:{}}},
   ...[undefined,true,false,'invalid',-1,6,3.5].map(score=>({name:`Invalid score ${String(score)}`,rows:[{...completedRows[0],score}],expected:{status:'invalid'}})),
   {name:'Invalid status with live score',rows:[{...completedRows[0],status:'0'}],expected:{status:'invalid'}},
   {name:'Duplicate live score',rows:[completedRows[0],completedRows[0]],expected:{status:'invalid'}},
   {name:'Conflicting live and reset rows',rows:[completedRows[0],resetRow],expected:{status:'invalid'}},
   {name:'Conflicting reset and live rows',rows:[resetRow,completedRows[0]],expected:{status:'invalid'}},
   {name:'Malformed marks response',rows:null,expected:{status:'invalid'}}
  ];
  const parsed=await admin.evaluate(cases=>cases.map(({rows})=>{
   try{
    const {status,scores,notes}=readApiBallot(rows,getCategoryById('tru-cot-1'),'1357','101');
    return {status,scores,notes};
   }catch{return {status:'invalid'};}
  }),readCases);
  readCases.forEach(({name,expected},index)=>assert.deepEqual(parsed[index],expected,name));
  const scoringUrl='https://editor.test/travel-awards/pages/cham-diem.html?hangmuc_id=tru-cot-1&hoso_id=1357';
  if(handoff){
   await reopened.goto(scoringUrl);
   await reopened.locator('[data-score="4"]').waitFor();
   assert(await reopened.locator('[data-score="4"]').isDisabled());
  }
  // Simulate Partner resetting an already completed ballot without deleting its rows.
  const mixedResetScores=[0,'0.00',null,'',' 0.00 '];
  ballots.set('101',completedRows.map((row,index)=>({...row,score:mixedResetScores[index],status:resetStatuses[index]})));
  if(handoff){
   await reopened.reload();
   await reopened.locator('[data-score="4"]').waitFor();
   assert(await reopened.locator('[data-score="4"]').isEnabled());
   assert.equal(await reopened.locator('[aria-pressed="true"][data-score]').count(),0);
   await reopened.goto(scoringUrl.replace('cham-diem.html','hoan-tat.html'));
   await reopened.getByText('Phiếu này chưa hoàn tất.',{exact:true}).waitFor();
   assert.equal(await reopened.getByRole('heading',{name:'Đã hoàn tất phiếu chấm'}).count(),0);
  }
  const resetAdmin=await open('admin','','endpoint');
  assert.deepEqual(await resetAdmin.locator('.judge-council-state').allTextContents(),['Chưa chấm','Chưa chấm']);
  await resetAdmin.getByLabel('Chuyển BGK').selectOption('101');
  await resetAdmin.getByText('BGK này chưa có điểm cho hồ sơ.',{exact:true}).waitFor();
  if(handoff){
   await resetAdmin.getByRole('button',{name:/Danh sách hồ sơ/}).click();
   const {summary}=await downloadCategoryWorkbook(resetAdmin);
   assert.match(summary,/>Chưa chấm</);
   assert.doesNotMatch(summary,/>Cần đối soát</);
  }
  await resetAdmin.close();
  const resetJudge=await open('bgk','101');
  assert.equal(await resetJudge.locator('[aria-pressed="true"][data-score]').count(),0);
  assert(await resetJudge.locator('[data-score="4"]').isEnabled());
  for(const code of codes)await resetJudge.evaluate(code=>selectCriterionScore(code,4),code);
  await resetJudge.locator('[data-editor-criterion="DD-1"]').click();
  assert.equal(await resetJudge.locator('#editor-reason-input').inputValue(),'');
  await resetJudge.locator('#editor-reason-input').fill('Ghi chú kiểm thử');
  await resetJudge.locator('#editor-complete').click();
  await resetJudge.getByText('Đã lưu phiếu vào hệ thống.',{exact:true}).waitFor();
  assert(ballots.get('101').every(row=>row.score==='4'&&row.status==='1'));
  await resetJudge.close();
  ballots.set('102',[
   {product_id:'1357',judge_account_id:'102',type:'DD-1',score:'4',status:'2',explanation:'=SUM(1,2) < & >'},
   {product_id:'1357',judge_account_id:'102',type:'DD-2',score:'0.00',status:'1',explanation:'Nội dung cũ đã reset'},
   {product_id:'1357',judge_account_id:'102',type:'DD-3',score:null,status:'0',explanation:'Nội dung cũ đã reset'}
  ]);
  const retryProgress=await open('admin','','progress-forbidden');
  assert.deepEqual(await retryProgress.locator('.judge-council-state').allTextContents(),['Chưa xác định','Chưa xác định']);
  await retryProgress.getByRole('button',{name:'Thử tải lại trạng thái'}).click();
  await retryProgress.getByText('Bản nháp',{exact:true}).waitFor();
  assert.deepEqual(await retryProgress.locator('.judge-council-state').allTextContents(),['Đã chấm','Bản nháp']);
  await retryProgress.getByLabel('Chuyển BGK').selectOption('102');
  await retryProgress.locator('.editor-admin-ballot').getByText('Bản nháp',{exact:true}).waitFor();
  await retryProgress.locator('.editor-admin-ballot').getByText('=SUM(1,2) < & >',{exact:true}).waitFor();
  assert.equal(await retryProgress.getByText('Nội dung cũ đã reset',{exact:true}).count(),0);
  await retryProgress.close();
  const partialJudge=await open('bgk','102','id-only');
  await partialJudge.locator('[data-editor-criterion="DD-1"]').click();
  assert.equal(await partialJudge.locator('[data-score="4"]').getAttribute('aria-pressed'),'true');
  assert.equal(await partialJudge.locator('#editor-reason-input').inputValue(),'=SUM(1,2) < & >');
  await partialJudge.locator('[data-editor-criterion="DD-2"]').click();
  assert.equal(await partialJudge.locator('[aria-pressed="true"][data-score]').count(),0);
  assert(await partialJudge.locator('[data-score="4"]').isEnabled());
  assert.equal(await partialJudge.locator('#editor-reason-input').count(),0);
  await partialJudge.close();
  if(handoff){
   const completed=ballots.get('101');
   ballots.set('101',completed.map((row,index)=>index<2?{
     ...row,score:'5',explanation:index===0?'Có số liệu & minh chứng':'=SUM(1,2) < & >'
   }:row));
   ballots.set('105',[{product_id:'1357',judge_account_id:'105',type:'DD-1',score:'1',status:'2'}]);
   await admin.getByRole('button',{name:/Danh sách hồ sơ/}).click();
   const {download,summary,raw}=await downloadCategoryWorkbook(admin);
   assert.match(summary,/>Giải trình điểm 5</);
   assert.match(summary,/>Hồ sơ "kiểm thử" &amp; Đ</);
   assert.match(summary,/>Đã chấm<.*<v>88<\/v>/);
   assert.match(summary,/<c t="inlineStr" s="1"><is><t xml:space="preserve">DD-1 — Có số liệu &amp; minh chứng\nDD-2 — =SUM\(1,2\) &lt; &amp; &gt;<\/t>/);
   assert.match(summary,/>Bản nháp<.*<v>4<\/v><\/c>(?:<c\/>){6}<\/row>/);
   assert.match(raw,/<c t="inlineStr"><is><t xml:space="preserve">=SUM\(1,2\) &lt; &amp; &gt;<\/t>/);
   assert.doesNotMatch(summary,/<f[ >]/);
   assert.doesNotMatch(raw,/<f[ >]/);
   for(const sheet of [summary,raw])assert.match(sheet,/>105<\/t><\/is><\/c><c[^>]*><is><t[^>]*>BGK 105</);
   if(process.env.EDITOR_QA_WORKBOOK)await download.saveAs(process.env.EDITOR_QA_WORKBOOK);
   ballots.set('101',completed);
   ballots.delete('105');
   const pacingAdmin=await open('admin','','export-pacing');
   await pacingAdmin.getByRole('button',{name:/Danh sách hồ sơ/}).click();
   const requestDetails=observedApi.get(pacingAdmin), beforeExport=requestDetails.length;
   await downloadCategoryWorkbook(pacingAdmin);
   const exported=requestDetails.slice(beforeExport);
   assert.deepEqual(exported.map(request=>[request.module,request.profileId]),[['getMark','1357'],['getMark','1358']]);
   assert(exported[1].time-exported[0].time>=550,'Excel export paces successive profiles');
   await pacingAdmin.close();
  }
  ballots.delete('102');
  const adminScorer=await open('admin','104','admin-email-only');
  for(const code of codes)await adminScorer.evaluate(code=>selectCriterionScore(code,4),code);
  await adminScorer.locator('[data-editor-criterion="DD-1"]').click();
  await adminScorer.locator('#editor-reason-input').fill('Ghi chú kiểm thử');
  await adminScorer.getByLabel('Chuyển BGK').selectOption('101');
  await adminScorer.getByText('Đã hoàn tất · 80.0/100',{exact:true}).waitFor();
  assert.equal(await adminScorer.locator('#editor-complete').count(),0);
  await adminScorer.evaluate(()=>submitProfileEvaluation());
  assert(!ballots.has('104'));
  await adminScorer.getByLabel('Chuyển BGK').selectOption('');
  assert.equal(await adminScorer.locator('#editor-reason-input').inputValue(),'Ghi chú kiểm thử');
  await adminScorer.locator('#editor-complete').click();
  await adminScorer.getByText('Đã lưu phiếu vào hệ thống.',{exact:true}).waitFor();
  assert.equal(ballots.get('104')[0].judge_account_id,'104');
  assert.equal(ballots.get('101')[0].judge_account_id,'101');
  if(handoff){
   await adminScorer.getByRole('button',{name:/Danh sách hồ sơ/i}).click();
   const {summary,raw}=await downloadCategoryWorkbook(adminScorer);
   for(const sheet of [summary,raw])assert.match(sheet,/>104<\/t><\/is><\/c><c[^>]*><is><t[^>]*>admin\.test</);
  }
  await second.locator('.travel-account summary').click();
  assert.equal(await second.locator('.travel-account-name').innerText(),'BGK 102');
  assert.equal(await second.locator('.travel-account-role').innerText(),'BGK');
  await second.getByRole('button',{name:'Đăng xuất',exact:true}).click();
  await second.waitForURL('https://editor.test/editor/logout');
  if(handoff){
    const rootUrl='https://editor.test/travel-awards/pages/';
    await reopened.goto(rootUrl+'chon-hang-muc.html');
    await reopened.getByRole('heading',{name:'Chọn hạng mục giải thưởng cần chấm'}).waitFor();
    await reopened.goto(rootUrl+'danh-sach-ho-so.html?hangmuc_id=tru-cot-1');
    await reopened.getByRole('heading',{name:profileTitle,exact:true}).waitFor();
    await reopened.goto(rootUrl+'cham-diem.html?hangmuc_id=tru-cot-1&hoso_id=1357');
    await reopened.locator('[data-score="4"]').waitFor();
    assert(await reopened.locator('[data-score="4"]').isDisabled());
    await reopened.goto(rootUrl+'hoan-tat.html?hangmuc_id=tru-cot-1&hoso_id=1357');
    await reopened.getByRole('heading',{name:'Đã hoàn tất phiếu chấm'}).waitFor();
    await second.goto(rootUrl+'hoan-tat.html?hangmuc_id=tru-cot-1&hoso_id=1357');
    await second.getByText('Phiếu này chưa hoàn tất.',{exact:true}).waitFor();
    assert.equal(await second.getByRole('heading',{name:'Đã hoàn tất phiếu chấm'}).count(),0);
  }
  assert.deepEqual(pageErrors,[]);
  console.log('PASS: nested Editor route, embedded/configured session, missing session and non-JSON errors, API list/detail, draft, retry, judge isolation, read-only admin view, and mixed-release guard.');
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
