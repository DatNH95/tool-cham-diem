const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const handoff=process.argv.includes('--handoff');
const out=path.resolve(handoff?'handoff-editor-api':'tmp/editor-integration');
fs.mkdirSync(path.join(out,'shared'),{recursive:true});
let html=fs.readFileSync('index.html','utf8')
  .replace(/const BASE_PROFILES = [\s\S]*?const PROFILES_BY_CATEGORY = buildFullProfilesByCategory\(\);/,'const PROFILES_BY_CATEGORY = {};')
  .replace(/window.addEventListener\("DOMContentLoaded", \(\) => \{[\s\S]*?\n    \}\);/,'')
  .replace(/  <script src="shared\/(?:profile-media|registration-data|judge-panel)\.js"><\/script>\r?\n/g,'')
  .replace(/  <script src="shared\/header-account\.js"><\/script>\r?\n/g,'')
  .replace('</body>','  <script src="shared/editor-api.js"></script>\n</body>')
  .replace(/\$\{(cat|selectedCat|category)\.name\}/g, (_, variable) => '${escapeHtml(' + variable + '.name)}')
  .replace(/[ \t]+(?=\r?$)/gm,'');
if(handoff){
  html=html.replace('<head>','<head>\n  <meta name="travel-awards-editor-session-endpoint" content="/api/travel_award.php?module=me">')
    .replace(/    \/\/ 5\. BƯỚC 01:[\s\S]*?(?=    \/\/ 9\. CÁC HÀM XỬ LÝ)/,'')
    .replace('  <script src="shared/editor-api.js"></script>',
      '  <script src="shared/page-templates.js"></script>\n  <script src="shared/page-bindings.js"></script>\n  <script src="shared/editor-api.js"></script>');
}
if(handoff){
  html=html.replace(/<script>([\s\S]*?)<\/script>/,(_,runtime)=>{
    fs.writeFileSync(path.join(out,'shared','editor-shell.js'),runtime.trim()+'\n');
    return '<script src="shared/editor-shell.js"></script>';
  });
  const pages=path.join(out,'pages');
  fs.mkdirSync(pages,{recursive:true});
  const names=['chon-hang-muc','danh-sach-ho-so','cham-diem','hoan-tat'];
  for(const [index,name] of names.entries()){
    const markup=fs.readFileSync(path.join(__dirname,'editor-page-templates',name+'.html'),'utf8').trim();
    const page=html
      .replace('<body ','<body data-editor-step="'+(index+1)+'" ')
      .replace(/(href|src)="((?:shared|assets)\/[^"]+)"/g,'$1="../$2"')
      .replace('</body>','<template id="editor-page-template">\n'+markup+'\n</template>\n</body>');
    fs.writeFileSync(path.join(pages,name+'.html'),page);
  }
}
fs.writeFileSync(path.join(out,'index.html'),html);
for(const file of ['utilities.css','travel-awards.css','editor-workspace.css','scoring-model.js']){
  fs.copyFileSync(path.join('shared',file),path.join(out,'shared',file));
}
let adapter=fs.readFileSync('shared/editor-api.js','utf8').replace('__REGISTRATION_LABELS__',fs.readFileSync('data/registration-field-labels.json','utf8').trim());
const headerAccount=fs.readFileSync('shared/header-account.js','utf8');
adapter=headerAccount.trimEnd()+'\n\n'+adapter;
if(handoff)adapter=adapter.replace("    const categories=await requestEditorApi('getListHangMuc');",
  "    await loadHandoffPages();\n    const categories=await requestEditorApi('getListHangMuc');");
fs.writeFileSync(path.join(out,'shared/editor-api.js'),adapter);
let workspace=fs.readFileSync('shared/editor-workspace.js','utf8')
 .replace(/update\('editor-storage-status',.*\);/, "update('editor-storage-status',getApiStorageStatus(appState.selectedProfileId,record));")
 .replace(/(<span id="editor-storage-status" role="status">)\$\{[^}]+\}/, '$1${getApiStorageStatus(profile.id,record)}')
 .replace('Đã lưu trên trình duyệt này. Chưa gửi lên hệ thống VnExpress.','Đã lưu phiếu vào hệ thống.')
 .replace('<span>Phiếu lưu trên trình duyệt này</span>','')
 .replace('<fieldset class="editor-score-field">','<fieldset class="editor-score-field" ${record.status==="completed"?"disabled":""}>')
 .replace('rows="3" oninput=','rows="3" ${record.status==="completed"?"readonly":""} oninput=')
 .replace("adminPreview?'':`<div class=\"editor-action-bar\">","adminPreview||record.status==='completed'?'':`<div class=\"editor-action-bar\">")
 .replace('Chưa có hồ sơ trong file dữ liệu.','Chưa có hồ sơ trong hạng mục.');
if(handoff){
  workspace=workspace.replace(/renderStep3Workspace=function\(\)\{[\s\S]*?(?=function saveEditorDraft)/,'')
    .replace(/renderStep4Completed=function\(\)\{[\s\S]*?(?=const renderEditorBase)/,'');
}
fs.writeFileSync(path.join(out,'shared/editor-workspace.js'),workspace);
const assets=path.join(out,'assets','key-visual');
fs.mkdirSync(assets,{recursive:true});
fs.copyFileSync('assets/key-visual/logo.svg',path.join(assets,'logo.svg'));
const css=fs.readFileSync('shared/travel-awards.css','utf8');
for(const match of css.matchAll(/url\(['"]?(\.\.\/assets\/[^)'"]+)/g)){
  const source=path.resolve('shared',match[1]),dest=path.resolve(out,'shared',match[1]);
  if(fs.existsSync(source)){fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(source,dest);}
}

if(handoff){
  const pageFiles=['index.html',...['chon-hang-muc','danh-sach-ho-so','cham-diem','hoan-tat'].map(name=>'pages/'+name+'.html')];
  const sharedFiles=fs.readdirSync(path.join(out,'shared'))
    .filter(name=>/\.(js|css)$/.test(name)).sort().map(name=>'shared/'+name);
  const digest=crypto.createHash('sha256');
  for(const file of [...pageFiles,...sharedFiles])
    digest.update(file+'\0').update(fs.readFileSync(path.join(out,file))).update('\0');
  const version=digest.digest('hex').slice(0,16);
  for(const file of pageFiles){
    const target=path.join(out,file);
    const html=fs.readFileSync(target,'utf8')
      .replace('<head>','<head>\n  <meta name="travel-awards-handoff-version" content="'+version+'">')
      .replace(/((?:href|src)="(?:\.\.\/)?shared\/[^"?]+\.(?:js|css))"/g,'$1?v='+version+'"');
    fs.writeFileSync(target,html);
  }
}
console.log(out);
