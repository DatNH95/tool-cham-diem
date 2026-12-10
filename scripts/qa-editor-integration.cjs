const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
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
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try{
  async function open(role,judgeId,mode='embedded'){
   const page=await browser.newPage();
   const session = {role,judgeId,name:mode==='id-only'?'':'Người chấm '+judgeId,canViewJudgeBallots:role==='admin',logoutUrl:'/editor/logout'};
   if(role==='admin')session.email='admin.test@example.test';
   if(mode==='roster-forbidden'){
    session.userid=session.judgeId;
    delete session.judgeId;
   }
   const apiRequests=[];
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
    }
    if(module==='getListHangMuc'&&mode==='non-json-api')return route.fulfill({body:'#IP:example',contentType:'text/plain'});
    if(module==='getListHangMuc')return send({'tru-cot':{'tru-cot-1':'Điểm đến du lịch của năm <2026>'}});
    if(module==='getListBGK'){
     if(mode==='roster-forbidden'&&apiRequests.filter(module=>module==='getListBGK').length===1)return route.fulfill({status:403});
     return send(['101','102'].map(userid=>({userid,status:'1',firstname:'BGK',lastname:userid,email:'excluded-judge@example.com'})));
    }
    if(module==='getListHoSo'||module==='getDetailHoSo'){
     const row={id:'1357',category_code:'tru-cot-1',nomination_name:'Hồ sơ kiểm thử'};
     return send(module==='getListHoSo'?[row]:{...row,form_data:{introduction:'Mô tả hồ sơ',dossier_link:'https://example.com/evidence',representative_email:'excluded@example.com'}});
    }
    if(module==='getMark'){
     const id=q.get('bgk_id');
     assert(role==='admin'||id===judgeId);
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
     ballots.set(judgeId,codes.map(type=>({product_id:'1357',judge_account_id:judgeId,type,score:form.get('arrMark['+type+']'),explanation:form.get('arrComment['+type+']'),status:form.get('status')})));
     return send(null);
    }
    if(url.pathname==='/travel-awards/index'){
     const sessionMarkup=mode==='unconfigured'?'':['embedded','non-json-api','roster-forbidden','id-only'].includes(mode)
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
   if(handoff&&mode==='unconfigured'){
    await page.getByText('0/1 hoàn tất',{exact:true}).waitFor();
    await page.getByText('0/1 hồ sơ',{exact:true}).waitFor();
   }
   await page.evaluate(()=>proceedFromStep1());
   await page.getByRole('button',{name:/Mở phiếu chấm|Xem lại phiếu|Tiếp tục chấm/}).first().click();
   await page.getByText('Mô tả hồ sơ',{exact:true}).waitFor();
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
    assert.deepEqual(apiRequests,['getListHangMuc','getListBGK','getListHoSo','getListHoSo','getDetailHoSo']);
    await page.getByText('Editor chưa truyền mã BGK đang đăng nhập',{exact:true}).waitFor();
    await page.getByRole('button',{name:'Lưu nháp',exact:true}).click();
    await page.locator('#toastMessage').getByText('Editor chưa truyền mã BGK để lưu phiếu.',{exact:true}).waitFor();
    assert(!apiRequests.includes('chamDiemHoSo'));
    await page.close();
   }
   return page;
  }
  const pageErrors=[];
  await open('bgk','101','unconfigured');
  await open('bgk','101','non-json-session');
  await open('bgk','101','non-json-api');
  if(handoff)await open('bgk','101','stale-page');
  await open('bgk','103','roster-forbidden');
  const first=await open('bgk','101');
  assert.equal(await first.locator('.travel-account-name').textContent(),'BGK 101');
  assert.equal(await first.getByLabel('Chuyển BGK').count(),0);
  for(const code of codes)await first.evaluate(code=>selectCriterionScore(code,4),code);
  await first.locator('[data-editor-criterion="DD-1"]').click();
  await first.locator('#editor-reason-input').fill('Ghi chú kiểm thử');
  assert.equal(await first.locator('#editor-storage-status').innerText(),'Có thay đổi chưa lưu vào hệ thống.');
  await first.getByRole('button',{name:'Lưu nháp',exact:true}).click();
  await first.getByText('Đã lưu nháp vào hệ thống.',{exact:true}).waitFor();
  assert.equal(ballots.get('101')[0].status,'2');
  await first.locator('#editor-complete').click();
  await first.getByText('Hệ thống từ chối yêu cầu.',{exact:true}).waitFor();
  assert.equal(await first.locator('#editor-reason-input').inputValue(),'Ghi chú kiểm thử');
  await first.locator('#editor-complete').click();
  await first.getByText('Đã lưu phiếu vào hệ thống.',{exact:true}).waitFor();
  const second=await open('bgk','102','id-only');
  assert.equal(await second.locator('.judge-council-owner strong').innerText(),'BGK 102');
  assert.equal(await second.locator('[aria-pressed="true"][data-score]').count(),0);
  const reopened=await open('bgk','101');
  assert(await reopened.locator('[data-score="4"]').isDisabled());
  const admin=await open('admin','','endpoint');
  await admin.locator('.travel-account summary').click();
  assert.equal(await admin.locator('.travel-account-name').innerText(),'admin.test');
  assert.equal(await admin.locator('.travel-account-role').innerText(),'Admin');
  await admin.getByText(/Phiên Admin chưa có mã BGK/).waitFor();
  await admin.getByLabel('Chuyển BGK').selectOption('101');
  await admin.getByText('Đã hoàn tất · 80.0/100',{exact:true}).waitFor();
  await admin.getByLabel('Chuyển BGK').selectOption('102');
  await admin.getByText('BGK này chưa có điểm cho hồ sơ.',{exact:true}).waitFor();
  assert.equal(await admin.locator('#editor-complete').count(),0);
  const adminScorer=await open('admin','104','endpoint');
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
    await reopened.getByRole('heading',{name:'Hồ sơ kiểm thử'}).waitFor();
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
