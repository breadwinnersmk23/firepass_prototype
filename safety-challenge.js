/* Safety Challenge runner: small DOM/SVG interactions, no game engine. */
(() => {
'use strict';
const el=id=>document.getElementById(id),esc=v=>safe(String(v??'')),copy=v=>JSON.parse(JSON.stringify(v)),stamp=()=>new Date().toISOString();
let mode='onboarding',storageError='',reviewIndex=null;
const field=()=>mode==='practice'?'safetyChallengePractice':'safetyChallenge';
const contextKey=()=>JSON.stringify([state.owner.building,state.resident.name,String(state.resident.room)]);
const microDone=()=>Array.isArray(state.microComplete)&&state.microComplete.slice(0,3).length===3&&state.microComplete.slice(0,3).every(Boolean);
const required=()=>!!state.challengeEnrollmentActive||!state.residentSignedAt;
function resolveDataset(){
 const config=window.FIREPASS_CHALLENGE_DATA;if(config?.schemaVersion!==1||!Array.isArray(config.datasets))return null;
 const number=Number(state.resident.room),floor=Math.floor(number/100),suffix=number%100;
 return config.datasets.find(d=>d.building===state.owner.building&&d.demo===true&&d.mapAdapter==='legacy-demo-map'&&d.floors?.includes(floor)&&d.roomSuffixes?.includes(suffix)&&Array.isArray(d.challenges)&&d.challenges.length===3&&Array.isArray(d.zones)&&d.viewBox?.width>0&&d.viewBox?.height>0)||null;
}
function contentReady(challenge,dataset){
 if(!challenge)return false;
 if(challenge.kind==='map')return Array.isArray(challenge.targets)&&challenge.targets.length>0&&challenge.targets.every(id=>dataset.zones.some(z=>z.id===id));
 return challenge.kind==='choice'&&challenge.contentStatus==='source-checked'&&/^https:\/\//.test(challenge.source?.url||'')&&challenge.source?.checkedAt&&Array.isArray(challenge.options)&&challenge.options.some(o=>o.id===challenge.correctOption);
}
function complete(record=state.safetyChallenge){
 const d=resolveDataset();
 return !!(d&&record?.schemaVersion===1&&record.contextKey===contextKey()&&record.datasetId===d.id&&record.datasetRevision===d.revision&&record.status==='completed'&&record.completedAt&&Array.isArray(record.results)&&record.results.length===3&&d.challenges.every((c,i)=>{
  const r=record.results[i];return contentReady(c,d)&&r?.id===c.id&&r.completedAt&&(c.kind==='map'?c.targets.every(t=>r.found?.includes(t)):r.choice===c.correctOption);
 }));
}
function commit(patch){
 const next={...state,...patch};
 try{localStorage.setItem(V4_STORAGE_KEY,JSON.stringify(next));state=next;storageError='';return true}
 catch{storageError='Chưa lưu được kết quả: bộ nhớ trình duyệt bị chặn hoặc đã đầy. Hãy cho phép lưu dữ liệu rồi thử lại.';toast(storageError);if(el('scStorageError'))el('scStorageError').textContent=storageError;return false}
}
function newRecord(d){return {schemaVersion:1,runId:crypto.randomUUID(),contextKey:contextKey(),datasetId:d.id,datasetRevision:d.revision,building:state.owner.building,resident:{name:state.resident.name,room:String(state.resident.room)},mode,demo:true,step:0,status:'in-progress',startedAt:stamp(),completedAt:null,results:d.challenges.map(c=>({id:c.id,attempts:0,wrongAttempts:0,found:[],choice:null,feedback:null,startedAt:null,completedAt:null}))}}
function recordMatches(r,d){return r?.schemaVersion===1&&r.contextKey===contextKey()&&r.datasetId===d.id&&r.datasetRevision===d.revision&&Array.isArray(r.results)&&r.results.length===3&&Number.isInteger(r.step)&&r.step>=0&&r.step<3&&r.results.every((v,i)=>v?.id===d.challenges[i].id&&Array.isArray(v.found)&&Number.isInteger(v.attempts)&&Number.isInteger(v.wrongAttempts))}
function ensureRecord(d){
 const existing=state[field()];if(recordMatches(existing,d))return existing;
 const fresh=newRecord(d);return commit({[field()]:fresh,challengeScreenMode:mode})?fresh:null;
}
function summary(record){if(!record)return null;return {schemaVersion:1,runId:record.runId,contextKey:record.contextKey,datasetId:record.datasetId,datasetRevision:record.datasetRevision,resident:copy(record.resident),mode:record.mode,demo:true,completedAt:record.completedAt,completedCount:3,attempts:record.results.reduce((sum,r)=>sum+r.attempts,0),results:record.results.map(r=>({id:r.id,attempts:r.attempts,wrongAttempts:r.wrongAttempts,completedAt:r.completedAt}))}}
function chooseMode(requested){mode=requested==='practice'&&(complete()||(!required()&&state.residentSignedAt))?'practice':'onboarding'}
function firstMissingModule(){const i=[0,1,2].find(i=>!state.microComplete?.[i]);return ['residentMap','residentVideo','residentEmergency'][i??0]}
function open(requested){
 chooseMode(requested||(!required()?'practice':'onboarding'));
 if(mode==='onboarding'&&!microDone()){toast('Hoàn thành ba bài học và micro-quiz trước khi vào thử thách.');navigate(firstMissingModule());return}
 if(!commit({challengeScreenMode:mode}))return;
 reviewIndex=null;navigate('residentChallenge');
}
function progressHtml(step,done){return `<p id="scProgressText" class="sc-hint">${done?'Hoàn thành':'Thử thách'} ${step+1}/3 · Khoảng 30–60 giây mỗi thử thách, không giới hạn thời gian.</p><ol class="sc-progress" aria-label="Tiến độ thử thách">${['Lối thoát','Thiết bị','Tình huống'].map((name,i)=>`<li class="${done||i<step?'done':i===step?'active':''}" ${!done&&i===step?'aria-current="step"':''}>${i+1} · ${name}</li>`).join('')}</ol>`}
function sourceLink(c){return c?.source?.url?`<a class="sc-source" href="${esc(c.source.url)}" target="_blank" rel="noopener noreferrer">Nguồn: ${esc(c.source.title)} ↗</a>`:''}
function note(){return '<div class="sc-note">Sơ đồ và vị trí chỉ là minh họa demo, chưa xác minh tại công trình. Kết quả trò chơi không chứng minh năng lực xử lý hỏa hoạn thực tế.</div>'}
function baseMap(){
 const holder=document.createElement('div');holder.innerHTML=renderMap(Math.floor(Number(state.resident.room)/100),state.resident.room);
 const svg=holder.querySelector('svg');if(!svg)return null;
 svg.querySelectorAll('defs,path[marker-end]').forEach(node=>node.remove());
 svg.setAttribute('aria-label',`Sơ đồ tầng minh họa cho phòng ${state.resident.room}, không phải chỉ dẫn thoát nạn thực tế`);
 return svg;
}
function renderMapGame(d,r){
 const canvas=el('scMapCanvas'),svg=baseMap();if(!svg){canvas.textContent='Chưa có sơ đồ tương tác.';return}
 canvas.appendChild(svg);
 d.zones.forEach(zone=>{
  const button=document.createElement('button');button.type='button';button.className='sc-zone';button.dataset.zone=zone.id;button.setAttribute('aria-label','Chọn vị trí '+zone.letter);
  button.style.left=((zone.x+zone.width/2)/d.viewBox.width*100)+'%';button.style.top=((zone.y+zone.height/2)/d.viewBox.height*100)+'%';button.style.width=(zone.width/d.viewBox.width*100)+'%';button.style.height=(zone.height/d.viewBox.height*100)+'%';
  const label=document.createElement('span');label.textContent=zone.letter;button.appendChild(label);button.disabled=!!r.feedback;
  if(r.feedback?.selected===zone.id)button.classList.add(r.feedback.correct?'correct':'wrong');
  button.addEventListener('click',event=>{event.stopPropagation();answer(zone.id)});canvas.appendChild(button);
 });
 canvas.addEventListener('click',event=>{if(!event.target.closest('button'))answer('unmarked')});
}
function shell(body){return `<div class="sc-shell"><header class="sc-head"><span class="eyebrow">FIREPASS SAFETY CHALLENGE</span><h2>Thử thách an toàn</h2><p>${esc(state.owner.building)} · Phòng ${esc(state.resident.room)}${mode==='practice'?' · Chơi lại, không thay đổi hồ sơ đã ký':''}</p></header>${note()}<div id="scStorageError" class="sc-error" role="alert">${esc(storageError)}</div>${body}</div>`}
function render(){
 const d=resolveDataset();
 if(!d){el('residentChallenge').innerHTML=shell(`<div class="sc-card"><h3>Chưa có dữ liệu thử thách phù hợp</h3><p class="sc-prompt">Tòa nhà/phòng này chưa có sơ đồ được cấu hình cho trò chơi. Không tạo vị trí thiết bị hoặc tuyến thoát nạn thay thế.</p><p class="sc-hint">Cần cấu hình dữ liệu tòa nhà trước khi ghi nhận đủ 3/3 thử thách.</p><div class="sc-actions"><button class="btn light" onclick="navigate('residentMilestone')">Quay lại phần học</button></div></div>`);return}
 const current=ensureRecord(d);
 if(!current){el('residentChallenge').innerHTML=shell('<div class="sc-card"><h3>Chưa thể ghi nhận thử thách</h3><p>Kiểm tra quyền lưu dữ liệu của trình duyệt rồi thử lại.</p><button class="btn light" onclick="SafetyChallenge.refresh()">Thử tải lại thử thách</button></div>');return}
 if(complete(current)){renderResults(d,current);return}
 const step=current.step,c=d.challenges[step],r=current.results[step];
 if(!contentReady(c,d)){el('residentChallenge').innerHTML=shell(progressHtml(step,false)+`<div class="sc-card"><h3>${esc(c?.title||'Nội dung đang chuẩn bị')}</h3><p class="sc-prompt">[Chờ cấu hình nội dung/đáp án và nguồn PCCC chính thức]</p><p class="sc-hint">Chưa có đáp án được xác minh nên thử thách này chưa mở và chưa được tính hoàn thành.</p><button class="btn light" onclick="navigate('residentMilestone')">Quay lại phần học</button></div>`);return}
 const targetIndex=r.found.length,feedback=r.feedback,correct=feedback?.correct;
 const prompt=c.kind==='map'&&c.targets.length>1?`Hãy chọn ${c.targetLabels[targetIndex]||c.targetLabels.at(-1)} (${Math.min(targetIndex+1,c.targets.length)}/${c.targets.length}).`:c.prompt;
 let interaction=c.kind==='map'?`<p class="sc-hint">Nhấn vị trí trên bản đồ hoặc chọn A–D bên dưới. Trên điện thoại có thể kéo ngang sơ đồ.</p><div class="sc-map-scroll"><div id="scMapCanvas" class="sc-map-canvas"></div></div><div class="sc-keyboard" aria-label="Chọn vị trí bằng nút">${d.zones.map(z=>`<button type="button" class="btn light" data-sc-select="${esc(z.id)}" ${feedback?'disabled':''}>Vị trí ${esc(z.letter)}</button>`).join('')}</div>`:`<div class="sc-options">${c.options.map((option,i)=>`<button type="button" data-sc-select="${esc(option.id)}" class="sc-pick ${feedback?.selected===option.id?(correct?'correct':'wrong'):''}" ${feedback?'disabled':''}>${String.fromCharCode(65+i)}. ${esc(option.label)}</button>`).join('')}</div>`;
 const message=feedback?(correct?'✓ Đúng. '+c.correct:'Chưa đúng. '+c.wrong):'';
 const nextLabel=correct?(c.kind==='map'&&!r.completedAt?'Tìm chuông báo cháy →':step===2?'Xem kết quả →':'Tiếp tục thử thách →'):'Thử lại';
 el('residentChallenge').innerHTML=shell(progressHtml(step,false)+`<article class="sc-card"><h3>${esc(c.title)}</h3><p class="sc-prompt">${esc(prompt)}</p>${interaction}<div id="scFeedback" class="sc-feedback ${feedback?(correct?'correct':'wrong'):''}" role="status" tabindex="-1">${esc(message)}</div>${c.kind==='choice'?sourceLink(c):''}<div class="sc-actions"><button type="button" class="btn light" id="scReviewToggle" aria-expanded="false" aria-controls="scReviewPanel">${c.kind==='map'?'Xem lại sơ đồ':'Xem lại nội dung liên quan'}</button>${feedback?`<button type="button" class="btn ${correct?'primary':'light'}" id="scNext">${nextLabel}</button>`:'<button class="btn light" type="button" onclick="navigate(\'residentMilestone\')">Quay lại phần học</button>'}</div><div id="scReviewPanel" class="sc-review" hidden></div></article>`);
 if(c.kind==='map')renderMapGame(d,r);
 el('residentChallenge').querySelectorAll('[data-sc-select]').forEach(button=>button.addEventListener('click',()=>answer(button.dataset.scSelect)));
 el('scReviewToggle').addEventListener('click',()=>review(step));if(el('scNext'))el('scNext').addEventListener('click',correct?advance:retry);
}
function answer(id){
 const d=resolveDataset(),record=state[field()];if(!d||!recordMatches(record,d)||complete(record))return;
 const c=d.challenges[record.step],r=record.results[record.step];if(!contentReady(c,d)||r.feedback)return;
 const correct=c.kind==='map'?id===c.targets[r.found.length]:id===c.correctOption;
 const next=copy(record),result=next.results[next.step];result.startedAt ||= stamp();result.attempts++;if(!correct)result.wrongAttempts++;
 result.feedback={correct,selected:id};
 if(correct){if(c.kind==='map'){result.found.push(id);if(c.targets.every(t=>result.found.includes(t)))result.completedAt=stamp()}else{result.choice=id;result.completedAt=stamp()}}
 if(commit({[field()]:next})){render();el('scFeedback')?.focus({preventScroll:true})}
}
function retry(){const record=state[field()];if(!record?.results?.[record.step]?.feedback||record.results[record.step].feedback.correct)return;const next=copy(record);next.results[next.step].feedback=null;if(commit({[field()]:next})){render();el('residentChallenge').querySelector('.sc-zone,.sc-pick')?.focus({preventScroll:true})}}
function advance(){
 const record=state[field()],d=resolveDataset();if(!d||!recordMatches(record,d))return;const r=record.results[record.step];if(!r.feedback?.correct)return;
 const next=copy(record);
 if(!r.completedAt){next.results[next.step].feedback=null}
 else if(next.step<2){next.step++;next.results[next.step].startedAt ||= stamp()}
 else{next.status='completed';next.completedAt=stamp()}
 if(commit({[field()]:next})){reviewIndex=null;render();el('residentChallenge').querySelector('h3')?.scrollIntoView({block:'nearest'})}
}
function review(index){
 const d=resolveDataset(),c=d?.challenges[index],panel=el('scReviewPanel');if(!c||!panel)return;
 if(reviewIndex===index&&!panel.hidden){panel.hidden=true;el('scReviewToggle')?.setAttribute('aria-expanded','false');return}
 reviewIndex=index;panel.hidden=false;panel.innerHTML=`<p>${esc(c.review.replaceAll('{floor}',String(Math.floor(Number(state.resident.room)/100))))}</p>${sourceLink(c)}`;
 if(c.kind==='map'){const svg=baseMap();if(svg){const box=document.createElement('div');box.className='sc-map-scroll';const canvas=document.createElement('div');canvas.className='sc-map-canvas';canvas.appendChild(svg);box.appendChild(canvas);panel.appendChild(box)}}
 el('scReviewToggle')?.setAttribute('aria-expanded','true');
}
function renderResults(d,record){
 const info=summary(record);
 el('residentChallenge').innerHTML=shell(progressHtml(2,true)+`<article class="sc-card"><div class="sc-result-icon" aria-hidden="true">✓</div><h3>Hoàn thành 3/3 thử thách!</h3><p class="sc-prompt">Đã ghi nhận kết quả demo của bạn trên trình duyệt này.</p><ul class="sc-results">${d.challenges.map((c,i)=>`<li><strong>${i+1}. ${esc(c.title)}</strong><br>${record.results[i].attempts} lần chọn · ${record.results[i].wrongAttempts} lần thử chưa đúng <button type="button" class="btn mini light" data-sc-review="${i}">Xem lại</button></li>`).join('')}</ul><p class="sc-hint">Tổng ${info.attempts} lần chọn. Kết quả ghi nhớ trong game không phải chứng nhận năng lực xử lý hỏa hoạn thực tế.</p><div class="sc-actions"><button type="button" class="btn light" id="scReplay">Chơi lại</button><button type="button" class="btn primary" id="scContinue">${required()?'Tiếp tục xác nhận →':'Về hồ sơ cư dân →'}</button></div><div id="scReviewPanel" class="sc-review" hidden></div></article>`);
 el('residentChallenge').querySelectorAll('[data-sc-review]').forEach(button=>button.addEventListener('click',()=>review(Number(button.dataset.scReview))));
 el('scReplay').addEventListener('click',replay);el('scContinue').addEventListener('click',()=>required()?navigate('residentDocument'):navigate('account','resident'));
}
function replay(){
 if(!complete(state[field()]))return;mode='practice';const d=resolveDataset();if(!d)return;
 if(commit({challengeScreenMode:'practice',safetyChallengePractice:newRecord(d)})){reviewIndex=null;render()}
}
function savedSummary(){
 if(required())return complete()?summary(state.safetyChallenge):null;
 return state.residentAcknowledgementSnapshot?.safetyChallenge|| (complete(state.safetyChallengePractice)?summary(state.safetyChallengePractice):null);
}
function renderCompletionSummary(){
 const s=savedSummary(),host=el('residentDone');el('scDoneSummary')?.remove();if(!s)return;
 const block=document.createElement('div');block.id='scDoneSummary';block.className='sc-summary';block.innerHTML='<b>Safety Challenge · Hoàn thành 3/3 (demo)</b><p class="sc-hint">Không thay thế huấn luyện hoặc đánh giá kỹ năng tại thực tế.</p>';host.querySelector('.result-layout')?.appendChild(block);
}
function renderAccountSummary(){
 if(state.accountTab!=='resident')return;el('scAccountSummary')?.remove();const s=savedSummary();
 const block=document.createElement('div');block.id='scAccountSummary';block.className='sc-summary';
 block.innerHTML=`<b>Safety Challenge — Thử thách an toàn</b><p>${s?'✓ Hoàn thành 3/3 trong demo'+(s.mode==='practice'?' · Lượt chơi lại':''):state.residentSignedAt&&!state.challengeEnrollmentActive?'Hồ sơ cũ chưa có kết quả thử thách; hồ sơ đã ký được giữ nguyên.':'Chưa hoàn thành thử thách.'}</p><p class="sc-hint">Kết quả không chứng minh năng lực xử lý hỏa hoạn thực tế.</p>${state.residentSignedAt||microDone()?'<button type="button" class="btn light" id="scAccountOpen">'+(s?'Xem/chơi lại thử thách':'Mở thử thách')+'</button>':''}`;
 el('accountContent').appendChild(block);el('scAccountOpen')?.addEventListener('click',()=>open(required()?'onboarding':'practice'));
}
const section=document.createElement('section');section.id='residentChallenge';section.className='screen';el('main').appendChild(section);
const milestoneButton=el('residentMilestone').querySelector('.btn.primary');milestoneButton.textContent='Bắt đầu Safety Challenge →';milestoneButton.onclick=()=>open();
const introNote=document.createElement('p');introNote.className='sc-hint';introNote.textContent='Sau ba bài học và micro-quiz, bạn sẽ hoàn thành 3 thử thách tương tác trước khi ký xác nhận.';el('residentIntro').querySelector('.action-row').before(introNote);
const originalNavigate=navigate;
navigate=function(id,accountRole){
 if(['residentDocument','residentPreview'].includes(id)&&required()&&!complete()){
  if(!microDone()){toast('Cần hoàn thành ba bài học và micro-quiz trước.');return originalNavigate(firstMissingModule(),accountRole)}
  mode='onboarding';state.challengeScreenMode=mode;toast('Hoàn thành Safety Challenge trước bước xác nhận.');id='residentChallenge';
 }
 if(id==='residentChallenge'){
  chooseMode(state.challengeScreenMode||(!required()?'practice':'onboarding'));
  if(mode==='onboarding'&&!microDone()){toast('Hoàn thành ba bài học và micro-quiz trước khi chơi.');return originalNavigate(firstMissingModule(),accountRole)}
 }
 originalNavigate(id,accountRole);
 if(state.screen==='residentChallenge'){reviewIndex=null;render()}
 if(state.screen==='residentDone')renderCompletionSummary();
};
const originalStart=startResident;
startResident=function(){if(!commit({challengeEnrollmentActive:true,safetyChallenge:null,challengeScreenMode:'onboarding'}))return;mode='onboarding';originalStart()};
const originalConfirm=confirmResidentV4;
confirmResidentV4=function(){
 if(!state.residentConsentSingle||!state.residentSignature){toast('Hãy đọc, tích xác nhận và ký tên trước khi hoàn thành.');return}
 if(required()&&(!microDone()||!complete())){navigate('residentDocument');return}
 const result=required()?summary(state.safetyChallenge):null;
 originalConfirm();
 if(result&&state.residentSignedAt&&state.residentAcknowledgementSnapshot){commit({challengeEnrollmentActive:false,residentAcknowledgementSnapshot:{...state.residentAcknowledgementSnapshot,safetyChallenge:result}});renderCompletionSummary()}
};
completeResident=confirmResidentV4;
const originalAccount=renderAccount;renderAccount=function(){originalAccount();renderAccountSummary()};
window.SafetyChallenge={open,answer,retry,advance,replay,refresh:render};
})();