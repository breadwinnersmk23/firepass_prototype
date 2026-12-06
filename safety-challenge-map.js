/* Procedural 3D cutaway. Orthographic projection of x/y/z geometry; no engine/CDN.
   Footprint and equipment locations come from the existing demo dataset only. */
window.FirepassChallengeMap=function(host,{floor,room,zones,feedback,onSelect,interactive=true}){
 const NS='http://www.w3.org/2000/svg',W=900,H=500;
 let yaw=-.32,drag=null,moved=false;
 host.classList.add('sc-model');
 host.innerHTML='<div class="sc-model-bar"><span>Tầng '+Number(floor)+' <small>· Mô phỏng demo</small></span><span>'+(interactive?'Kéo để xoay · Nhấn để chọn':'Kéo để xoay')+'</span></div><div class="sc-model-stage"></div>';
 const stage=host.querySelector('.sc-model-stage');
 stage.style.aspectRatio=W+'/'+H;
 const svg=document.createElementNS(NS,'svg');svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.setAttribute('role','img');svg.setAttribute('aria-label','Mô hình tầng 3D minh họa, phòng '+Number(room));stage.appendChild(svg);
 const objects=[];
 function box(x,y,z,w,d,h,color,edge='#ffffff65'){objects.push({x,y,z,w,d,h,color,edge})}
 function furniture(x,y,i){
  // Low poly furnishings are decorative, never additional safety locations.
  if(i%3===0){box(x+10,y+10,3,37,55,12,'#B9A68C');box(x+12,y+12,15,33,48,5,'#DDE7EA');box(x+15,y+14,20,26,12,4,'#FAF8F0');box(x+55,y+15,3,38,18,22,'#C7AA82');box(x+60,y+18,25,18,10,2,'#697B82')}
  else if(i%3===1){box(x+10,y+12,3,24,53,13,'#A8B7A7');box(x+10,y+12,16,8,53,8,'#879E8C');box(x+45,y+28,3,32,24,14,'#D5B58A');box(x+87,y+12,3,14,14,24,'#C5B29B');box(x+85,y+10,27,18,18,9,'#6E9874')}
  else{box(x+10,y+10,3,85,18,22,'#D5C4AA');box(x+16,y+13,26,22,12,2,'#657C87');box(x+25,y+42,3,50,30,19,'#B4946F');box(x+18,y+44,3,8,15,13,'#A4B7BE');box(x+76,y+44,3,8,15,13,'#A4B7BE')}
 }
 box(8,44,-18,664,368,18,'#C2C8CD');
 box(95,166,0,518,125,2,'#E2D9C9');
 const rooms=[];
 for(let i=0;i<8;i++){
  const x=115+(i%4)*122,y=i<4?70:298,id=floor*100+i+1;rooms.push({x,y,id});
  box(x,y,0,112,90,3,String(id)===String(room)?'#F1D7B9':'#E2CEB0');
  // Rear walls remain high; front walls are cut low for an unobstructed view.
  box(x,y,3,112,4,i<4?43:16,'#E5E0D5');box(x,y,3,4,90,30,'#E5E0D5');box(x+108,y,3,4,90,20,'#D6D1C6');
  box(x,y+86,3,35,4,12,'#DDD7CB');box(x+72,y+86,3,40,4,12,'#DDD7CB');
  box(x+40,i<4?y+85:y,3,28,4,2,'#927C60');
  furniture(x,y,i);
 }
 box(16,175,0,78,95,3,'#B4C9BB');
 for(let i=0;i<8;i++)box(31,185+i*9,3,45,8,3+i*3,'#D4DCD8');
 box(18,176,3,5,90,35,'#D6DED8');
 // Equipment uses the configured regions; no route is generated.
 const ext=zones.find(z=>z.id==='extinguisher'),alarm=zones.find(z=>z.id==='alarm');
 if(ext){box(ext.x+35,ext.y+6,0,53,28,5,'#D7D4CE');box(ext.x+51,ext.y+10,5,18,18,29,'#E84C48');box(ext.x+54,ext.y+13,34,12,8,6,'#4A535D');box(ext.x+56,ext.y+8,15,8,3,10,'#FAE5D9')}
 if(alarm){box(alarm.x+33,alarm.y+8,0,58,30,6,'#D7D4CE');box(alarm.x+48,alarm.y+13,6,25,20,24,'#DC514A');box(alarm.x+52,alarm.y+10,12,17,3,14,'#FFF3D5')}
 function p(x,y,z=0){const a=x-340,b=y-222;return [W/2+(a*Math.cos(yaw)-b*Math.sin(yaw))*1.06,H/2+(a*Math.sin(yaw)+b*Math.cos(yaw))*.65-z*.9]}
 function polygon(points,fill,stroke){const n=document.createElementNS(NS,'polygon');n.setAttribute('points',points.map(a=>p(...a).join(',')).join(' '));n.setAttribute('fill',fill);n.setAttribute('stroke',stroke);n.setAttribute('stroke-width','.8');svg.appendChild(n)}
 function label(x,y,text,color='#62665F',z=4,size=13){const a=p(x,y,z),n=document.createElementNS(NS,'text');n.setAttribute('x',a[0]);n.setAttribute('y',a[1]);n.setAttribute('text-anchor','middle');n.setAttribute('font-size',size);n.setAttribute('font-family','inherit');n.setAttribute('font-weight','750');n.setAttribute('fill',color);n.textContent=text;svg.appendChild(n)}
 function draw(){
  svg.replaceChildren();stage.querySelectorAll('.sc-zone').forEach(b=>b.remove());
  objects.slice().sort((a,b)=>a.z<0?-1:b.z<0?1:(a.x+a.w/2)*Math.sin(yaw)+(a.y+a.d/2)*Math.cos(yaw)-((b.x+b.w/2)*Math.sin(yaw)+(b.y+b.d/2)*Math.cos(yaw))).forEach(o=>{
   const {x,y,z,w,d,h,color,edge}=o;
   const faces=[[[x,y,z],[x+w,y,z],[x+w,y,z+h],[x,y,z+h]],[[x+w,y,z],[x+w,y+d,z],[x+w,y+d,z+h],[x+w,y,z+h]],[[x+w,y+d,z],[x,y+d,z],[x,y+d,z+h],[x+w,y+d,z+h]],[[x,y+d,z],[x,y,z],[x,y,z+h],[x,y+d,z+h]]];
   faces.forEach((f,i)=>{polygon(f,color,edge);polygon(f,['#00000014','#00000028','#00000020','#00000035'][i],'transparent')});
   polygon([[x,y,z+h],[x+w,y,z+h],[x+w,y+d,z+h],[x,y+d,z+h]],color,edge);
  });
  rooms.forEach(r=>label(r.x+58,r.y+78,String(r.id),String(r.id)===String(room)?'#AF4C20':'#6D665A'));
  label(330,247,'HÀNH LANG','#8C826F',4,14);
  label(55,286,'CẦU THANG','#47785E',2,12);
  if(!interactive)return;
  zones.forEach(zone=>{
   const point=p(zone.x+zone.width/2,zone.y+zone.height/2,zone.id==='extinguisher'||zone.id==='alarm'?22:8);
   const button=document.createElement('button');button.type='button';button.className='sc-zone';button.dataset.zone=zone.id;
   const names={stairs:'Cầu thang',hallway:'Hành lang',extinguisher:'Bình chữa cháy',alarm:'Chuông báo cháy'};
   button.setAttribute('aria-label',names[zone.id]||'Chọn vị trí');button.title=names[zone.id]||'Chọn vị trí';button.disabled=!!feedback;
   button.style.left=(point[0]/W*100)+'%';button.style.top=(point[1]/H*100)+'%';
   button.innerHTML='<span aria-hidden="true">'+({stairs:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 21h6v-6h6V9h6V3M3 15 18 3"/></svg>',hallway:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M3 3v18l6-6h6l6 6V3l-6 6H9ZM9 9v6m6-6v6M3 3l6 6m6 0 6-6"/></svg>',extinguisher:'🧯',alarm:'🔔'}[zone.id]||'⌖')+'</span>';
   if(feedback?.selected===zone.id)button.classList.add(feedback.correct?'correct':'wrong');
   button.addEventListener('click',e=>{e.stopPropagation();if(!moved||e.detail===0)onSelect(zone.id)});stage.appendChild(button);
  });
 }
 stage.addEventListener('pointerdown',e=>{if(e.target.closest('button')){moved=false;return}drag={x:e.clientX,y:e.clientY,yaw};moved=false;stage.setPointerCapture(e.pointerId)});
 stage.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x;if(Math.abs(dx)+Math.abs(e.clientY-drag.y)>7)moved=true;if(moved){yaw=Math.max(-.7,Math.min(.55,drag.yaw+dx*.004));draw()}});
 stage.addEventListener('pointerup',()=>{drag=null});stage.addEventListener('pointercancel',()=>{drag=null;moved=true});
 stage.addEventListener('click',e=>{if(interactive&&!feedback&&!moved&&!e.target.closest('button'))onSelect('unmarked')});
 draw();
};
