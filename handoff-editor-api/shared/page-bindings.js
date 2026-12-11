function renderStep1Categories() {
      const truCotCats = AWARD_CATEGORIES.filter(c => c.group === "tru-cot");
      const tienPhongCats = AWARD_CATEGORIES.filter(c => c.group === "tien-phong");
      const selectedCat = getCategoryById(appState.selectedCategoryId);
      const stats = getCompletionStats();

      function renderItem(cat) {
        const isSelected = cat.id === appState.selectedCategoryId;
        const profiles = PROFILES_BY_CATEGORY[cat.id] || [];
        const scoredCount = profiles.filter(p => {
          const ev = appState.evaluations[p.id];
          return ev && ev.status === "completed";
        }).length;

        return `
          <button
            type="button"
            onclick="selectCategory('${cat.id}')"
            class="w-full text-left px-4 py-3 rounded-xl border transition flex items-center justify-between gap-3 ${
              isSelected
                ? 'border-teal-600 bg-teal-50/70 ring-1 ring-teal-600'
                : 'border-slate-200 bg-white hover:border-teal-300 hover:bg-slate-50/60'
            }"
          >
            <div class="flex items-center gap-3 min-w-0">
              <span class="w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                isSelected ? 'border-teal-600 bg-teal-600 text-white' : 'border-slate-300 bg-white'
              }">
                ${isSelected ? '<span class="w-1.5 h-1.5 rounded-full bg-white"></span>' : ''}
              </span>
              <span class="text-sm font-semibold text-slate-800 truncate">${escapeHtml(cat.name)}</span>
            </div>
            <span class="shrink-0 text-[11px] font-medium px-2 py-0.5 rounded-full ${
              scoredCount > 0 ? 'bg-teal-100 text-teal-800' : 'bg-slate-100 text-slate-500'
            }">
              ${Object.hasOwn(PROFILES_BY_CATEGORY,cat.id)?`${scoredCount}/${profiles.length} hồ sơ`:'Mở để tải hồ sơ'}
            </span>
          </button>
        `;
      }

      return renderHandoffPage('chon-hang-muc', {
    coreDone: stats.truCotDone,
    coreTotal: truCotCats.length,
    coreItems: truCotCats.map(renderItem).join(""),
    pioneerDone: stats.tienPhongDone,
    pioneerTotal: tienPhongCats.length,
    pioneerItems: tienPhongCats.map(renderItem).join(""),
    selectedName: escapeHtml(selectedCat.name),
    criteriaCount: selectedCat.criteriaCount,
    councilWeight: Math.round(selectedCat.councilWeight * 100)
  });
    }

const editorExcelUrl=new URL('editor-excel.js',document.currentScript.src);
editorExcelUrl.search=new URL(document.currentScript.src).search;
const editorExportRequestGapMs=600;

function exportApiCategoryBallots(){
  if(!canSwitchApiJudge()||appState.currentStep!==2)return;
  const category=getCategoryById(appState.selectedCategoryId);
  const profiles=PROFILES_BY_CATEGORY[category.id]||[];
  if(!profiles.length)return;
  const criteria=category.criteria.map(criterion=>criterion.code);
  const names=new Map(editorApi.judges.map(judge=>[judge.id,judge.name]));
  const {judgeId:adminJudgeId,name:adminName}=editorApi.session;
  if(adminJudgeId&&!names.has(adminJudgeId))names.set(adminJudgeId,adminName);
  const summary=[['Mã hồ sơ','Tên hồ sơ','Mã BGK','Tên BGK','Trạng thái phiếu',...criteria,'Điểm cá nhân /100','Giải trình điểm 5']];
  const raw=[['Mã hồ sơ','Tên hồ sơ','Mã BGK','Tên BGK','Mã tiêu chí','Điểm','Giải trình','Trạng thái API','Cập nhật (Unix)']];
  let processed=0;
  return runEditorRequest(async()=>{
    const status=document.getElementById('editor-api-status');
    const {downloadEditorWorkbook}=await import(editorExcelUrl.href);
    for(const profile of profiles.slice(processed)){
      status.textContent=`Đang tải dữ liệu xuất Excel (${processed}/${profiles.length} hồ sơ)…`;
      const rows=await requestEditorApi('getMark',{hoso_id:profile.id},null,editorExportRequestGapMs);
      if(!Array.isArray(rows)||rows.some(row=>apiId(row?.product_id)!==profile.id||!apiId(row?.judge_account_id)))
        throw Error('API trả dữ liệu phiếu không hợp lệ. Vui lòng thử lại.');
      const byJudge=new Map();
      for(const row of rows){
        const judgeId=apiId(row.judge_account_id);
        if(!byJudge.has(judgeId))byJudge.set(judgeId,[]);
        byJudge.get(judgeId).push(row);
      }
      for(const [judgeId,marks] of byJudge){
        const identity=[profile.code,profile.title,judgeId,names.get(judgeId)||`BGK ${judgeId}`];
        const explanations=marks.filter(row=>Number(row.score)===5&&criteria.includes(row.type)&&apiText(row.explanation).trim())
          .map(row=>`${row.type} — ${row.explanation.trim()}`).join('\n');
        try{
          const ballot=readApiBallot(marks,category,profile.id,judgeId);
          const completed=ballot.status==='completed';
          const label=completed?'Đã chấm':ballot.status==='draft'?'Bản nháp':'Cần đối soát';
          const total=completed?computeJudgeScore(category,ballot).score100:null;
          summary.push([...identity,label,...criteria.map(code=>ballot.scores[code]),total,explanations||null]);
        }catch{
          summary.push([...identity,'Cần đối soát',...criteria.map(()=>null),null,explanations||null]);
        }
        for(const row of marks){
          const score=Number(row.score);
          raw.push([...identity,row.type,Number.isInteger(score)&&score>=1&&score<=5?score:row.score,
            row.explanation,row.status,row.utime]);
        }
      }
      processed++;
    }
    await downloadEditorWorkbook(`travel-awards-${category.id}.xlsx`,summary,raw);
  });
}

renderStep2Profiles=function(){
  const category=getCategoryById(appState.selectedCategoryId),profiles=PROFILES_BY_CATEGORY[category.id]||[],t=editorText;
  const completed=profiles.filter(p=>isEditorBallotCompleted(category,p.id)).length;
  return renderHandoffPage('danh-sach-ho-so', {
    groupName: t(category.groupLabel),
    categoryName: t(category.name),
    completed: completed,
    total: profiles.length,
    exportButton: canSwitchApiJudge()&&profiles.length?'<button type="button" class="editor-secondary" onclick="exportApiCategoryBallots()">Xuất Excel</button>':'',
    emptyState: profiles.length?"":'<p class="editor-help">Chưa có hồ sơ trong hạng mục.</p>',
    profileCards: profiles.map(p=>{
    const record=appState.evaluations[p.id],score=computeJudgeScore(category,record),done=isEditorBallotCompleted(category,p.id);
    const submittedNames=typeof getProfileSubmittedJudgeNames==='function'?getProfileSubmittedJudgeNames(p,category):[];
    return `<article><div><p class="judge-eyebrow editor-profile-judge">${t(p.code)}${done?` · Người chấm phiếu này: <strong>${t(record.judgeName||"Chưa ghi nhận tên BGK")}</strong>`:""}</p><h2>${t(p.title)}</h2><p>${t(p.organization)}</p>${submittedNames.length?`<p class="editor-submitted-judges">BGK đã hoàn tất: <strong>${submittedNames.map(t).join(', ')}</strong></p>`:''}</div><div><span class="editor-profile-state">${done?`${score.score100.toFixed(1)}/100 · Đã hoàn tất`:score?'Đang chấm · Bản nháp':'Chưa chấm'}</span><button type="button" class="${done?'editor-secondary':'editor-primary'}" onclick="openProfileForScoring('${p.id}')">${done?'Xem lại phiếu':score?'Tiếp tục chấm':'Mở phiếu chấm'} →</button></div></article>`;
  }).join('')
  });
};

renderStep3Workspace=function(){
  const {category,profile,record,criterion,index}=editorCurrent(),t=editorText,profiles=PROFILES_BY_CATEGORY[category.id]||[],score=computeJudgeScore(category,record),validation=validateScoringSubmission(category,record),ready=category.criteria.length-validation.issues.length;
  const adminPreview=isEditorAdminPreview();
  return renderHandoffPage('cham-diem', {
    view: adminPreview?'admin':'bgk',
    profileId: t(profile.id),
    criterionCode: criterion.code,
    profileOptions: profiles.map(p=>`<option value="${t(p.id)}" ${p.id===profile.id?'selected':''}>${t(p.code)} · ${t(p.title)}${appState.evaluations[p.id]?.status==='completed'?' · Đã chấm':''}</option>`).join(''),
    profileCode: t(profile.code),
    categoryName: t(category.name),
    profileTitle: t(profile.title),
    organization: t(profile.organization),
    ballotStatus: adminPreview?'Xem phiếu · Admin BTC':record.status==='completed'?'Đã hoàn tất phiếu':'Đang chấm độc lập',
    registrationStatus: profile.dataSource?` · ${t(profile.registrationStatus)}`:" · Vòng chung khảo",
    councilWeight: Math.round(category.councilWeight*100),
    readerWeight: Math.round(category.readerWeight*100),
    legacyNotice: record.importedLegacy?'<p class="editor-import-note">Đã giữ lại điểm nhập tay từ bản cũ. Vui lòng kiểm tra lại trước khi hoàn tất; bản lưu cũ vẫn được giữ nguyên.</p>':'',
    judgePanel: renderJudgePanel(profile),
    rules: adminPreview?'':renderEditorRules(),
    scoringTabActive: editorUI.mobilePanel==='scoring',
    scoringTabTitle: adminPreview?'Xem phiếu':'Phiếu chấm',
    dossierTabActive: editorUI.mobilePanel==='dossier',
    mobilePanel: editorUI.mobilePanel,
    dossier: renderEditorDossier(profile),
    scoringPanel: adminPreview?`<section class="judge-scoring judge-panel" aria-labelledby="judge-scoring-title"><div class="judge-panel-title"><h2 id="judge-scoring-title">Điểm và nhận xét đã lưu</h2></div><div class="judge-scroll" data-workspace-scroll="scoring">${renderEditorAdminBallot(category,profile)}</div></section>`:`<section class="judge-scoring judge-panel" aria-labelledby="judge-scoring-title"><div class="judge-panel-title"><div><h2 id="judge-scoring-title">Chấm điểm theo tiêu chí</h2></div><div class="judge-total"><span id="editor-total-label">${score?.complete&&!validation.isValid?"Điểm tạm tính":"Điểm giám khảo"}</span><strong>${score?.complete?score.score100.toFixed(1):'—'}<small>/100</small></strong>${score?.complete?`<span>TB ${score.average.toFixed(2)}/5</span>`:""}</div></div><nav class="editor-criterion-nav" aria-label="Các tiêu chí đánh giá">${category.criteria.map((c,i)=>`<button type="button" data-editor-criterion="${c.code}" class="${c.code===criterion.code?'is-active ':''}${!getEditorCriterionIssues(c,record).length?'is-ready':''}" ${c.code===criterion.code?'aria-current="step"':''} aria-label="${c.code} · ${t(c.name)} · ${!getEditorCriterionIssues(c,record).length?'Đủ thông tin':'Cần hoàn thiện'}" onclick="editorChooseCriterion('${c.code}')">${c.code}<i aria-hidden="true"></i></button>`).join('')}</nav><div class="judge-scroll" data-workspace-scroll="scoring">${renderEditorBallot(category,criterion,record,index)}</div><div class="editor-criterion-controls"><button type="button" onclick="editorMoveCriterion(-1)" ${index===0?'disabled':''}>← Trước</button><button type="button" onclick="editorNextCriterion()" ${index===category.criteria.length-1&&validation.isValid?'disabled':''}>${index===category.criteria.length-1&&!validation.isValid?'Kiểm tra tiêu chí còn thiếu':'Tiếp theo'} →</button></div></section>`,
    actionBar: adminPreview||record.status==='completed'?'':`<div class="editor-action-bar"><div class="editor-action-progress"><label id="editor-ready-count" for="editor-progress">${ready}/${category.criteria.length} tiêu chí hợp lệ</label><progress id="editor-progress" value="${ready}" max="${category.criteria.length}"></progress><span id="editor-storage-status" role="status">${getApiStorageStatus(profile.id,record)}</span></div><div class="editor-actions"><button type="button" class="editor-secondary" onclick="saveEditorDraft()">Lưu nháp</button><button type="button" id="editor-complete" class="editor-primary" onclick="submitProfileEvaluation()" ${validation.isValid?'':'disabled'}>Hoàn tất phiếu chấm</button></div></div>`
  });
};

renderStep4Completed=function(){
  const {category,profile,record}=editorCurrent(),score=computeJudgeScore(category,record),t=editorText;
  if(!score?.complete||!validateScoringSubmission(category,record).isValid||record.status!=='completed')return `<section class="editor-result"><h1>Phiếu chưa hoàn tất</h1><p>Cần chấm đủ điểm các tiêu chí trước khi hoàn tất.</p><button class="editor-primary" onclick="goToStep(3)">Trở lại phiếu chấm</button></section>`;
  return renderHandoffPage('hoan-tat', {
    categoryName: t(category.name),
    profileTitle: t(profile.title),
    score: score.score100.toFixed(1),
    sum: score.sum,
    maximum: score.maxScore,
    criteriaCount: category.criteria.length,
    criterionResults: category.criteria.map(c=>`<article><div><strong>${t(c.code)} · ${t(c.name)}</strong><span>${record.scores[c.code]}/5</span></div>${record.notes[c.code]?.trim()?`<p><strong>${record.scores[c.code]===5?"Giải trình Xuất sắc":"Nội dung đánh giá"}:</strong> ${t(record.notes[c.code])}</p>`:""}</article>`).join('')
  });
};
