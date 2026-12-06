/* Independent, in-memory children's game; never awards resident onboarding credit. */
(() => {
 'use strict';
 const data=window.FIREPASS_KIDS_GAME,section=document.createElement('section');
 section.id='residentGames';section.className='screen';document.getElementById('main').appendChild(section);
 let step=0,answers=[],feedback=null,finished=false;
 const esc=value=>safe(String(value??''));
 function shell(body){return `<div class="kg-shell"><header class="screen-head"><div><span class="eyebrow">GÓC NHỎ FIREPASS</span><h2>Trò chơi</h2><p>Trò chơi nhỏ giúp bé làm quen với các hình ảnh an toàn trong tòa nhà.</p></div></header><article class="kg-game"><header class="kg-intro"><span class="kg-sticker" aria-hidden="true">🌟</span><div><h3>${esc(data.title)}</h3><p>${esc(data.subtitle)}</p></div></header>${body}</article><p class="kg-note">Hình minh họa demo · Chơi cùng người lớn. Đây là trò chơi nhận biết hình ảnh, không thay thế hướng dẫn an toàn PCCC.</p></div>`}
 function focusHeading(){section.querySelector('[data-kg-heading]')?.focus({preventScroll:true})}
 function render(){
  if(finished){renderResult();return}
  const q=data.questions[step],solved=answers[step]?.solved;
  section.innerHTML=shell(`<div class="kg-progress"><b>Câu ${step+1}/${data.questions.length}</b><div aria-hidden="true">${data.questions.map((_,i)=>`<span class="${i<step?'done':i===step?'active':''}"></span>`).join('')}</div></div><h4 class="kg-question" tabindex="-1" data-kg-heading>${esc(q.prompt)}</h4><div class="kg-options">${q.options.map((id,i)=>{const image=data.images[id];return `<button type="button" class="kg-option ${feedback?.id===id?(solved?'correct':'wrong'):''}" data-kg-answer="${esc(id)}" ${solved?'disabled':''} aria-label="Hình ${i+1}: ${esc(image.alt)}"><span class="kg-image"><img src="${esc(image.src)}" alt="${esc(image.alt)}" width="600" height="400" draggable="false"></span><span class="kg-card-label">Hình ${i+1}</span></button>`}).join('')}</div><div id="kgFeedback" class="kg-feedback ${feedback?(solved?'correct':'wrong'):''}" role="status" aria-live="polite">${feedback?(solved?'Chính xác! Giỏi quá 🎉':'Chưa đúng, thử lại nhé 😊'):''}</div><div class="kg-actions">${solved?`<button type="button" class="btn primary" id="kgNext">${step===data.questions.length-1?'Xem kết quả':'Câu tiếp theo'}</button>`:'<p class="kg-tip">Bé hãy chạm vào một hình nhé!</p>'}</div>`);
  section.querySelectorAll('[data-kg-answer]').forEach(button=>button.addEventListener('click',()=>choose(button.dataset.kgAnswer)));
  section.querySelectorAll('img').forEach(img=>img.addEventListener('error',()=>{const message=document.createElement('span');message.className='kg-image-missing';message.textContent='Chưa tải được hình. Hãy mở lại trang để thử nhé.';img.replaceWith(message);section.querySelectorAll('[data-kg-answer]').forEach(button=>button.disabled=true)}));
  document.getElementById('kgNext')?.addEventListener('click',()=>{if(!answers[step]?.solved)return;if(step===data.questions.length-1)finished=true;else step++;feedback=null;render();focusHeading()});
 }
 function choose(id){
  const q=data.questions[step];if(finished||answers[step]?.solved||!q.options.includes(id))return;
  answers[step] ||= {firstChoice:id,solved:false};answers[step].solved=id===q.correct;feedback={id};render();
  if(answers[step].solved)document.getElementById('kgNext').focus();
  else{const message=document.getElementById('kgFeedback');message.setAttribute('tabindex','-1');message.focus();message.scrollIntoView({block:'nearest'})}
 }
 function renderResult(){
  const score=data.questions.filter((q,i)=>answers[i]?.firstChoice===q.correct).length;
  section.innerHTML=shell(`<div class="kg-result"><div class="kg-stars" aria-label="${score} trên 3 sao">${'⭐'.repeat(score)}${'☆'.repeat(3-score)}</div><h4 class="kg-question" tabindex="-1" data-kg-heading>Bé đã hoàn thành trò chơi!</h4><p class="kg-score">Số câu đúng: ${score}/3</p><p class="kg-tip">Tính theo lần chọn đầu tiên. Bé đã tìm ra cả ba hình rồi! 🎉</p><div class="kg-actions"><button type="button" class="btn primary" id="kgReplay">Chơi lại</button><button type="button" class="btn light" id="kgReview">Xem lại kiến thức an toàn</button></div></div>`);
  document.getElementById('kgReplay').addEventListener('click',()=>{step=0;answers=[];feedback=null;finished=false;render();focusHeading()});
  document.getElementById('kgReview').addEventListener('click',()=>FPC.openSafetyInfo());
 }
 const previousNavigate=navigate;
 navigate=function(id,accountRole){previousNavigate(id,accountRole);if(state.screen==='residentGames')render()};
})();
