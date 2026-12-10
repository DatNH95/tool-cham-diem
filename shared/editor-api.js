/* Standalone Editor integration. Session endpoint is supplied by the host. */
const editorApi = {
  endpoint: '/api/travel_award.php',
  session: null,
  judges: [],
  rosterError: '',
  viewedJudgeId: '',
  viewedBallot: null,
  dirty: new Set(),
  busy: false
};
const JUDGE_PANEL_DATA = {currentJudgeId:null, judges:[]};
const registrationLabels = __REGISTRATION_LABELS__;
const apiId = value => /^\d+$/.test(String(value ?? '')) ? String(value) : '';
const apiText = value => typeof value === 'string' ? value : '';

function getApiStorageStatus(profileId, record) {
  if (!editorApi.session?.judgeId) return 'Editor chưa truyền mã BGK để lưu phiếu.';
  if (editorApi.dirty.has(profileId)) return 'Có thay đổi chưa lưu vào hệ thống.';
  return record.status === 'draft' ? 'Đã lưu nháp vào hệ thống.' : '';
}

async function readEditorJson(response, endpoint, label) {
  const path = endpoint.pathname;
  if (response.status === 401 || response.status === 403) {
    throw Error(`${label} (${path}) từ chối truy cập (HTTP ${response.status}). Vui lòng đăng nhập lại hoặc liên hệ DEV.`);
  }
  if (!response.ok) throw Error(`${label} (${path}) trả HTTP ${response.status}. Vui lòng liên hệ DEV.`);

  try {
    return await response.json();
  } catch {
    throw Error(`${label} (${path}) không trả JSON hợp lệ. Vui lòng liên hệ DEV kiểm tra đường dẫn và quyền truy cập.`);
  }
}

function updateEditorHeaderAccount(session,name) {
  const configured=apiText(session.logoutUrl).trim()||
    document.querySelector('meta[name="travel-awards-editor-logout-url"]')?.content.trim();
  let logout;
  if(configured){
    try{
      const url=new URL(configured,location.href);
      if(url.origin===location.origin&&/^https?:$/.test(url.protocol)&&!url.username&&!url.password)
        logout=()=>location.assign(url.href);
    }catch{}
  }
  const role=session.role==='admin'?'admin':editorApi.session.judgeId?'bgk':'';
  const email=apiText(session.email).trim();
  const username=role==='admin'&&/^[^\s@]+@[^\s@]+$/.test(email)?email.split('@')[0]:'';
  setTravelHeaderAccount(username||name,'Đăng xuất',logout,role);
}

async function loadEditorSession() {
  const embeddedSession = document.getElementById('travel-awards-editor-session');
  if (embeddedSession) {
    try {
      return JSON.parse(embeddedSession.textContent);
    } catch {
      throw Error('Dữ liệu phiên do Editor cung cấp không phải JSON hợp lệ. Vui lòng liên hệ DEV.');
    }
  }

  const endpointConfig = document.querySelector('meta[name="travel-awards-editor-session-endpoint"]');
  if (!endpointConfig) return {};

  const endpoint = endpointConfig.content.trim();
  if (!endpoint) throw Error('Đường dẫn API phiên Editor đang để trống. Vui lòng liên hệ DEV.');
  const url = new URL(endpoint, location.href);
  if (url.origin !== location.origin) throw Error('Endpoint phiên Editor phải cùng origin với trang chấm điểm.');

  const response = await fetch(url, {
    credentials:'same-origin', cache:'no-store', headers:{Accept:'application/json'},
    signal:AbortSignal.timeout(15000), redirect:'error'
  });
  return readEditorJson(response, url, 'API phiên Editor');
}

async function requestEditorApi(module, params={}, form) {
  const url = new URL(editorApi.endpoint, location.href);
  url.searchParams.set('module', module);
  for (const [key,value] of Object.entries(params)) url.searchParams.set(key,value);
  const response = await fetch(url, {credentials:'same-origin', cache:'no-store', headers:{Accept:'application/json'},
    signal:AbortSignal.timeout(20000), ...(form ? {method:'POST',body:form,redirect:'error'} : {})});
  const result = await readEditorJson(response, url, `API ${module}`);
  if (![0,'0'].includes(result?.error)) throw Error('Hệ thống từ chối yêu cầu.');
  return result.data;
}

async function runEditorRequest(action) {
  if(editorApi.busy)return;
  editorApi.busy=true;
  const app=document.getElementById('appStepContainer');
  const status=document.getElementById('editor-api-status');
  app.inert=true;
  status.textContent='Đang kết nối hệ thống…';
  try {await action();status.textContent='';}
  catch(error){status.textContent=error instanceof Error?error.message:'Không thể kết nối hệ thống.';}
  finally{app.inert=false;editorApi.busy=false;}
}

function mapEditorProfile(row,category) {
  const id=apiId(row.id);
  if(!id||row.category_code!==category.id)throw Error('Mã hồ sơ hoặc hạng mục không khớp.');
  const form=row.form_data || {};
  const labels=registrationLabels[category.registrationLabel] || {};
  function sections(prefix,titles,label){
    return Object.entries(form).filter(([key,value])=>new RegExp('^'+prefix+'_\\d+$').test(key)&&apiText(value).trim())
      .sort(([a],[b])=>Number(a.split('_')[1])-Number(b.split('_')[1]))
      .map(([key,content])=>{const i=Number(key.split('_')[1]);return {title:titles?.[i]||label+' '+(i+1),content};});
  }
  return {id,sourceId:id,categoryId:category.id,code:'HS-'+id,title:apiText(row.nomination_name)||'HS-'+id,
    dataSource:'editor-api',organization:apiText(form.entity_name||form.authority),
    summary:apiText(form.introduction),achievements:apiText(form.achievements),differentiation:apiText(form.differentiators),
    operationalData:sections('professional',labels.fields,'Thông tin chuyên môn'),
    criterionNarratives:sections('narrative',labels.narratives,'Nội dung báo cáo'),
    address:apiText(form.address),location:apiText(form.address),website:apiText(form.website),
    fanpage:apiText(form.social_url),representative:apiText(form.authority),registeredAt:apiText(row.created_at),
    evidenceFolderUrl:apiText(form.dossier_link),gallery:[],attachments:[]};
}

function readApiBallot(rows,category,profileId,judgeId) {
  if(!Array.isArray(rows))throw Error('API trả dữ liệu phiếu không hợp lệ.');
  const ballot=createEditorEvaluation();
  ballot.judgeId=judgeId;
  ballot.profileId=profileId;
  ballot.judgeName=editorApi.session?.name;
  const seen=new Set();
  let submitted=true;
  for(const row of rows){
    if(apiId(row.product_id)!==profileId||apiId(row.judge_account_id)!==judgeId)continue;
    const code=row.type;
    if(!category.criteria.some(c=>c.code===code))continue;
    const score=Number(row.score);
    if(seen.has(code)||!Number.isInteger(score)||score<1||score>5||!['1','2'].includes(String(row.status)))
      throw Error('API trả điểm, trạng thái hoặc tiêu chí trùng không hợp lệ.');
    seen.add(code);
    ballot.scores[code]=score;
    ballot.notes[code]=apiText(row.explanation);
    if(String(row.status)!=='1')submitted=false;
  }
  ballot.status=seen.size?(submitted&&validateScoringSubmission(category,ballot).isValid?'completed':'draft'):'unscored';
  return ballot;
}

async function loadApiJudgeRoster(){
  try{
    const roster=await requestEditorApi('getListBGK');
    if(!Array.isArray(roster))throw Error('API getListBGK trả danh sách sai định dạng.');
    editorApi.judges=roster.filter(j=>apiId(j.userid)&&String(j.status)==='1')
      .map(j=>({id:apiId(j.userid),name:[apiText(j.firstname).trim(),apiText(j.lastname).trim()].filter(Boolean).join(' ')||'BGK '+apiId(j.userid)}));
    editorApi.rosterError='';
  }catch(error){
    editorApi.rosterError=error instanceof Error?error.message:'Không thể kết nối API getListBGK.';
  }
}
function retryApiJudgeRoster(){
  return runEditorRequest(async()=>{await loadApiJudgeRoster();renderAll();});
}

function canSwitchApiJudge(){return editorApi.session?.canViewJudgeBallots===true;}
function isEditorAdminPreview(){
  return canSwitchApiJudge()&&Boolean(editorApi.viewedJudgeId||!editorApi.session.judgeId);
}
function getProfileSubmittedJudgeNames(){return [];}
function renderJudgePanel(profile){
  const t=escapeHtml;
  const admin = isEditorAdminPreview();
  const currentJudgeId = editorApi.session.judgeId;
  const name = admin ? editorApi.judges.find(j => j.id === editorApi.viewedJudgeId)?.name : editorApi.session.name;
  const owner = name || (admin ? 'Chưa chọn BGK để xem phiếu' : 'Editor chưa truyền mã BGK đang đăng nhập');
  const roster = editorApi.judges.map(judge => {
    const own = !admin && judge.id === currentJudgeId;
    const initials = judge.name.split(/\s+/).slice(-2).map(part => part[0]).join('').toUpperCase();
    return `<li class="${own?'is-current-judge':''}"><span class="judge-council-avatar" aria-hidden="true">${t(initials)}</span><div><strong>${t(judge.name)}${own?'<small>Bạn</small>':''}</strong></div></li>`;
  }).join('');
  const rosterDetails = roster
    ? `<details class="judge-council-details" data-workspace-detail="council"><summary>Xem danh sách ${editorApi.judges.length} BGK</summary><ul class="judge-council-roster">${roster}</ul></details>`
    : '<p class="judge-council-note">Chưa có BGK đang hoạt động.</p>';
  const rosterStatus=editorApi.rosterError
    ? `<div class="judge-council-note" role="status"><p>Không tải được danh sách BGK từ hệ thống.</p><p>${t(editorApi.rosterError)}</p><button type="button" class="editor-secondary" onclick="retryApiJudgeRoster()">Thử tải lại BGK</button></div>`
    : rosterDetails;
  return `<section class="judge-council" aria-labelledby="judge-council-title"><div class="judge-council-heading"><div><h2 id="judge-council-title">Hội đồng chấm hồ sơ</h2><p>${t(profile.code)} · Phiếu riêng cho từng BGK</p></div></div>
    ${rosterStatus}
    ${canSwitchApiJudge()&&!currentJudgeId?'<p class="judge-council-note">Phiên Admin chưa có mã BGK. Partner cần cấp mã BGK cho tài khoản này để chấm phiếu cá nhân.</p>':''}
    <div class="judge-council-owner"><span>${admin?'Đang xem phiếu của':'Người chấm phiếu này'}</span><strong>${t(owner)}</strong>
    ${canSwitchApiJudge()?'<label>Chuyển BGK <select onchange="selectApiJudge(this.value)"><option value="">'+(currentJudgeId?'Phiếu của tôi':'Chọn BGK')+'</option>'+editorApi.judges.filter(j=>j.id!==currentJudgeId).map(j=>`<option value="${j.id}" ${j.id===editorApi.viewedJudgeId?'selected':''}>${t(j.name)}</option>`).join('')+'</select></label>':''}</div></section>`;
}
function renderEditorAdminBallot(category){
  const ballot=editorApi.viewedBallot,t=escapeHtml;
  if(!editorApi.viewedJudgeId)return editorApi.rosterError
    ? '<p>Hãy tải lại danh sách BGK trước khi chọn phiếu để xem.</p>'
    : '<p>Chọn BGK để xem phiếu.</p>';
  if(!ballot||ballot.status==='unscored')return '<p>BGK này chưa có điểm cho hồ sơ.</p>';
  const score=computeJudgeScore(category,ballot);
  return `<div class="editor-admin-ballot"><p>${ballot.status==='completed'?'Đã hoàn tất':'Bản nháp'}${score?.complete?' · '+score.score100.toFixed(1)+'/100':''}</p><dl>${category.criteria.map(c=>`<div><dt>${t(c.code)} · ${t(c.name)}</dt><dd class="editor-admin-criterion-score">${ballot.scores[c.code]??'—'}/5</dd>${ballot.notes[c.code]?'<dd class="editor-admin-criterion-note">'+t(ballot.notes[c.code])+'</dd>':''}</div>`).join('')}</dl></div>`;
}
function selectApiJudge(id){
  if(!canSwitchApiJudge()||(id&&!editorApi.judges.some(j=>j.id===id)))return renderAll();
  return runEditorRequest(async()=>{
    const category=getCategoryById(appState.selectedCategoryId),profileId=appState.selectedProfileId;
    try{
      if(id){
        const rows=await requestEditorApi('getMark',{hoso_id:profileId,bgk_id:id});
        editorApi.viewedBallot=readApiBallot(rows,category,profileId,id);
      }else{
        const ownId=editorApi.session.judgeId;
        if(ownId&&!editorApi.dirty.has(profileId)){
          const rows=await requestEditorApi('getMark',{hoso_id:profileId,bgk_id:ownId});
          appState.evaluations[profileId]=readApiBallot(rows,category,profileId,ownId);
        }
        editorApi.viewedBallot=null;
      }
      editorApi.viewedJudgeId=id;
      editorUI.mobilePanel='scoring';
    }finally{renderAll();}
  });
}

saveState=()=>true;
editorStoreChange=function(){
  const {profile,record}=editorCurrent();
  record.status='draft';
  editorApi.dirty.add(profile.id);
};
const apiSelectScore=selectCriterionScore;
const apiEditNote=handleCriterionNoteInput;
function apiBallotLocked(){
  return editorApi.busy||isEditorAdminPreview()||appState.evaluations[appState.selectedProfileId]?.status==='completed';
}
selectCriterionScore=(code,score)=>{if(!apiBallotLocked())apiSelectScore(code,score);};
handleCriterionNoteInput=(code,note)=>{if(!apiBallotLocked())apiEditNote(code,note);};
const apiRender=renderAll;
renderAll=function(){if(editorApi.session)apiRender();};
const apiGoToStep=goToStep;
const apiOpenProfile=openProfileForScoring;
goToStep=function(step){if(!editorApi.busy)apiGoToStep(step);};

async function loadApiCategoryProfiles(category) {
  const rows = await requestEditorApi('getListHoSo', {hangmuc_id:category.id});
  if (!Array.isArray(rows)) throw Error('Danh sách hồ sơ không hợp lệ.');
  return rows.map(row => mapEditorProfile(row,category));
}

async function loadApiCategoryCounts(categories, judgeId) {
  for (let i = 0; i < categories.length; i += 4) {
    await Promise.all(categories.slice(i,i+4).map(async category => {
      try {
        PROFILES_BY_CATEGORY[category.id] = await loadApiCategoryProfiles(category);
      } catch {
        // An absent list is unknown. Selecting this category retries the request.
      }
    }));
  }
  if (!judgeId) return;
  try {
    const marks = await requestEditorApi('getMark',{bgk_id:judgeId});
    for (const category of categories) {
      for (const profile of PROFILES_BY_CATEGORY[category.id] || []) {
        appState.evaluations[profile.id] = readApiBallot(marks,category,profile.id,judgeId);
      }
    }
  } catch {
    // Opening the category retries loading the judge's ballots.
  }
}
async function showApiCategoryProfiles(){
    const category=getCategoryById(appState.selectedCategoryId);
    const mapped=await loadApiCategoryProfiles(category);
    const judgeId=editorApi.session.judgeId;
    if(judgeId){
      const marks=await requestEditorApi('getMark',{bgk_id:judgeId});
      const ballots=mapped.filter(p=>!editorApi.dirty.has(p.id))
        .map(p=>[p.id,readApiBallot(marks,category,p.id,judgeId)]);
      Object.assign(appState.evaluations,Object.fromEntries(ballots));
    }
    PROFILES_BY_CATEGORY[category.id]=mapped;
    appState.selectedProfileId=mapped[0]?.id||null;
    apiGoToStep(2);
}
proceedFromStep1=()=>runEditorRequest(showApiCategoryProfiles);
async function showApiProfile(id){
    if(!apiId(id))return;
    const category=getCategoryById(appState.selectedCategoryId),profiles=PROFILES_BY_CATEGORY[category.id];
    const index=profiles.findIndex(p=>p.id===id);
    if(index<0)return;
    try{
      const detail=mapEditorProfile(await requestEditorApi('getDetailHoSo',{id}),category);
      if(detail.id!==id)throw Error('API trả sai hồ sơ.');
      const judgeId=isEditorAdminPreview()?editorApi.viewedJudgeId:editorApi.session.judgeId;
      if(judgeId&&(isEditorAdminPreview()||!editorApi.dirty.has(id))){
        const ballot=readApiBallot(await requestEditorApi('getMark',{hoso_id:id,bgk_id:judgeId}),category,id,judgeId);
        if(isEditorAdminPreview())editorApi.viewedBallot=ballot;
        else appState.evaluations[id]=ballot;
      }
      profiles[index]=detail;
      apiOpenProfile(id);
    }catch(error){renderAll();throw error;}
}
openProfileForScoring=id=>runEditorRequest(()=>showApiProfile(id));
switchProfileInStep3=openProfileForScoring;
proceedFromStep2=()=>openProfileForScoring(appState.selectedProfileId);

function saveApiBallot(final){
  if(isEditorAdminPreview()||appState.currentStep!==3)return;
  if(!editorApi.session?.judgeId){
    showToast('Editor chưa truyền mã BGK để lưu phiếu.');
    return;
  }
  const {profile,category,record}=editorCurrent();
  if(record.status==='completed')return;
  if(final&&!validateScoringSubmission(category,record).isValid)return;
  const criteria=category.criteria.filter(c=>Number.isInteger(record.scores[c.code])&&record.scores[c.code]>=1&&record.scores[c.code]<=5);
  if(!criteria.length){showToast('Chọn ít nhất một tiêu chí trước khi lưu nháp.');return;}
  const body=new URLSearchParams({hoso_id:profile.id,bgk_id:editorApi.session.judgeId,status:final?'1':'2'});
  for(const c of criteria){
    body.append('arrType[]',c.code);
    body.set('arrMark['+c.code+']',record.scores[c.code]);
    body.set('arrComment['+c.code+']',record.notes[c.code]||'');
  }
  return runEditorRequest(async()=>{
    await requestEditorApi('chamDiemHoSo',{},body);
    record.status=final?'completed':'draft';
    editorApi.dirty.delete(profile.id);
    if(final)apiGoToStep(4);
    else updateEditorSummary();
  });
}
saveEditorDraft=()=>saveApiBallot(false);
submitProfileEvaluation=()=>saveApiBallot(true);

window.addEventListener('DOMContentLoaded',()=>{
  const app=document.getElementById('appStepContainer');
  app.insertAdjacentHTML('beforebegin','<p id="editor-api-status" role="status" aria-live="polite"></p>');
  runEditorRequest(async()=>{
    const session = await loadEditorSession();
    if (!session || typeof session !== 'object' || Array.isArray(session)) {
      throw Error('API phiên Editor không trả thông tin tài khoản hợp lệ.');
    }
    const judgeId=apiId(session.judgeId ?? session.userid);
    const admin=session.canViewJudgeBallots===true && session.role==='admin';
    const categories=await requestEditorApi('getListHangMuc');
    const supported=AWARD_CATEGORIES.filter(c=>typeof categories?.[c.group]?.[c.id]==='string');
    if(!supported.length)throw Error('Không có hạng mục khớp với bộ tiêu chí.');
    await loadApiJudgeRoster();
    for(const c of supported){
      c.registrationLabel=c.name;
      c.name=categories[c.group][c.id];
    }
    AWARD_CATEGORIES.splice(0,AWARD_CATEGORIES.length,...supported);
    appState.selectedCategoryId=supported[0].id;
    JUDGE_PANEL_DATA.currentJudgeId=judgeId;
    const sessionName=apiText(session.name).trim();
    const rosterName=editorApi.judges.find(j=>j.id===judgeId)?.name;
    const judgeName=session.role==='admin'
      ? sessionName||'Admin Ban tổ chức'
      : rosterName||sessionName||(judgeId?'BGK '+judgeId:'');
    JUDGE_PANEL_DATA.judges=judgeId?[{id:judgeId,name:judgeName}]:[];
    editorApi.session={judgeId,name:judgeName,canViewJudgeBallots:admin};
    await loadApiCategoryCounts(supported,judgeId);
    updateEditorHeaderAccount(session,judgeName);
    renderAll();
    if(typeof openHandoffEntry==='function')await openHandoffEntry();
  });
});
