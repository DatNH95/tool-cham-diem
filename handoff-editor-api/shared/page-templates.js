const handoffPages = new Map();
const handoffPagesUrl = new URL('../pages/', document.currentScript.src);
const handoffVersion = document.querySelector('meta[name="travel-awards-handoff-version"]')?.content;
const handoffPageNames = ['chon-hang-muc', 'danh-sach-ho-so', 'cham-diem', 'hoan-tat'];

async function loadHandoffPages() {
  const pages = await Promise.all(handoffPageNames.map(async name => {
    const url = new URL(name + '.html', handoffPagesUrl);
    if(handoffVersion)url.searchParams.set('v',handoffVersion);
    const response = await fetch(url, {
      credentials: 'same-origin',
      signal: AbortSignal.timeout(15000)
    });
    if (!response.ok) throw new Error('Không tải được giao diện: ' + name);
    const html = await response.text();
    const documentPage = new DOMParser().parseFromString(html,'text/html');
    const pageVersion = documentPage.querySelector('meta[name="travel-awards-handoff-version"]')?.content;
    if(handoffVersion && pageVersion!==handoffVersion)
      throw new Error('Trang '+name+' không cùng phiên bản với gói bàn giao. Hãy đồng bộ pages và shared, rồi tải lại.');
    const markup = documentPage.getElementById('editor-page-template')?.innerHTML ?? html;
    if (!markup.includes('{{')) throw new Error('Template giao diện không hợp lệ: ' + name);
    return [name, markup];
  }));
  for (const [name, markup] of pages) handoffPages.set(name, markup);
}

function renderHandoffPage(name, values) {
  const markup = handoffPages.get(name);
  if (!markup) throw new Error('Thiếu template giao diện: ' + name);
  return markup.replace(/\{\{(\w+)\}\}/g, (_, key) => {
    if (!Object.hasOwn(values, key)) throw new Error('Thiếu dữ liệu template: ' + key);
    return String(values[key] ?? '');
  });
}

async function openHandoffEntry() {
  const step=Number(document.body.dataset.editorStep||1);
  if(step===1)return;
  const query=new URLSearchParams(location.search);
  const category=AWARD_CATEGORIES.find(item=>item.id===query.get('hangmuc_id'));
  if(!category)throw Error('Trang này cần mã hạng mục hợp lệ trong tham số hangmuc_id.');
  appState.selectedCategoryId=category.id;
  await showApiCategoryProfiles();
  if(step===2)return;
  const id=apiId(query.get('hoso_id'));
  if(!id||!PROFILES_BY_CATEGORY[category.id].some(profile=>profile.id===id))
    throw Error('Chọn hồ sơ trong danh sách hoặc truyền hoso_id hợp lệ.');
  if(step===4&&(isEditorAdminPreview()||!editorApi.session.judgeId))
    throw Error('Trang kết quả chỉ dành cho BGK của phiếu.');
  await showApiProfile(id);
  if(step===4){
    if(appState.evaluations[id]?.status!=='completed')throw Error('Phiếu này chưa hoàn tất.');
    apiGoToStep(4);
  }
}
