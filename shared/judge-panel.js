// Demo roster and API adapter contract. Persisted ballots override illustrative statuses.
const JUDGE_PANEL_DATA={currentJudgeId:'demo-judge-01',judges:[
  'Nguyễn Minh Anh','Trần Hoàng Nam','Lê Thu Hà','Phạm Quốc Huy','Hoàng Ngọc Linh',
  'Vũ Đức Thành','Đặng Thanh Mai','Bùi Anh Tuấn','Đỗ Phương Thảo','Ngô Minh Quân',
  'Dương Hải Yến','Lý Quang Minh','Đinh Khánh Chi'
].map((name,index)=>({id:`demo-judge-${String(index+1).padStart(2,'0')}`,name})),ballotsByProfile:{}};
// Tab-local preview identity; integration must supply identity from authenticated editor.
try{const id=sessionStorage.getItem('vta2026_demo_judge');if(JUDGE_PANEL_DATA.judges.some(j=>j.id===id))JUDGE_PANEL_DATA.currentJudgeId=id;}catch{}
const editorRolePreview={role:'bgk',viewedJudgeId:null};
function isEditorAdminPreview(){
  return editorRolePreview.role==='admin'&&JUDGE_PANEL_DATA.judges.length===13&&
    JUDGE_PANEL_DATA.judges.every(j=>j.id.startsWith('demo-'));
}
function setEditorRolePreview(role){
  if(!['bgk','admin'].includes(role))return;
  editorRolePreview.role=role;
  editorRolePreview.viewedJudgeId=null;
  renderAll();
  renderDemoHeaderAccount();
}
function selectEditorPreviewJudge(judgeId){
  if(!isEditorAdminPreview()||!JUDGE_PANEL_DATA.judges.some(j=>j.id===judgeId))return;
  editorRolePreview.viewedJudgeId=judgeId;
  editorUI.mobilePanel='scoring';
  renderAll();
  const panel=document.querySelector('[data-workspace-scroll="scoring"]');
  if(panel)panel.scrollTop=0;
  document.getElementById('editor-judge-preview')?.focus({preventScroll:true});
}
function readEditorPreviewBallot(profileId,judgeId){
  if(judgeId===getEditorJudgeId())return appState.evaluations[profileId];
  const saved=JSON.parse(localStorage.getItem(getEditorJudgeStorageKey(judgeId))||'null');
  const ballot=saved?.evaluations?.[profileId];
  if((!saved?.judgeId||saved.judgeId===judgeId)&&(!ballot?.judgeId||ballot.judgeId===judgeId))return ballot;
  return null;
}
function renderEditorAdminBallot(category,profile){
  const judgeId=editorRolePreview.viewedJudgeId||getEditorJudgeId();
  let record;
  try{record=readEditorPreviewBallot(profile.id,judgeId);}
  catch{return '<p class="editor-help" role="alert">Không thể đọc phiếu đã lưu trên trình duyệt.</p>';}
  if(!Object.keys(record?.scores||{}).length)return '<p class="editor-help">BGK này chưa có điểm cho hồ sơ.</p>';
  const score=computeJudgeScore(category,record);
  const completed=record.status==='completed'&&validateScoringSubmission(category,record).isValid;
  const t=escapeHtml;
  return `<div class="editor-admin-ballot"><p><strong>${completed?'Đã hoàn tất phiếu':'Phiếu đang chấm'}${score?.complete?' · '+score.score100.toFixed(1)+'/100':''}</strong></p><dl>${category.criteria.map(c=>`<div><dt>${t(c.code)} · ${t(c.name)}</dt><dd class="editor-admin-criterion-score">${Number.isInteger(record.scores[c.code])?record.scores[c.code]+'/5':'Chưa chấm'}</dd>${record.notes?.[c.code]?`<dd class="editor-admin-criterion-note">${t(record.notes[c.code])}</dd>`:''}</div>`).join('')}</dl></div>`;
}
function renderJudgePanel(profile){
  const t=escapeHtml,judges=JUDGE_PANEL_DATA.judges;
  const demo=judges.length===13&&judges.every(j=>j.id?.startsWith('demo-'));
  // Authorized mock states for preview only. Never submit them as actual judge ballots.
  const mock=demo?judges.map((j,i)=>({judgeId:j.id,status:i>=1&&i<=5?'submitted':i===6?'in_progress':'not_started'})):[];
  if(demo){const own=mock.find(b=>b.judgeId===JUDGE_PANEL_DATA.currentJudgeId);const record=appState.evaluations[profile.id];if(own)own.status=record?.status==='completed'?'submitted':Object.keys(record?.scores||{}).length?'in_progress':'not_started';}
  if(demo)for(const entry of mock){try{
    const record=entry.judgeId===getEditorJudgeId()?appState.evaluations[profile.id]:JSON.parse(localStorage.getItem(getEditorJudgeStorageKey(entry.judgeId))||'null')?.evaluations?.[profile.id];
    if(record)entry.status=record.status==='completed'?'submitted':Object.keys(record.scores||{}).length?'in_progress':'not_started';
  }catch{}}
  const ballots=JUDGE_PANEL_DATA.ballotsByProfile[profile.id]||mock;
  const loaded=demo||Array.isArray(JUDGE_PANEL_DATA.ballotsByProfile[profile.id]);
  const roster=Array.from({length:13},(_,i)=>judges[i]||{id:null,name:`BGK ${String(i+1).padStart(2,'0')}`});
  const submitted=judges.filter(j=>ballots.some(b=>b.judgeId===j.id&&b.status==='submitted')).length;
  return `<section class="judge-council" aria-labelledby="judge-council-title"><div class="judge-council-heading"><div><h2 id="judge-council-title">Hội đồng chấm hồ sơ</h2><p>${t(profile.code)} · Phiếu riêng cho từng BGK</p></div><span class="judge-council-count">${loaded&&judges.length===13?`${submitted}/13 đã chấm`:'13 tài khoản · Chưa đồng bộ'}</span></div><details class="judge-council-details" data-workspace-detail="council"><summary>Xem danh sách & trạng thái 13 BGK</summary><ul class="judge-council-roster">${roster.map(j=>{
    const ballot=j.id?ballots.find(b=>b.judgeId===j.id):null;
    const status=ballot?.status==='submitted'?'Đã chấm':ballot?.status==='not_started'?'Chưa chấm':ballot?.status==='in_progress'?'Đang chấm':'Chưa đồng bộ';
    const own=!isEditorAdminPreview()&&j.id&&j.id===JUDGE_PANEL_DATA.currentJudgeId;
    return `<li class="${own?'is-current-judge':''}"><span class="judge-council-avatar" aria-hidden="true">${t((j.name||'?').trim().split(/\s+/).slice(-2).map(p=>p[0]).join('').toUpperCase())}</span><div><strong>${t(j.name)}${own?'<small>Bạn</small>':''}</strong><span class="judge-council-state ${ballot?.status==='submitted'?'is-submitted':''}">${status}</span></div></li>`;
  }).join('')}</ul><p class="judge-council-note">${judges.length?'Chỉ hiển thị tiến độ; điểm và giải trình của từng BGK được giữ riêng.':'Chờ danh sách tên BGK và dữ liệu trạng thái từ hệ thống editor.'}</p></details><div class="judge-council-owner"><span>${isEditorAdminPreview()?'Đang xem phiếu của':'Người chấm phiếu này'}</span><strong>${t(judges.find(j=>j.id===(editorRolePreview.viewedJudgeId||getEditorJudgeId()))?.name||'Chưa kết nối tài khoản BGK')}</strong>${isEditorAdminPreview()?`<label>Chuyển BGK <select id="editor-judge-preview" onchange="selectEditorPreviewJudge(this.value)">${judges.map(j=>`<option value="${t(j.id)}" ${j.id===(editorRolePreview.viewedJudgeId||getEditorJudgeId())?'selected':''}>${t(j.name)}</option>`).join('')}</select></label>`:''}${demo?`<label>Vai trò <select onchange="setEditorRolePreview(this.value)"><option value="bgk">BGK</option><option value="admin" ${isEditorAdminPreview()?'selected':''}>Admin Ban tổ chức</option></select></label>`:''}</div></section>`;
}

// Only completed local ballots or explicit API statuses belong in the profile list.
// Do not promote illustrative roster states to completed ballots here.
function getProfileSubmittedJudgeNames(profile,category){
 return JUDGE_PANEL_DATA.judges.filter(j=>{
  if(Array.isArray(JUDGE_PANEL_DATA.ballotsByProfile[profile.id]))return JUDGE_PANEL_DATA.ballotsByProfile[profile.id].some(b=>b.judgeId===j.id&&b.status==='submitted');
  try{
   const record=j.id===getEditorJudgeId()?appState.evaluations[profile.id]:JSON.parse(localStorage.getItem(getEditorJudgeStorageKey(j.id))||'null')?.evaluations?.[profile.id];
   return record&&(!record.judgeId||record.judgeId===j.id)&&record.status==='completed'&&validateScoringSubmission(category,record).isValid;
  }catch{return false;}
 }).map(j=>j.name);
}

function renderDemoHeaderAccount() {
  const judge=JUDGE_PANEL_DATA.judges.find(j=>j.id===getEditorJudgeId());
  const app=document.getElementById('appStepContainer');
  const progress=document.querySelector('section[aria-label="Tiến trình chấm điểm"]');
  if(!app||!progress)return;
  const showTool=visible=>{
    app.closest('main').hidden=!visible;
    progress.hidden=!visible;
  };
  if(sessionStorage.getItem('vta2026_demo_signed_out')==='1'){
    showTool(false);
    setTravelHeaderAccount('Đã đăng xuất khỏi bản demo','Vào lại bản demo',()=>{
      sessionStorage.removeItem('vta2026_demo_signed_out');
      renderDemoHeaderAccount();
    });
    return;
  }
  showTool(true);
  const admin=isEditorAdminPreview();
  setTravelHeaderAccount(admin?'Tài khoản BTC':judge?.name,'Đăng xuất',()=>{
    if(!saveState()){showToast('Chưa lưu được phiếu. Vui lòng thử lại.');return;}
    sessionStorage.setItem('vta2026_demo_signed_out','1');
    renderDemoHeaderAccount();
  },admin?'admin':'bgk');
}
if(typeof document.addEventListener==='function')document.addEventListener('DOMContentLoaded',renderDemoHeaderAccount);
