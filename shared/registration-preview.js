(() => {
  const normalize=value=>value.replace(/\s+/g,' ').trim();
  const categoryKey=value=>normalize(value).toLowerCase().replace(/\s*\(cá nhân\)$/u,'');
  const compactText=value=>value
    .replace(/https?:\/\/[^\s<>]+/gi,'')
    .replace(/[\w.+%-]+@[\w.-]+\.[a-z]{2,}/gi,'')
    .replace(/(?<!\d)(?:\+?84|0)[ .()-]*(?:\d[ .()-]*){8,10}(?!\d)/g,'')
    .trim();

  function parseProfiles(html) {
    // Template contents are inert. Build records from text only, never insert source nodes.
    const source=document.createElement('template');
    source.innerHTML=html;
    const cells=row=>Array.from(row.cells,cell=>{
      for(const tag of cell.querySelectorAll('script,style'))tag.remove();
      for(const br of cell.querySelectorAll('br'))br.replaceWith('\n');
      return cell.textContent.trim();
    });
    const rows=Array.from(source.content.querySelectorAll('table tr'));
    const required=['Mã hồ sơ','Hạng mục','Tên đề cử','Trạng thái'];
    const headerRow=rows.findIndex(row=>{
      const names=cells(row).map(normalize);
      return required.every(name=>names.includes(name));
    });
    if(headerRow<0)throw Error('File không đúng mẫu xuất danh sách hồ sơ Travel Awards (.xls).');
    const headers=cells(rows[headerRow]).map(normalize);
    const field=name=>headers.indexOf(name);
    const categories=new Map(AWARD_CATEGORIES.map(c=>[categoryKey(c.name),c]));
    const seen=new Set();
    const profiles=[];
    for(const [index,row] of rows.slice(headerRow+1).entries()){
      const values=cells(row);
      if(!values.some(Boolean))continue;
      if(values.length!==headers.length)throw Error('Số cột không khớp ở dòng '+(headerRow+index+2)+'.');
      const get=name=>values[field(name)]||'';
      const id=get('Mã hồ sơ');
      const category=categories.get(categoryKey(get('Hạng mục')));
      const title=compactText(get('Tên đề cử'));
      if(!/^\d+$/.test(id)||seen.has(id)||!category||!title)
        throw Error('Kiểm tra mã, tên hoặc hạng mục hồ sơ ở dòng '+(headerRow+index+2)+'.');
      seen.add(id);
      profiles.push({
        id:'excel-demo-'+id,sourceId:id,code:'HS-'+id,title,categoryId:category.id,
        dataSource:'excel-demo',registrationStatus:get('Trạng thái'),registrationRound:get('Vòng thi'),
        organization:compactText(get('Tên đơn vị đứng tên')),
        summary:compactText(get('Giới thiệu tổng quan')||get('Tiểu sử ngắn')),
        achievements:compactText(get('Thành tích nổi bật trong năm xét giải')||get('Tóm tắt đóng góp, sáng kiến hoặc dự án tiêu biểu trong kỳ')),
        differentiation:compactText(get('Điểm khác biệt/nổi bật của đề cử')),
        country:compactText(get('Quốc gia')), operationalData:[],criterionNarratives:[],
        gallery:[],evidenceFolderUrl:'',attachments:[]
      });
    }
    if(!profiles.length)throw Error('File chưa có dòng hồ sơ.');
    return profiles;
  }

  document.addEventListener('DOMContentLoaded',()=>{
    const app=document.getElementById('appStepContainer');
    const panel=document.createElement('section');
    panel.className='excel-demo-panel';
    panel.innerHTML='<label for="excel-demo-file">Chấm thử từ Excel</label><input id="excel-demo-file" type="file" accept=".xls"><p id="excel-demo-status" role="status">Mở file .xls xuất từ Travel Awards. Hồ sơ được đọc trong tab này.</p>';
    app.before(panel);
    const input=panel.querySelector('input');
    const status=panel.querySelector('[role=status]');
    input.addEventListener('change', async()=>{
      const file=input.files[0];
      if(!file)return;
      input.disabled=true;
      try{
        if(file.size>10*1024*1024)throw Error('File vượt quá 10 MB.');
        const profiles=parseProfiles(await file.text());
        for(const category of AWARD_CATEGORIES)
          PROFILES_BY_CATEGORY[category.id]=profiles.filter(p=>p.categoryId===category.id);
        selectCategory(profiles[0].categoryId);
        goToStep(1);
        status.textContent='Đã mở '+profiles.length+' hồ sơ thuộc '+new Set(profiles.map(p=>p.categoryId)).size+' hạng mục. Điểm thử lưu trên trình duyệt này.';
      }catch(error){
        status.textContent=error instanceof Error?error.message:'Không đọc được file Excel.';
      }finally{input.disabled=false;input.value='';}
    });
  });
})();
