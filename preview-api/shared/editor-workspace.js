// Independent local ballot: select scores only, as requested on 13.11.2026.
const editorUI={profile:null,criterion:null,mobilePanel:'scoring',showIssues:false};
const editorText=v=>escapeHtml(v??'');
function editorCurrent(){
  const category=getCategoryById(appState.selectedCategoryId),profile=getProfileById(category.id,appState.selectedProfileId),record=isEditorAdminPreview()?createEditorEvaluation():getOrCreateEvaluation(profile.id,category);
  if(editorUI.profile!==profile.id){editorUI.profile=profile.id;editorUI.criterion=category.criteria.find(c=>getEditorCriterionIssues(c,record).length)?.code||category.criteria[0].code;editorUI.showIssues=false;}
  const criterion=category.criteria.find(c=>c.code===editorUI.criterion)||category.criteria[0];
  return {category,profile,record,criterion,index:category.criteria.indexOf(criterion)};
}
function editorChooseCriterion(code){editorUI.criterion=code;editorUI.showIssues=false;renderAll();}
function editorMoveCriterion(offset){const {category,index}=editorCurrent();if(category.criteria[index+offset])editorChooseCriterion(category.criteria[index+offset].code);}
function editorNextCriterion(){
  const {category,record,index}=editorCurrent();
  if(index<category.criteria.length-1){editorMoveCriterion(1);return;}
  const missing=validateScoringSubmission(category,record).issues[0];
  if(missing){editorUI.criterion=missing.code;editorUI.showIssues=true;renderAll();document.getElementById('editor-reason-input')?.focus();}
}
function editorSwitchPanel(panel){editorUI.mobilePanel=panel;renderAll();}
function editorStoreChange(){editorCurrent().record.status='draft';saveState();}
handleCriterionNoteInput=function(code,value){
  if(isEditorAdminPreview())return;
  const {category,record}=editorCurrent();
  if(!category.criteria.some(c=>c.code===code)||record.notes[code]===value)return;
  record.notes[code]=value;editorStoreChange();updateEditorSummary();
};
selectCriterionScore=function(code,value){
  if(isEditorAdminPreview())return;
  const {category,record}=editorCurrent();
  if(!category.criteria.some(c=>c.code===code)||!Number.isInteger(value)||value<1||value>5||record.scores[code]===value)return;
  record.scores[code]=value;editorStoreChange();renderAll();
  if(value===5)document.getElementById('editor-reason-input')?.focus();
};
function editorCriterionFeedback(criterion,record){
  return getEditorCriterionIssues(criterion,record).filter(message=>
    !message.startsWith('Vượt trần') && (editorUI.showIssues || !message.startsWith('Chưa'))
  ).join(' · ');
}
function updateEditorSummary(){
  if(appState.currentStep!==3)return;
  const {category,record,criterion}=editorCurrent(),validation=validateScoringSubmission(category,record),ready=category.criteria.length-validation.issues.length;
  const update=(id,v)=>{const e=document.getElementById(id);if(e)e.textContent=v;};
  update('editor-ready-count',`${ready}/${category.criteria.length} tiêu chí hợp lệ`);
  update('editor-ballot-status',record.status==='completed'?'Đã hoàn tất phiếu':'Đang chấm độc lập');
  update('editor-storage-status',getApiStorageStatus(appState.selectedProfileId,record));
  const button=document.getElementById('editor-complete');if(button)button.disabled=!validation.isValid;
  const totalLabel=document.getElementById('editor-total-label');if(totalLabel)totalLabel.textContent=computeJudgeScore(category,record)?.complete&&!validation.isValid?'Điểm tạm tính':'Điểm giám khảo';
  const progress=document.getElementById('editor-progress');if(progress)progress.value=ready;
  for(const c of category.criteria){const chip=document.querySelector(`[data-editor-criterion="${c.code}"]`);if(chip){const valid=!getEditorCriterionIssues(c,record).length;chip.classList.toggle('is-ready',valid);chip.setAttribute('aria-label',`${c.code} · ${c.name} · ${valid?'Đủ thông tin':'Cần hoàn thiện'}`);}}
  const feedback=editorCriterionFeedback(criterion,record);
  update('editor-criterion-status',feedback);
  const status=document.getElementById('editor-criterion-status');if(status)status.hidden=!feedback;
}
function renderEditorRules(){return `<details class="editor-rules"><summary>Hướng dẫn chấm & công thức</summary><div class="editor-rules-content">
  <p><strong>Mức Xuất sắc:</strong> điểm 5 cần giải trình lý do trước khi hoàn tất phiếu.</p>
  <p><strong>Chấm độc lập:</strong> không hiển thị điểm giám khảo khác trong phiếu này.</p>
  <p><strong>Điểm cá nhân:</strong> trung bình cộng các tiêu chí ÷ 5 × 100. Chỉ hiện kết quả khi chấm đủ; các tiêu chí có vai trò ngang nhau.</p>
  <p><strong>Điểm cuối:</strong> điểm Hội đồng × %HĐ + điểm Độc giả × %ĐG. Phiếu cá nhân chưa có dữ liệu để tính điểm cuối.</p>
  <p><strong>Hiệu chỉnh:</strong> SD ≥ 1,0 là dấu hiệu cần rà soát sau khi đủ phiếu; không tự loại điểm trong công cụ này.</p></div></details>`;}
function renderEditorDossier(profile){
  if(profile.dataSource)return renderRegisteredDossier(profile);
  const t=editorText;
  const folder=/^https:\/\/(?:drive|docs)\.google\.com\//i.test(profile.evidenceFolderUrl||'')?profile.evidenceFolderUrl:'';
  return `
    <section class="judge-section"><h3>Tóm tắt hồ sơ</h3><p>${t(profile.summary)}</p><dl class="judge-metrics">${profile.keyMetrics.map(m=>`<div><dt>${t(m.label)}</dt><dd>${t(m.value)}</dd></div>`).join('')}</dl></section>
    <section class="judge-section"><h3>Thành tích trong năm</h3><p>${t(profile.achievements)}</p><h3>Điểm khác biệt</h3><p>${t(profile.differentiation)}</p></section>
    <section class="judge-section"><h3>Số liệu hoạt động</h3><dl class="judge-data">${profile.operationalData.map(d=>`<div><dt>${t(d.title)}</dt><dd>${t(d.content)}</dd></div>`).join('')}</dl></section>
    <section class="judge-section"><h3>Dấu ấn nổi bật</h3><ul class="judge-highlights">${profile.highlights.map(h=>`<li>${t(h)}</li>`).join('')}</ul></section>
    <details class="judge-section" data-workspace-detail="organization"><summary>Thông tin đơn vị / cá nhân</summary><dl class="judge-data">${[['Đứng tên hồ sơ',profile.organization],['Tư cách đăng ký',profile.registerRole],['Địa điểm',profile.location],['Website',profile.website],['Fanpage',profile.fanpage],['Đơn vị đại diện',profile.representative]].map(([k,v])=>`<div><dt>${k}</dt><dd>${t(v)}</dd></div>`).join('')}</dl></details>
    <section class="judge-section editor-photo-section"><h3>Hình ảnh hồ sơ <span>(${profile.gallery.length})</span></h3><div class="editor-photo-grid">${profile.gallery.map(g=>`<figure><a class="editor-photo-link" href="${t(g.src)}" target="_blank" rel="noopener noreferrer" aria-label="Xem ảnh ${t(g.title)}"><img src="${t(g.src)}" alt="${t(g.alt||g.title)}" width="640" height="420" loading="lazy" decoding="async"></a><figcaption>${t(g.title)}</figcaption></figure>`).join('')}</div></section>
    <section class="judge-section editor-evidence-folder"><div><h3>Tệp minh chứng</h3><p>Thư mục Google Drive chứa giấy tờ và tài liệu của hồ sơ.</p></div>${folder?`<a class="editor-folder-link" href="${t(folder)}" target="_blank" rel="noopener noreferrer">Mở thư mục minh chứng <span aria-hidden="true">↗</span></a>`:'<span class="editor-help">Chưa có liên kết thư mục</span>'}</section>`;

}
function renderRegisteredDossier(profile){
  const t=editorText;
  const safeLink=value=>/^https?:\/\/[^\s<>"\x00-\x1f]+$/i.test(value||'')?value:'';
  const folder=safeLink(profile.evidenceFolderUrl);
  const paragraphs=(heading,text)=>text?`<section class="judge-section editor-source-text"><h3>${heading}</h3><p>${t(text)}</p></section>`:'';
  const sections=(heading,items)=>(items||[]).length?`<section class="judge-section editor-source-text"><h3>${heading}</h3>${items.map(item=>`<article class="editor-source-section"><h4>${t(item.title)}</h4><p>${t(item.content)}</p></article>`).join('')}</section>`:'';
  const info=[['Mã hồ sơ',profile.sourceId],['Đứng tên hồ sơ',profile.organization],['Tư cách đăng ký',profile.registerRole],['Địa chỉ',profile.location],['Quốc gia',profile.country],['Website',profile.website],['Fanpage',profile.fanpage],['Đơn vị đại diện đề cử',profile.representative],['Trạng thái đăng ký',profile.registrationStatus],['Ngày đăng ký',profile.registeredAt]];
  return paragraphs('Giới thiệu tổng quan',profile.summary)+paragraphs('Thành tích nổi bật trong năm xét giải',profile.achievements)+paragraphs('Điểm khác biệt của đề cử',profile.differentiation)+
    sections('Số liệu hoạt động',profile.operationalData)+sections('Nội dung theo tiêu chí',profile.criterionNarratives)+
    `<details class="judge-section" data-workspace-detail="organization"><summary>Thông tin đơn vị</summary><dl class="judge-data">${info.map(([label,value])=>`<div><dt>${label}</dt><dd>${safeLink(value)?`<a href="${t(value)}" target="_blank" rel="noopener noreferrer">${t(value)}</a>`:t(value)||'Chưa cung cấp'}</dd></div>`).join('')}</dl></details>`+
    (profile.gallery.length?`<section class="judge-section editor-photo-section"><h3>Hình ảnh hồ sơ (${profile.gallery.length})</h3><div class="editor-photo-grid">${profile.gallery.map(g=>`<figure><a class="editor-photo-link" href="${t(g.src)}" target="_blank" rel="noopener noreferrer" aria-label="Xem ${t(g.alt)}"><img src="${t(g.src)}" alt="${t(g.alt)}" width="640" height="420" loading="lazy" decoding="async"></a><figcaption>${t(g.title)}</figcaption></figure>`).join('')}</div></section>`:'')+
    `<section class="judge-section editor-evidence-folder"><div><h3>Tệp minh chứng</h3><p>Giấy tờ và tài liệu do hồ sơ cung cấp.</p></div>${folder?`<a class="editor-folder-link" href="${t(folder)}" target="_blank" rel="noopener noreferrer">Mở thư mục minh chứng <span aria-hidden="true">↗</span></a><span class="editor-help">${t(folder.match(/^https?:\/\/([^/?#]+)/i)?.[1])}</span>`:'<span class="editor-help">Chưa có liên kết thư mục trong dữ liệu hồ sơ.</span>'}${profile.attachments.length?`<ul class="editor-attachment-list">${profile.attachments.filter(a=>safeLink(a.url)).map(a=>`<li><a href="${t(a.url)}" target="_blank" rel="noopener noreferrer">${t(a.title)} ↗</a></li>`).join('')}</ul>`:''}</section>`;
}
function renderEditorBallot(category,criterion,record,index){
  const t=editorText,code=criterion.code,selected=record.scores[code];
  const anchor=JUDGE_MODEL.anchors.find(a=>a.score===selected);
  const feedback=editorCriterionFeedback(criterion,record);
  return `<div class="editor-ballot-criterion"><h3>${t(criterion.name)}</h3>
    <p class="editor-criterion-description">${t(criterion.question)}</p></div>
    <fieldset class="editor-score-field" ${record.status==="completed"?"disabled":""}><legend>Điểm đánh giá <span aria-hidden="true">*</span></legend>
      <div class="editor-score-options editor-rubric-options">${JUDGE_MODEL.anchors.map(a=>`<button type="button" data-score="${a.score}" aria-label="${a.score} điểm · ${a.label}" aria-describedby="editor-level-${code}-${a.score}" aria-pressed="${selected===a.score}" onclick="selectCriterionScore('${code}',${a.score})"><strong>${a.score}</strong><span class="editor-level-body"><b>${a.label}</b><span id="editor-level-${code}-${a.score}" class="editor-level-description">${t(criterion.levels?.[a.score] || a.description)}</span></span><span class="editor-level-check" aria-hidden="true">${selected===a.score?'✓':''}</span></button>`).join('')}</div></fieldset>
    ${anchor?`<div class="editor-field"><label for="editor-reason-input">${selected===5?'Giải trình vì sao đánh giá Xuất sắc <span aria-hidden="true">*</span>':'Nội dung đánh giá <small>(khuyến khích)</small>'}</label><textarea id="editor-reason-input" data-editor-field="reason" rows="3" ${record.status==="completed"?"readonly":""} oninput="handleCriterionNoteInput('${code}',this.value)" placeholder="${selected===5?'Nêu kết quả nổi bật và căn cứ để đánh giá 5 điểm':'Nhập nhận xét, điểm mạnh hoặc nội dung cần cải thiện'}" ${selected===5?'required':''}>${t(record.notes[code])}</textarea></div>`:''}
    <p id="editor-criterion-status" class="editor-error" aria-live="polite" ${feedback?'':'hidden'}>${t(feedback)}</p>`;
}

function saveEditorDraft(){
  if(isEditorAdminPreview())return;showToast(saveState()?'Đã lưu phiếu trên trình duyệt này; chưa gửi lên hệ thống.':'Không thể lưu nháp. Vui lòng kiểm tra quyền lưu trữ trình duyệt.');updateEditorSummary();}
const renderEditorBase=renderAll;
renderAll=function(){
  if(appState.currentStep>=3&&!(PROFILES_BY_CATEGORY[appState.selectedCategoryId]||[]).length)appState.currentStep=2;
  const current=document.querySelector('.judge-workspace'),sameProfile=appState.currentStep===3&&current?.dataset.profile===appState.selectedProfileId,sameCriterion=sameProfile&&current?.dataset.criterion===editorUI.criterion;
  const scrolls=sameProfile?[...document.querySelectorAll('[data-workspace-scroll]')].filter(e=>sameCriterion||e.dataset.workspaceScroll==='dossier').map(e=>[e.dataset.workspaceScroll,e.scrollTop]):[],details=sameProfile?[...document.querySelectorAll('[data-workspace-detail]')].filter(e=>sameCriterion||e.closest('.judge-dossier')||e.dataset.workspaceDetail==='council').map(e=>[e.dataset.workspaceDetail,e.open]):[];
  const active=sameCriterion?document.activeElement:null,field=active?.dataset?.editorField,action=active?.getAttribute('onclick');
  renderEditorBase();document.body.classList.toggle('editor-evaluation',appState.currentStep===3);
  for(const [key,open]of details){const e=document.querySelector(`[data-workspace-detail="${key}"]`);if(e)e.open=open;}
  for(const [key,top]of scrolls){const e=document.querySelector(`[data-workspace-scroll="${key}"]`);if(e)e.scrollTop=top;}
  const target=field?document.querySelector(`[data-editor-field="${field}"]`):action?[...document.querySelectorAll('button[onclick]')].find(e=>e.getAttribute('onclick')===action):null;target?.focus({preventScroll:true});
};

// Persist navigation without resetting the ballot. Reopening resumes the first unfinished criterion.
const editorGoToStepBase=goToStep;
goToStep=function(step){editorGoToStepBase(step);saveState();window.scrollTo({top:0,behavior:'instant'});};
const editorSelectCategoryBase=selectCategory;
selectCategory=function(id){editorSelectCategoryBase(id);saveState();};
const editorProceedStep1Base=proceedFromStep1;
proceedFromStep1=function(){editorProceedStep1Base();saveState();};
const editorProceedStep2Base=proceedFromStep2;
proceedFromStep2=function(){editorProceedStep2Base();saveState();};
const editorOpenProfileBase=openProfileForScoring;
openProfileForScoring=function(id,event){editorOpenProfileBase(id,event);saveState();};
const editorSwitchProfileBase=switchProfileInStep3;
switchProfileInStep3=function(id){editorSwitchProfileBase(id);saveState();};
