const fs=require('node:fs');
const path=require('node:path');
const out=path.resolve(process.argv.includes('--handoff')?'handoff-editor-api':'tmp/editor-integration');
fs.mkdirSync(path.join(out,'shared'),{recursive:true});
const html=fs.readFileSync('index.html','utf8')
  .replace(/const BASE_PROFILES = [\s\S]*?const PROFILES_BY_CATEGORY = buildFullProfilesByCategory\(\);/,'const PROFILES_BY_CATEGORY = {};')
  .replace(/window.addEventListener\("DOMContentLoaded", \(\) => \{[\s\S]*?\n    \}\);/,'')
  .replace(/  <script src="shared\/(?:profile-media|registration-data|judge-panel)\.js"><\/script>\r?\n/g,'')
  .replace('</body>','  <script src="shared/editor-api.js"></script>\n</body>')
  .replace(/[ \t]+(?=\r?$)/gm,'');
fs.writeFileSync(path.join(out,'index.html'),html);
for(const file of ['utilities.css','travel-awards.css','editor-workspace.css','scoring-model.js']){
  fs.copyFileSync(path.join('shared',file),path.join(out,'shared',file));
}
const adapter=fs.readFileSync('shared/editor-api.js','utf8').replace('__REGISTRATION_LABELS__',fs.readFileSync('data/registration-field-labels.json','utf8').trim());
fs.writeFileSync(path.join(out,'shared/editor-api.js'),adapter);
const workspace=fs.readFileSync('shared/editor-workspace.js','utf8')
 .replace(/update\('editor-storage-status',.*\);/, "update('editor-storage-status',getApiStorageStatus(appState.selectedProfileId,record));")
 .replace(/(<span id="editor-storage-status" role="status">)\$\{[^}]+\}/, '$1${getApiStorageStatus(profile.id,record)}')
 .replace('Đã lưu trên trình duyệt này. Chưa gửi lên hệ thống VnExpress.','Đã lưu phiếu vào hệ thống.')
 .replace('<span>Phiếu lưu trên trình duyệt này</span>','')
 .replace('<fieldset class="editor-score-field">','<fieldset class="editor-score-field" ${record.status==="completed"?"disabled":""}>')
 .replace('rows="3" oninput=','rows="3" ${record.status==="completed"?"readonly":""} oninput=')
 .replace("adminPreview?'':`<div class=\"editor-action-bar\">","adminPreview||record.status==='completed'?'':`<div class=\"editor-action-bar\">")
 .replace('Chưa có hồ sơ trong file dữ liệu.','Chưa có hồ sơ trong hạng mục.');
fs.writeFileSync(path.join(out,'shared/editor-workspace.js'),workspace);
const assets=path.join(out,'assets','key-visual');
fs.mkdirSync(assets,{recursive:true});
fs.copyFileSync('assets/key-visual/logo.svg',path.join(assets,'logo.svg'));
const css=fs.readFileSync('shared/travel-awards.css','utf8');
for(const match of css.matchAll(/url\(['"]?(\.\.\/assets\/[^)'"]+)/g)){
  const source=path.resolve('shared',match[1]),dest=path.resolve(out,'shared',match[1]);
  if(fs.existsSync(source)){fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(source,dest);}
}
console.log(out);
