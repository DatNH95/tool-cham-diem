const handoffPages = new Map();
const handoffPagesUrl = new URL('../pages/', document.currentScript.src);
const handoffPageNames = ['chon-hang-muc', 'danh-sach-ho-so', 'cham-diem', 'hoan-tat'];

async function loadHandoffPages() {
  const pages = await Promise.all(handoffPageNames.map(async name => {
    const response = await fetch(new URL(name + '.html', handoffPagesUrl), {
      credentials: 'same-origin',
      signal: AbortSignal.timeout(15000)
    });
    if (!response.ok) throw new Error('Không tải được giao diện: ' + name);
    const markup = await response.text();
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
