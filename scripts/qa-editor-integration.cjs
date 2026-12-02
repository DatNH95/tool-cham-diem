const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(process.argv.includes('--handoff')?'handoff-editor-api':'tmp/editor-integration');
const ballots=new Map();
let fail=true;
const codes=['DD-1','DD-2','DD-3','DD-4','DD-5'];
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try{
  async function open(role,judgeId){
   const page=await browser.newPage();
   page.on('pageerror',e=>pageErrors.push(e.message));
   await page.route('https://editor.test/**',async route=>{
    const url=new URL(route.request().url()),q=url.searchParams,module=q.get('module');
    const send=(data,error=0)=>route.fulfill({json:{error,data}});
    if(url.pathname==='/session')return route.fulfill({json:{role,judgeId,name:'Người chấm '+judgeId,canViewJudgeBallots:role==='admin'}});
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
    const file=path.join(root,url.pathname==='/'?'index.html':url.pathname.slice(1));
    if(!fs.existsSync(file))return route.fulfill({status:404});
    return route.fulfill({path:file});
   });
   await page.goto('https://editor.test/');
   await page.getByRole('button',{name:/Điểm đến du lịch của năm/}).first().waitFor();
   await page.evaluate(()=>proceedFromStep1());
   await page.getByRole('button',{name:/Mở phiếu chấm|Xem lại phiếu|Tiếp tục chấm/}).first().click();
   await page.getByText('Mô tả hồ sơ',{exact:true}).waitFor();
   assert.equal(await page.getByText('excluded@example.com').count(),0);
   return page;
  }
  const pageErrors=[];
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
  const admin=await open('admin','');
  await admin.getByLabel('Chuyển BGK').selectOption('101');
  await admin.getByText('Đã hoàn tất · 80.0/100',{exact:true}).waitFor();
  await admin.getByLabel('Chuyển BGK').selectOption('102');
  await admin.getByText('BGK này chưa có điểm cho hồ sơ.',{exact:true}).waitFor();
  assert.equal(await admin.locator('#editor-complete').count(),0);
  assert.deepEqual(pageErrors,[]);
  console.log('PASS: API list/detail, draft, failed submit retry, server-backed review, judge isolation, admin read-only, and payload types.');
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
