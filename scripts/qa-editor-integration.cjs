const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const handoff=process.argv.includes('--handoff');
const root=path.resolve(handoff?'handoff-editor-api':'tmp/editor-integration');
const ballots=new Map();
let fail=true;
const codes=['DD-1','DD-2','DD-3','DD-4','DD-5'];
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try{
  async function open(role,judgeId,mode='embedded'){
   const page=await browser.newPage();
   const session = {role,judgeId,name:'Người chấm '+judgeId,canViewJudgeBallots:role==='admin'};
   let apiRequests=0;
   page.on('pageerror',e=>pageErrors.push(e.message));
   await page.route('https://editor.test/**',async route=>{
    const url=new URL(route.request().url()),q=url.searchParams,module=q.get('module');
    const send=(data,error=0)=>route.fulfill({json:{error,data}});
    if(url.pathname==='/editor/current-session'){
     if(mode==='non-json-session')return route.fulfill({body:'#IP:example',contentType:'text/plain'});
     return route.fulfill({json:session});
    }
    if(module){
     assert.equal(url.pathname,'/api/travel_award.php');
     apiRequests++;
    }
    if(module==='getListHangMuc'&&mode==='non-json-api')return route.fulfill({body:'#IP:example',contentType:'text/plain'});
    if(module==='getListHangMuc')return send({'tru-cot':{'tru-cot-1':'Điểm đến du lịch của năm'}});
    if(module==='getListBGK')return send(['101','102'].map(userid=>({userid,status:'1',firstname:'BGK',lastname:userid})));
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
     assert.equal(role,'bgk');
     assert.equal(form.get('bgk_id'),judgeId);
     assert.equal(form.get('hoso_id'),'1357');
     assert.deepEqual(form.getAll('arrType[]'),codes);
     assert.equal(form.get('arrComment[DD-1]'),'Ghi chú kiểm thử');
     if(form.get('status')==='1'&&fail){fail=false;return send(null,1);}
     ballots.set(judgeId,codes.map(type=>({product_id:'1357',judge_account_id:judgeId,type,score:form.get('arrMark['+type+']'),explanation:form.get('arrComment['+type+']'),status:form.get('status')})));
     return send(null);
    }
    if(url.pathname==='/travel-awards/index'){
     const sessionMarkup=mode==='unconfigured'?'':mode==='embedded'||mode==='non-json-api'
      ?'<script type="application/json" id="travel-awards-editor-session">'+JSON.stringify(session)+'</script>'
      :'<meta name="travel-awards-editor-session-endpoint" content="/editor/current-session">';
     return route.fulfill({contentType:'text/html',body:fs.readFileSync(path.join(root,'index.html'),'utf8').replace('</head>',sessionMarkup+'</head>')});
    }
    if(!url.pathname.startsWith('/travel-awards/'))return route.fulfill({status:404});
    const file=path.join(root,url.pathname.slice('/travel-awards/'.length));
    if(!fs.existsSync(file))return route.fulfill({status:404});
    return route.fulfill({path:file});
   });
   await page.goto('https://editor.test/travel-awards/index');
   if(handoff&&mode==='unconfigured'){
    await page.getByRole('button',{name:/Điểm đến du lịch của năm/}).first().click();
    assert.equal(await page.locator('#editor-demo-banner').count(),0);
    await page.getByRole('button',{name:/Tiếp tục/}).click();
    await page.getByRole('button',{name:/Mở phiếu chấm/}).click();
    await page.getByText('Đơn vị minh họa Travel Awards').first().waitFor();
    for(const code of codes)await page.evaluate(code=>selectCriterionScore(code,4),code);
    await page.getByRole('button',{name:'Lưu nháp',exact:true}).click();
    await page.getByText('Đã lưu nháp mẫu trong phiên trang này.',{exact:true}).waitFor();
    await page.locator('#editor-complete').click();
    await page.getByText('Đã hoàn tất phiếu mẫu trong phiên trang này.',{exact:true}).waitFor();
    assert.equal(apiRequests,0,'Dữ liệu mẫu không gọi API chấm điểm');
    await page.close();
    return;
   }
   const startupErrors={
    'unconfigured':'Editor chưa cấu hình thông tin phiên đăng nhập',
    'non-json-session':'API phiên Editor (/editor/current-session) không trả JSON hợp lệ',
    'non-json-api':'API getListHangMuc (/api/travel_award.php) không trả JSON hợp lệ'
   };
   if(startupErrors[mode]){
    await page.locator('#editor-api-status').getByText(startupErrors[mode],{exact:false}).waitFor();
    assert.equal(apiRequests,mode==='non-json-api'?1:0);
    assert.equal(await page.getByText('#IP:example',{exact:false}).count(),0);
    await page.close();
    return;
   }
   await page.getByRole('button',{name:/Điểm đến du lịch của năm/}).first().waitFor();
   await page.evaluate(()=>proceedFromStep1());
   await page.getByRole('button',{name:/Mở phiếu chấm|Xem lại phiếu|Tiếp tục chấm/}).first().click();
   await page.getByText('Mô tả hồ sơ',{exact:true}).waitFor();
   assert.equal(await page.getByText('excluded@example.com').count(),0);
   return page;
  }
  const pageErrors=[];
  await open('bgk','101','unconfigured');
  await open('bgk','101','non-json-session');
  await open('bgk','101','non-json-api');
  const first=await open('bgk','101');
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
  const second=await open('bgk','102');
  assert.equal(await second.locator('[aria-pressed="true"][data-score]').count(),0);
  const reopened=await open('bgk','101');
  assert(await reopened.locator('[data-score="4"]').isDisabled());
  const admin=await open('admin','','endpoint');
  await admin.getByLabel('Chuyển BGK').selectOption('101');
  await admin.getByText('Đã hoàn tất · 80.0/100',{exact:true}).waitFor();
  await admin.getByLabel('Chuyển BGK').selectOption('102');
  await admin.getByText('BGK này chưa có điểm cho hồ sơ.',{exact:true}).waitFor();
  assert.equal(await admin.locator('#editor-complete').count(),0);
  assert.deepEqual(pageErrors,[]);
  console.log('PASS: nested Editor route, embedded/configured session, missing session and non-JSON errors, API list/detail, draft, retry, judge isolation, and read-only admin.');
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
