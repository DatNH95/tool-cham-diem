const fs=require('node:fs');
const path=require('node:path');
const input='handoff-editor-api';
const output='preview-api';
fs.mkdirSync(path.join(output,'shared'),{recursive:true});
fs.mkdirSync(path.join(output,'pages'),{recursive:true});
for(const file of fs.readdirSync(path.join(__dirname,'editor-page-templates'))){
  const markup=fs.readFileSync(path.join(__dirname,'editor-page-templates',file),'utf8')
    .replace('Đã lưu phiếu vào hệ thống.','Đã lưu phiếu mẫu trong tab này.');
  fs.writeFileSync(path.join(output,'pages',file),markup);
}
for(const file of ['page-templates.js','page-bindings.js','editor-shell.js']){
  fs.copyFileSync(path.join(input,'shared',file),path.join(output,'shared',file));
}
const html=fs.readFileSync(path.join(input,'index.html'),'utf8')
 .replace(/  <meta name="travel-awards-handoff-version" content="[^"]+">\r?\n/,'')
 .replace(/\?v=[a-f0-9]{16}(?=")/g,'')
 .replace('  <meta name="travel-awards-editor-session-endpoint" content="/api/travel_award.php?module=me">\n','')
 .replace('<head>','<head>\n  <base href="/preview-api/">\n  <meta name="robots" content="noindex,nofollow">\n  <meta name="travel-awards-editor-session-endpoint" content="/preview-api/session">')
 .replace(/(href|src)="(shared\/(?:[^"]+\.css|scoring-model\.js|header-account\.js)|assets\/[^"]+)"/g,'$1="/$2"')
 .replace('<div id="appStepContainer">','<nav aria-label="Vai trò preview" style="padding:10px 14px;background:#fff6db;margin-bottom:14px;border-radius:8px">API mô phỏng · Vai trò: <a href="?role=bgk">BGK</a> · <a href="?role=admin">Admin Ban tổ chức</a></nav><div id="appStepContainer">');
fs.writeFileSync(path.join(output,'index.html'),html.replace(/^[ \t]+(?=\r?$)/gm,''));
const mock=fs.readFileSync('scripts/preview-api-mock.js','utf8');
const adapter=fs.readFileSync(path.join(input,'shared','editor-api.js'),'utf8').replace(/\bawait fetch\(/g,'await previewFetch(')
  .replace('Đã lưu nháp vào hệ thống.','Đã lưu nháp mẫu trong tab này.')
 .replace("  runEditorRequest(async()=>{\n    const session = await loadEditorSession();", "  if(previewSignedOut){\n    setTravelHeaderAccount('Đã đăng xuất khỏi bản preview');\n    document.getElementById('editor-api-status').textContent='Chọn vai trò ở trên để vào lại.';\n    return;\n  }\n  runEditorRequest(async()=>{\n    const session = await loadEditorSession();");
fs.writeFileSync(path.join(output,'shared','editor-api.js'),mock+'\n'+adapter);
const workspace=fs.readFileSync(path.join(input,'shared','editor-workspace.js'),'utf8')
 .replace('Đã lưu phiếu vào hệ thống.','Đã lưu phiếu mẫu trong tab này.');
fs.writeFileSync(path.join(output,'shared','editor-workspace.js'),workspace);
