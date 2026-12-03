function setTravelHeaderAccount(name, actionLabel, onAction, role) {
  const menu=document.getElementById('main')?.shadowRoot?.querySelector('.travel-account');
  if(!menu)return;
  const button=menu.querySelector('.travel-account-action');
  menu.querySelector('.travel-account-name').textContent=name||'Chưa xác định tài khoản';
  const badge=menu.querySelector('.travel-account-role');
  if(badge){
    badge.textContent=role==='admin'?'Admin':role==='bgk'?'BGK':'';
    badge.dataset.role=role||'';
    badge.hidden=!badge.textContent;
  }
  button.hidden=!onAction;
  button.textContent=onAction?actionLabel:'';
  button.onclick=onAction||null;
}

function configureTravelHeaderAccount() {
  const menu=document.getElementById('main')?.shadowRoot?.querySelector('.travel-account');
  if(!menu)return;
  document.addEventListener('pointerdown',event=>{
    if(menu.open&&!event.composedPath().includes(menu))menu.open=false;
  });
  menu.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&menu.open){
      event.preventDefault();
      menu.open=false;
      menu.querySelector('summary').focus();
    }
  });
}
document.addEventListener('DOMContentLoaded',configureTravelHeaderAccount);
