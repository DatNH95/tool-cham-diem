/* Browser-only mock for /preview-api. No requests leave the preview. */
const previewEntry={
  id:'9001',
  category_code:'tru-cot-1',
  nomination_name:'Điểm đến minh họa',
  form_data:{
    entity_name:'Đơn vị minh họa',
    introduction:'Hồ sơ mẫu để review luồng chấm điểm khi giao diện gọi API.',
    achievements:'Ví dụ: phục hồi tuyến tham quan và phát triển trải nghiệm cùng cộng đồng.'
  }
};
const previewJudges=['101','102'].map(userid=>({userid,status:'1',firstname:'BGK',lastname:userid}));
const previewRole=new URLSearchParams(location.search).get('role')==='admin'?'admin':'bgk';
const previewSignedOut=new URLSearchParams(location.search).get('signedOut')==='1';
const previewStorage='travel-awards-preview-api-ballots';

async function previewFetch(resource, options={}){
  const url=new URL(resource,location.href);
  const q=url.searchParams;
  const ok=data=>Response.json({error:0,data});
  if(url.pathname.endsWith('/session')){
    return Response.json({role:previewRole,judgeId:previewRole==='bgk'?'101':'',
      name:previewRole==='bgk'?'BGK 101':'Admin BTC',canViewJudgeBallots:previewRole==='admin',
      logoutUrl:'/preview-api?signedOut=1'});
  }
  if(!url.pathname.endsWith('/api/travel_award.php'))return new Response(null,{status:404});
  const ballots=JSON.parse(sessionStorage.getItem(previewStorage)||'{}');
  switch(q.get('module')){
    case 'getListHangMuc':return ok({'tru-cot':{'tru-cot-1':'Điểm đến du lịch của năm'}});
    case 'getListHoSo':return ok(q.get('hangmuc_id')===previewEntry.category_code?[previewEntry]:[]);
    case 'getDetailHoSo':
      return q.get('id')===previewEntry.id?ok(previewEntry):new Response(null,{status:404});
    case 'getListBGK':
      return previewRole==='admin'?ok(previewJudges):new Response(null,{status:403});
    case 'getMark':{
      const judge=q.get('bgk_id');
      if(previewRole==='bgk'&&judge!=='101')return new Response(null,{status:403});
      const rows=judge?(ballots[judge]||[]):Object.values(ballots).flat();
      return ok(rows.filter(row=>!q.has('hoso_id')||q.get('hoso_id')===row.product_id));
    }
    case 'chamDiemHoSo':{
      const form=new URLSearchParams(options.body);
      if(previewRole!=='bgk'||options.method!=='POST'||form.get('bgk_id')!=='101'||form.get('hoso_id')!==previewEntry.id)
        return new Response(null,{status:403});
      ballots['101']=form.getAll('arrType[]').map(type=>({product_id:previewEntry.id,judge_account_id:'101',type,
        status:form.get('status'),score:form.get('arrMark['+type+']'),explanation:form.get('arrComment['+type+']')}));
      sessionStorage.setItem(previewStorage,JSON.stringify(ballots));
      return ok(null);
    }
    default:return new Response(null,{status:404});
  }
}
