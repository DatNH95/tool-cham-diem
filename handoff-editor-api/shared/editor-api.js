function setTravelHeaderAccount(name, actionLabel, onAction, role) {
  const menu=document.getElementById('main')?.shadowRoot?.querySelector('.travel-account');
  if(!menu)return;
  const button=menu.querySelector('.travel-account-action');
  menu.querySelector('.travel-account-name').textContent=name||'Chưa xác định tài khoản';
  const badge=menu.querySelector('.travel-account-role');
  if(badge){
    badge.textContent=role==='admin'?'Admin':role==='bgk'?'BGK':'';
    badge.dataset.role=role||'';
    badge.hidden=!badge.textContent;
  }
  button.hidden=!onAction;
  button.textContent=onAction?actionLabel:'';
  button.onclick=onAction||null;
}

function configureTravelHeaderAccount() {
  const menu=document.getElementById('main')?.shadowRoot?.querySelector('.travel-account');
  if(!menu)return;
  document.addEventListener('pointerdown',event=>{
    if(menu.open&&!event.composedPath().includes(menu))menu.open=false;
  });
  menu.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&menu.open){
      event.preventDefault();
      menu.open=false;
      menu.querySelector('summary').focus();
    }
  });
}
document.addEventListener('DOMContentLoaded',configureTravelHeaderAccount);

/* Standalone Editor integration. Session endpoint is supplied by the host. */
const editorApi = {
  endpoint: '/api/travel_award.php',
  session: null,
  judges: [],
  rosterError: '',
  councilProgress: null,
  viewedJudgeId: '',
  viewedBallot: null,
  categoryLists: new Map(),
  ownMarks: null,
  nextRequestAt: 0,
  retryRead: null,
  dirty: new Set(),
  busy: false
};
const JUDGE_PANEL_DATA = {currentJudgeId:null, judges:[]};
const registrationLabels = {
  "Điểm đến du lịch của năm": {
    "fields": [
      "Số liệu khách và tổng thu du lịch",
      "Sản phẩm, hạ tầng và kết nối giao thông mới",
      "Chính sách và chương trình xúc tiến",
      "Hoạt động bảo tồn và phát triển cộng đồng",
      "Kênh truyền thông chính thức"
    ],
    "narratives": [
      "Trách nhiệm bền vững: bảo tồn di sản, môi trường và cộng đồng",
      "Phát triển sản phẩm mới, hạ tầng và kết nối giao thông",
      "Chính sách, môi trường đầu tư và xúc tiến du lịch"
    ]
  },
  "Doanh nghiệp lữ hành của năm": {
    "fields": [
      "Doanh thu và lượt khách",
      "Kết quả theo phân khúc",
      "Sản phẩm tour tiêu biểu",
      "Quy mô nhân sự",
      "Kênh truyền thông chính thức"
    ],
    "narratives": [
      "Trách nhiệm bền vững: du lịch có trách nhiệm với điểm đến và đối tác địa phương",
      "Đa dạng và chất lượng sản phẩm tour",
      "Năng lực vận hành, chất lượng đội ngũ nhân sự và hướng dẫn viên",
      "Ứng dụng công nghệ, đổi mới sản phẩm"
    ]
  },
  "Khách sạn của năm": {
    "fields": [
      "Quy mô và hiệu quả kinh doanh",
      "Đánh giá trên các nền tảng OTA",
      "Quy mô và đào tạo nhân sự",
      "Kênh truyền thông chính thức"
    ],
    "narratives": [
      "Thực hành bền vững, bảo vệ môi trường",
      "Chất lượng cơ sở vật chất và tiện nghi",
      "Chất lượng dịch vụ và phát triển đội ngũ nhân sự",
      "Đổi mới trải nghiệm khách hàng"
    ]
  },
  "Khu nghỉ dưỡng của năm (Resort)": {
    "fields": [
      "Quy mô và hiệu quả kinh doanh",
      "Đánh giá trên các nền tảng OTA",
      "Quy mô và đào tạo nhân sự",
      "Kênh truyền thông chính thức"
    ],
    "narratives": [
      "Thực hành bền vững, bảo vệ môi trường",
      "Không gian, kiến trúc và cảnh quan",
      "Trải nghiệm và dịch vụ nghỉ dưỡng cao cấp (spa, ẩm thực, giải trí) cung cấp cho du khách tại khu nghỉ",
      "Bản sắc địa phương và tính độc đáo tại khu nghỉ"
    ]
  },
  "Hãng hàng không du lịch của năm": {
    "fields": [
      "Mạng đường bay và tần suất",
      "Số hành khách vận chuyển",
      "Tỷ lệ chuyến bay đúng giờ (OTP)",
      "Chương trình giá và kích cầu",
      "Hợp tác quảng bá điểm đến",
      "Kênh truyền thông chính thức"
    ],
    "narratives": [
      "Trách nhiệm bền vững: giảm phát thải, nhiên liệu bền vững",
      "Mạng đường bay, tần suất và đường bay du lịch mới",
      "Chính sách giá và chương trình kích cầu du lịch",
      "Hợp tác quảng bá điểm đến với địa phương/doanh nghiệp",
      "Đổi mới trải nghiệm khách hàng"
    ]
  },
  "Trải nghiệm du lịch của năm": {
    "fields": [
      "Lượng khách và tăng trưởng",
      "Hiệu quả truyền thông",
      "Đánh giá trên các nền tảng",
      "Kênh truyền thông chính thức"
    ],
    "narratives": [
      "Giá trị cộng đồng và di sản của sản phẩm trải nghiệm",
      "Tính sáng tạo, độc đáo của sản phẩm trải nghiệm",
      "Chất lượng tổ chức, chuyên nghiệp trong vận hành"
    ]
  },
  "Sáng kiến du lịch bền vững của năm": {
    "fields": [
      "Sáng kiến và phạm vi triển khai",
      "Kết quả và tác động",
      "So sánh trước và sau triển khai"
    ],
    "narratives": [
      "Mức độ đổi mới so với thực hành hiện tại",
      "Tính khả thi và hiệu quả đo lường được",
      "Tác động môi trường và xã hội cụ thể",
      "Khả năng nhân rộng"
    ]
  },
  "Điểm đến du lịch xanh của năm": {
    "fields": [
      "Chứng nhận xanh hoặc bền vững",
      "Kết quả phát triển du lịch xanh"
    ],
    "narratives": [
      "Mức độ đổi mới trong chính sách và hành động môi trường",
      "Hiệu quả đo lường được",
      "Sự tham gia và hưởng lợi của cộng đồng địa phương và doanh nghiệp"
    ]
  },
  "Sản phẩm du lịch sáng tạo của năm": {
    "fields": [
      "Giới thiệu sản phẩm",
      "Hiệu quả kinh doanh",
      "Kênh truyền thông chính thức"
    ],
    "narratives": [
      "Tính mới và độc đáo",
      "Tiềm năng phát triển và khả năng nhân rộng dài hạn"
    ]
  },
  "Chuyển đổi số xuất sắc trong du lịch": {
    "fields": [
      "Giải pháp và thời gian triển khai",
      "Công nghệ sử dụng",
      "Hiệu quả vận hành"
    ],
    "narratives": [
      "Mức độ ứng dụng công nghệ (AI, dữ liệu, ứng dụng…)",
      "Hiệu quả cải thiện trải nghiệm khách hàng",
      "Hiệu quả vận hành nội bộ"
    ]
  },
  "Làng du lịch cộng đồng tiêu biểu của năm": {
    "fields": [
      "Giới thiệu mô hình",
      "Kết quả hoạt động du lịch",
      "Sự tham gia và sinh kế cộng đồng"
    ],
    "narratives": [
      "Tính đặc sắc, khác biệt của mô hình (bảo tồn văn hóa, bản sắc địa phương)",
      "Tính bền vững trong vận hành",
      "Mức độ tham gia và hưởng lợi của cộng đồng địa phương"
    ]
  },
  "Trải nghiệm ẩm thực du lịch của năm": {
    "fields": [
      "Doanh thu và lượt khách",
      "Mô hình và trải nghiệm ẩm thực",
      "Giải thưởng hoặc xếp hạng",
      "Kênh truyền thông chính thức",
      "Đánh giá trên các nền tảng"
    ],
    "narratives": [
      "Chất lượng và tính đặc trưng, sáng tạo của ẩm thực",
      "Chất lượng trải nghiệm phục vụ du khách"
    ]
  },
  "Chiến dịch quảng bá du lịch của năm": {
    "fields": [
      "Chiến dịch và thời gian triển khai",
      "KPI mục tiêu và kết quả",
      "Hiệu quả truyền thông và kích cầu"
    ],
    "narratives": [
      "Tính sáng tạo và thông điệp chiến dịch",
      "Hiệu quả đóng góp về tăng trưởng du lịch và tăng trưởng thương hiệu điểm đến đo lường được"
    ]
  }
};
const apiId = value => /^\d+$/.test(String(value ?? '')) ? String(value) : '';
const apiText = value => typeof value === 'string' ? value : '';
const editorReadCacheMs = 30_000;
const editorRequestGapMs = 300;
const editorStartupSpreadMs = 400;
const editorCouncilCacheMs = 12_000;
const editorRequestLock = 'travel-awards:partner-api';
const editorRequestDeadlineKey = editorRequestLock + ':not-before';

function editorRequestDeadline() {
  try {
    const sharedDeadline = Number(localStorage.getItem(editorRequestDeadlineKey));
    return Math.max(editorApi.nextRequestAt, Number.isFinite(sharedDeadline) ? sharedDeadline : 0);
  } catch {
    return editorApi.nextRequestAt;
  }
}

function paceEditorRequests(gapMs) {
  editorApi.nextRequestAt = Math.max(editorRequestDeadline(), Date.now() + gapMs);
  try {localStorage.setItem(editorRequestDeadlineKey, String(editorApi.nextRequestAt));} catch {}
}

async function waitForEditorRequestDeadline() {
  let remainingMs;
  while ((remainingMs = editorRequestDeadline() - Date.now()) > 0) {
    await new Promise(resolve => setTimeout(resolve, Math.min(30_000, remainingMs)));
  }
}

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
  if (response.status === 429 || response.status >= 500) {
    const retryAfter = response.headers.get('Retry-After');
    const waitMs = /^\d+$/.test(retryAfter || '') ? Number(retryAfter) * 1000 : Date.parse(retryAfter) - Date.now();
    paceEditorRequests(Math.max(1000, Number.isFinite(waitMs) ? waitMs : 0));
    throw Error(`${label} đang bận (HTTP ${response.status}). Vui lòng thử lại.`);
  }
  if (!response.ok) throw Error(`${label} (${path}) trả HTTP ${response.status}. Vui lòng liên hệ DEV.`);

  try {
    return await response.json();
  } catch (error) {
    if (error?.name === 'TimeoutError' || error?.name === 'AbortError') throw error;
    throw Error(`${label} (${path}) không trả JSON hợp lệ. Vui lòng liên hệ DEV kiểm tra đường dẫn và quyền truy cập.`);
  }
}

async function fetchEditorJson(url, label, timeoutMs, options = {}, gapMs = editorRequestGapMs) {
  async function send() {
    await waitForEditorRequestDeadline();
    try {
      const response = await fetch(url, {
        credentials:'same-origin', cache:'no-store', headers:{Accept:'application/json'},
        signal:AbortSignal.timeout(timeoutMs), ...options
      });
      return await readEditorJson(response, url, label);
    } catch (error) {
      if (error?.name === 'TimeoutError' || error?.name === 'AbortError')
        throw Error(`${label} phản hồi quá lâu. Vui lòng thử lại.`);
      if (error?.name === 'TypeError') throw Error(`Không kết nối được ${label}. Vui lòng thử lại.`);
      throw error;
    } finally {
      paceEditorRequests(gapMs);
    }
  }
  if (!navigator.locks?.request) return send();
  return new Promise((resolve, reject) => {
    navigator.locks.request(editorRequestLock, async () => {
      try { resolve(await send()); }
      catch (error) { reject(error); }
      // The response can reach the UI immediately, but the lock must cover the
      // cooldown because localStorage changes may arrive late in another tab.
      await waitForEditorRequestDeadline();
    }).catch(reject);
  });
}

function getAdminAccountName(session) {
  const email=apiText(session.email).trim();
  return session.role==='admin'&&/^[^\s@]+@[^\s@]+$/.test(email)?email.split('@')[0]:'';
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
  setTravelHeaderAccount(getAdminAccountName(session)||name,'Đăng xuất',logout,role);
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

  return fetchEditorJson(url, 'API phiên Editor', 15000, {redirect:'error'});
}

async function requestEditorApi(module, params={}, form, gapMs) {
  const url = new URL(editorApi.endpoint, location.href);
  url.searchParams.set('module', module);
  for (const [key,value] of Object.entries(params)) url.searchParams.set(key,value);
  const result = await fetchEditorJson(url, `API ${module}`, 20000,
    form ? {method:'POST',body:form,redirect:'error'} : undefined, gapMs);
  if (![0,'0'].includes(result?.error)) throw Error('Hệ thống từ chối yêu cầu.');
  return result.data;
}

function clearEditorApiStatus() {
  editorApi.retryRead = null;
  document.getElementById('editor-api-status').textContent = '';
  document.getElementById('editor-api-retry').hidden = true;
}

async function runEditorRequest(action, retryable = true) {
  if(editorApi.busy)return;
  editorApi.busy=true;
  const app=document.getElementById('appStepContainer');
  const status=document.getElementById('editor-api-status');
  clearEditorApiStatus();
  app.inert=true;
  status.textContent='Đang kết nối hệ thống…';
  const slowNotice=setTimeout(()=>{
    if(status.textContent==='Đang kết nối hệ thống…')status.textContent='Đang chờ Partner trả dữ liệu…';
  },4500);
  try {await action();status.textContent='';}
  catch(error){
    status.textContent=error instanceof Error?error.message:'Không thể kết nối hệ thống.';
    if(retryable){
      editorApi.retryRead=action;
      document.getElementById('editor-api-retry').hidden=false;
    }
  }
  finally{clearTimeout(slowNotice);app.inert=false;editorApi.busy=false;}
}

function decodeProfileText(value) {
  return apiText(value).replace(/&(?:#[0-9]+|#x[0-9a-f]+|[a-z][a-z0-9]+);/gi, entity => {
    const decoder = document.createElement('textarea');
    // Decode only a matched entity. The profile renderers escape the resulting plain text.
    decoder.innerHTML = entity;
    return decoder.value;
  });
}

function mapEditorProfile(row,category) {
  const id=apiId(row.id);
  if(!id||row.category_code!==category.id)throw Error('Mã hồ sơ hoặc hạng mục không khớp.');
  const form=row.form_data || {};
  const labels=registrationLabels[category.registrationLabel] || {};
  function sections(prefix,titles,label){
    return Object.entries(form).filter(([key,value])=>new RegExp('^'+prefix+'_\\d+$').test(key)&&apiText(value).trim())
      .sort(([a],[b])=>Number(a.split('_')[1])-Number(b.split('_')[1]))
      .map(([key,content])=>{const i=Number(key.split('_')[1]);return {title:titles?.[i]||label+' '+(i+1),content:decodeProfileText(content)};});
  }
  return {id,sourceId:id,categoryId:category.id,code:'HS-'+id,title:decodeProfileText(row.nomination_name)||'HS-'+id,
    dataSource:'editor-api',organization:decodeProfileText(form.entity_name||form.authority),
    summary:decodeProfileText(form.introduction),achievements:decodeProfileText(form.achievements),differentiation:decodeProfileText(form.differentiators),
    operationalData:sections('professional',labels.fields,'Thông tin chuyên môn'),
    criterionNarratives:sections('narrative',labels.narratives,'Nội dung báo cáo'),
    address:decodeProfileText(form.address),location:decodeProfileText(form.address),website:apiText(form.website),
    fanpage:apiText(form.social_url),representative:decodeProfileText(form.authority),registeredAt:apiText(row.created_at),
    evidenceFolderUrl:apiText(form.dossier_link),gallery:[],attachments:[]};
}

function readApiBallot(rows,category,profileId,judgeId) {
  if(!Array.isArray(rows))throw Error('API trả dữ liệu phiếu không hợp lệ.');
  const ballot=createEditorEvaluation();
  ballot.judgeId=judgeId;
  ballot.profileId=profileId;
  ballot.judgeName=editorApi.session?.name;
  const seen=new Set();
  const cleared=new Set();
  let submitted=true;
  for(const row of rows){
    if(apiId(row.product_id)!==profileId||apiId(row.judge_account_id)!==judgeId)continue;
    const code=row.type;
    if(!category.criteria.some(c=>c.code===code))continue;
    const rawScore=row.score;
    const score=typeof rawScore==='number'||typeof rawScore==='string'?Number(rawScore):NaN;
    if(seen.has(code))throw Error(`API trả trùng tiêu chí ${code} của phiếu.`);
    // Partner can clear a stored score to zero, a decimal zero, null or an empty string.
    if(rawScore===null||score===0){
      cleared.add(code);
      continue;
    }
    if(cleared.has(code))throw Error(`API trả điểm và dữ liệu reset cùng tiêu chí ${code}.`);
    if(!Number.isInteger(score)||score<1||score>5)
      throw Error(`API trả điểm không hợp lệ cho tiêu chí ${code}.`);
    if(!['1','2'].includes(String(row.status)))
      throw Error(`API trả trạng thái không hợp lệ cho tiêu chí ${code}.`);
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
    let roster=await requestEditorApi('getListBGK');
    // PHP may encode a filtered array with missing indexes as a JSON object.
    if(!Array.isArray(roster)&&roster&&typeof roster==='object'&&Object.keys(roster).every(key=>/^\d+$/.test(key))){
      roster=Object.values(roster);
    }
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
async function readApiCouncilProgress(category, profileId){
  try {
    const rows=await requestEditorApi('getMark',{hoso_id:profileId});
    if(!Array.isArray(rows))throw Error('API trả dữ liệu phiếu không hợp lệ.');
    const judgeIds=new Set(rows.filter(row=>apiId(row.product_id)===profileId)
      .map(row=>apiId(row.judge_account_id)).filter(Boolean));
    const states=new Map();
    const ballots=new Map();
    for(const judgeId of judgeIds){
      try {
        const ballot=readApiBallot(rows,category,profileId,judgeId);
        ballots.set(judgeId,ballot);
        states.set(judgeId,ballot.status);
      }
      catch {states.set(judgeId,'unknown');}
    }
    return {profileId,states,ballots,loadedAt:performance.now()};
  } catch {
    return {profileId,states:null};
  }
}
async function loadApiProfileBallot(category, profileId, judgeId, progress){
  if(progress?.profileId===profileId&&performance.now()-progress.loadedAt<editorCouncilCacheMs){
    const cached=progress.ballots.get(judgeId);
    if(cached)return {...cached,scores:{...cached.scores},notes:{...cached.notes}};
  }
  const rows=await requestEditorApi('getMark',{hoso_id:profileId,bgk_id:judgeId});
  return readApiBallot(rows,category,profileId,judgeId);
}
function retryApiCouncilProgress(){
  if(!canSwitchApiJudge()||appState.currentStep!==3)return;
  return runEditorRequest(async()=>{
    const {category,profile}=editorCurrent();
    editorApi.councilProgress=await readApiCouncilProgress(category,profile.id);
    renderAll();
  });
}
function renderJudgePanel(profile){
  const t=escapeHtml;
  const admin = isEditorAdminPreview();
  const currentJudgeId = editorApi.session.judgeId;
  const name = admin ? editorApi.judges.find(j => j.id === editorApi.viewedJudgeId)?.name : editorApi.session.name;
  const owner = name || (admin ? 'Chưa chọn BGK để xem phiếu' : 'Editor chưa truyền mã BGK đang đăng nhập');
  const showProgress=canSwitchApiJudge();
  const states=editorApi.councilProgress?.profileId===profile.id?editorApi.councilProgress.states:null;
  const stateLabels={completed:'Đã chấm',draft:'Bản nháp',unscored:'Chưa chấm',unknown:'Chưa xác định'};
  const roster = editorApi.judges.map(judge => {
    const own = !admin && judge.id === currentJudgeId;
    const initials = judge.name.split(/\s+/).slice(-2).map(part => part[0]).join('').toUpperCase();
    const state=states?(states.get(judge.id)||'unscored'):'unknown';
    return `<li class="${own?'is-current-judge':''}"><span class="judge-council-avatar" aria-hidden="true">${t(initials)}</span><div><strong>${t(judge.name)}${own?'<small>Bạn</small>':''}</strong>${showProgress?`<span class="judge-council-state${state==='completed'?' is-submitted':''}">${stateLabels[state]}</span>`:''}</div></li>`;
  }).join('');
  const rosterDetails = roster
    ? `<details class="judge-council-details" data-workspace-detail="council"><summary>Xem danh sách ${editorApi.judges.length} BGK</summary><ul class="judge-council-roster">${roster}</ul></details>`
    : '<p class="judge-council-note">Chưa có BGK đang hoạt động.</p>';
  const rosterStatus=editorApi.rosterError
    ? `<div class="judge-council-note" role="status"><p>Không tải được danh sách BGK từ hệ thống.</p><p>${t(editorApi.rosterError)}</p><button type="button" class="editor-secondary" onclick="retryApiJudgeRoster()">Thử tải lại BGK</button></div>`
    : rosterDetails;
  return `<section class="judge-council" aria-labelledby="judge-council-title"><div class="judge-council-heading"><div><h2 id="judge-council-title">Hội đồng chấm hồ sơ</h2><p>${t(profile.code)} · Phiếu riêng cho từng BGK</p></div></div>
    ${rosterStatus}
    ${showProgress&&roster&&!editorApi.rosterError&&!states?'<div class="judge-council-note" role="status"><p>Không tải được trạng thái chấm của hồ sơ.</p><button type="button" class="editor-secondary" onclick="retryApiCouncilProgress()">Thử tải lại trạng thái</button></div>':''}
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
        editorApi.viewedBallot=await loadApiProfileBallot(category,profileId,id,editorApi.councilProgress);
      }else{
        const ownId=editorApi.session.judgeId;
        if(ownId&&!editorApi.dirty.has(profileId)){
          appState.evaluations[profileId]=await loadApiProfileBallot(category,profileId,ownId,editorApi.councilProgress);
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
const apiSelectCategory=selectCategory;
goToStep=function(step){
  if(editorApi.busy)return;
  clearEditorApiStatus();
  apiGoToStep(step);
};
selectCategory=function(id){
  if(editorApi.busy)return;
  clearEditorApiStatus();
  apiSelectCategory(id);
};

async function loadApiCategoryProfiles(category) {
  const cached = editorApi.categoryLists.get(category.id);
  if (cached && performance.now() - cached.loadedAt < editorReadCacheMs) return cached.profiles;
  const rows = await requestEditorApi('getListHoSo', {hangmuc_id:category.id});
  if (!Array.isArray(rows)) throw Error('Danh sách hồ sơ không hợp lệ.');
  const profiles = rows.map(row => mapEditorProfile(row,category));
  editorApi.categoryLists.set(category.id, {profiles,loadedAt:performance.now()});
  return profiles;
}

async function loadOwnApiMarks(judgeId) {
  const cached = editorApi.ownMarks;
  if (cached?.judgeId === judgeId && performance.now() - cached.loadedAt < editorReadCacheMs) return cached.rows;
  const rows = await requestEditorApi('getMark',{bgk_id:judgeId});
  if (!Array.isArray(rows)) throw Error('API trả dữ liệu phiếu không hợp lệ.');
  editorApi.ownMarks = {judgeId,rows,loadedAt:performance.now()};
  return rows;
}
async function showApiCategoryProfiles(){
    const category=getCategoryById(appState.selectedCategoryId);
    const mapped=await loadApiCategoryProfiles(category);
    const judgeId=editorApi.session.judgeId;
    if(judgeId&&mapped.length){
      const marks=await loadOwnApiMarks(judgeId);
      try {
        const ballots=mapped.filter(p=>!editorApi.dirty.has(p.id))
          .map(p=>[p.id,readApiBallot(marks,category,p.id,judgeId)]);
        Object.assign(appState.evaluations,Object.fromEntries(ballots));
      } catch (error) {
        editorApi.ownMarks=null;
        throw error;
      }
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
      const adminPreview=isEditorAdminPreview();
      const judgeId=adminPreview?editorApi.viewedJudgeId:editorApi.session.judgeId;
      const progress=canSwitchApiJudge()?await readApiCouncilProgress(category,id):null;
      if(judgeId&&(adminPreview||!editorApi.dirty.has(id))){
        const ballot=await loadApiProfileBallot(category,id,judgeId,progress);
        if(adminPreview)editorApi.viewedBallot=ballot;
        else appState.evaluations[id]=ballot;
      }
      editorApi.councilProgress=progress;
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
    editorApi.ownMarks=null;
    await requestEditorApi('chamDiemHoSo',{},body);
    if(final){
      // A successful POST alone does not prove the submitted ballot was persisted.
      const confirmed=await loadApiProfileBallot(category,profile.id,editorApi.session.judgeId,null);
      if(confirmed.status!=='completed'||criteria.some(c=>confirmed.scores[c.code]!==record.scores[c.code]))
        throw Error('Partner chưa xác nhận đủ điểm của phiếu sau khi gửi. Điểm đang nhập vẫn còn, vui lòng liên hệ BTC/DEV kiểm tra.');
      Object.assign(record,confirmed);
    }
    record.status=final?'completed':'draft';
    editorApi.dirty.delete(profile.id);
    const progress=editorApi.councilProgress;
    if(progress?.profileId===profile.id){
      progress.states?.set(editorApi.session.judgeId,record.status);
      progress.ballots?.delete(editorApi.session.judgeId);
    }
    if(final)apiGoToStep(4);
    else if(progress?.states)renderAll();
    else updateEditorSummary();
  }, false);
}
saveEditorDraft=()=>saveApiBallot(false);
submitProfileEvaluation=()=>saveApiBallot(true);

async function startEditor(){
  if(!editorApi.session){
    const session = await loadEditorSession();
    if (!session || typeof session !== 'object' || Array.isArray(session)) {
      throw Error('API phiên Editor không trả thông tin tài khoản hợp lệ.');
    }
    const judgeId=apiId(session.judgeId ?? session.userid);
    const admin=session.canViewJudgeBallots===true && session.role==='admin';
    await loadHandoffPages();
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
      ? sessionName||getAdminAccountName(session)||'Admin Ban tổ chức'
      : rosterName||sessionName||(judgeId?'BGK '+judgeId:'');
    JUDGE_PANEL_DATA.judges=judgeId?[{id:judgeId,name:judgeName}]:[];
    editorApi.session={judgeId,name:judgeName,canViewJudgeBallots:admin};
    updateEditorHeaderAccount(session,judgeName);
    renderAll();
  }
  if(typeof openHandoffEntry==='function')await openHandoffEntry();
}

window.addEventListener('DOMContentLoaded',()=>{
  const app=document.getElementById('appStepContainer');
  app.insertAdjacentHTML('beforebegin','<div class="editor-api-feedback"><p id="editor-api-status" role="status" aria-live="polite"></p><button type="button" class="editor-secondary" id="editor-api-retry" hidden>↻ Thử lại</button></div>');
  document.getElementById('editor-api-retry').addEventListener('click',()=>{
    if(editorApi.retryRead)void runEditorRequest(editorApi.retryRead);
  });
  editorApi.nextRequestAt=Date.now()+Math.floor(Math.random()*editorStartupSpreadMs);
  void runEditorRequest(startEditor);
});
