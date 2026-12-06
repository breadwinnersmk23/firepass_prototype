/* Browser acceptance/regression tests. Requires Playwright and Edge, no app dependencies. */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const os=require('node:os');
const http=require('node:http');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');
const output=path.join(os.tmpdir(),'firepass-v3-qa');
const KEY='firepass_community_v3';
(async()=>{
 fs.mkdirSync(output,{recursive:true});
 const server=http.createServer((req,res)=>{
  const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname),file=path.resolve(root,'.'+(pathname==='/'?'/index.html':pathname));
  if(!file.startsWith(root+path.sep)){res.writeHead(403);res.end();return}
  fs.readFile(file,(error,data)=>{if(error){res.writeHead(404);res.end();return}res.setHeader('Content-Type',file.endsWith('.js')?'text/javascript; charset=utf-8':file.endsWith('.css')?'text/css; charset=utf-8':file.endsWith('.png')?'image/png':'text/html; charset=utf-8');res.end(data)});
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const url=`http://127.0.0.1:${server.address().port}/`;
 let browser;
 const passes=[];
 try{
  browser=await chromium.launch({headless:true,channel:'msedge'});
  const context=await browser.newContext({viewport:{width:1440,height:1000},timezoneId:'Asia/Bangkok'});
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(url);await page.waitForFunction(()=>typeof FPC==='object');
  const go=async id=>{await page.evaluate(id=>navigate(id),id);assert.equal(await page.locator('.screen.current').getAttribute('id'),id)};
  const data=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),KEY);
  const screen=()=>page.locator('.screen.current');
  const passed=text=>{passes.push(text);console.log('PASS '+text)};
  const initial=await data();assert.equal(initial.announcements.length,3);assert.equal(initial.reports.length,3);passed('three announcement and report samples, script initialization');
  // UI decluttering: normal pages have no repeated demo banners or role-switch controls.
  for(const id of ['ownerAnnouncements','ownerReports','residentAnnouncements','residentReports','residentCommunity','ownerAnnouncementEdit','residentReportForm']){
   await go(id);assert.equal(await screen().locator('.fp3-demo-note').count(),0);assert.ok(!/Chuyển sang .*demo|Không gian thử nghiệm/.test(await screen().innerText()));
  }
  await go('ownerDashboard');assert.equal(await page.locator('#fp3DashboardLinks .fp3-card').count(),2);assert.ok(!(await screen().innerText()).includes('Dữ liệu trên trình duyệt này'));
  assert.deepEqual(await page.locator('#mainNav button').allTextContents(),['Trang chủ','Bảng điều khiển','Tòa nhà','Quản lý thông báo','Tiếp nhận phản ánh']);
  assert.equal(await screen().getByRole('heading',{name:'Quản lý tòa nhà',exact:true}).count(),1);assert.equal(await screen().getByRole('button',{name:/Hồ sơ của tôi/}).count(),0);assert.equal(await page.locator('.account-btn').isVisible(),true);
  assert.equal(await page.locator('#mainNav').getByRole('button',{name:'Cư dân',exact:true}).count(),0);
  await page.locator('#mainNav').getByRole('button',{name:'Tiếp nhận phản ánh',exact:true}).click();assert.equal(await screen().getAttribute('id'),'ownerReports');
  for(const id of ['residentQuick','residentIntro']){if(id==='residentQuick')await page.evaluate(()=>{state.residentSignedAt='demo-complete'});await go(id);assert.equal(await screen().getByRole('button',{name:'Không gian cư dân',exact:true}).count(),0);assert.equal(await screen().getByRole('button',{name:'Thông báo PCCC',exact:true}).count(),0);assert.equal(await screen().getByRole('button',{name:'Báo cáo an toàn',exact:true}).count(),0)}
  await page.evaluate(()=>{state.residentSignedAt=null});await go('residentCommunity');
  assert.deepEqual(await page.locator('#mainNav button').allTextContents(),['Trang chủ','Cư dân','Thông tin an toàn','Trò chơi','Bảng tin tòa nhà','Phản ánh','Tin tức PCCC']);
  await page.locator('#mainNav').getByRole('button',{name:'Phản ánh',exact:true}).click();assert.equal(await screen().getAttribute('id'),'residentSafety');
  await go('landing');assert.equal(await page.locator('#mainNav').getByRole('button',{name:'Hỗ trợ',exact:true}).count(),1);
  passed('requested demo clutter removed, role navigation renamed and public navigation preserved');
  await go('ownerDashboard');await page.locator('#mainNav').getByRole('button',{name:'Trang chủ',exact:true}).click();assert.equal(await screen().getAttribute('id'),'landing');
  await go('residentCommunity');await page.locator('#mainNav').getByRole('button',{name:'Trang chủ',exact:true}).click();assert.equal(await screen().getAttribute('id'),'landing');
  assert.equal(await page.locator('#fp3EmergencyCall').count(),0);

  // Test 1: assistant location/fallback/urgency and clickable navigation.
  await page.locator('#fp3ChatLaunch').click();
  await page.locator('#fp3ChatInput').fill('Bình chữa cháy gần phòng 608 ở đâu?');await page.locator('.fp3-chat-form button').click();
  assert.match(await page.locator('#fp3ChatLog').innerText(),/đối diện phòng 604/);
  await page.locator('#fp3ChatLog').getByRole('button',{name:'Xem trên bản đồ',exact:true}).click();
  assert.equal(await screen().getAttribute('id'),'residentAssistantMap');assert.match(await screen().innerText(),/608/);
  const floorAnswer=await page.evaluate(()=>FPC.assistantReply('Tôi xem sơ đồ tầng 6 ở đâu?'));assert.equal(floorAnswer.floor,6);assert.equal(floorAnswer.room,'');
  const fallback=await page.evaluate(()=>FPC.assistantReply('Bình chữa cháy phòng 999 ở đâu?'));assert.match(fallback.text,/Chưa có dữ liệu/);assert.notEqual(fallback.action,'map');
  assert.equal((await page.evaluate(()=>FPC.assistantReply('Cháy!'))).emergency,true);
  const emergency=await page.evaluate(()=>FPC.assistantReply('Có khói và người mắc kẹt tầng 6'));assert.equal(emergency.emergency,true);assert.equal(emergency.action,'call');
  await page.locator('#fp3ChatLaunch').click();await page.locator('#fp3ChatInput').fill('Có khói và người mắc kẹt');await page.locator('.fp3-chat-form button').click();
  assert.equal(await page.locator('#fp3ChatLog a').last().getAttribute('href'),'tel:114');await page.keyboard.press('Escape');passed('assistant demo location, map CTA, missing data and emergency 114 (no call placed)');
  // General knowledge is curated and sourced; live hazards must still bypass lengthy answers.
  const knowledgeCases=[['Vì sao không dùng thang máy khi có cháy?','elevator'],['Nếu cửa phòng nóng thì làm gì?','hot-door'],['Cách di chuyển khi có khói?','smoke'],['Cách phòng tránh rò rỉ gas?','gas'],['Có nên sạc xe điện qua đêm?','battery'],['Làm sao tránh quá tải ổ cắm?','electric'],['Bảo trì bình chữa cháy như thế nào?','extinguisher-inspection'],['Cách dùng bình chữa cháy?','extinguisher-use'],['Bình CO2 khác bình bột thế nào?','extinguisher-types'],['Gọi 114 cần nói thông tin gì?','call114'],['Cách chuẩn bị lối thoát nạn?','escape-preparation'],['PCCC là gì?','prevention']];
  for(const [question,topic] of knowledgeCases){const reply=await page.evaluate(q=>FPC.assistantReply(q),question);assert.equal(reply.topic,topic,question);assert.ok(reply.source?.url.startsWith('https://'),question);assert.notEqual(reply.action,'map',question);assert.ok(!reply.emergency,question)}
  for(const q of ['Tôi đang thấy khói ở tầng 6','Cháy nhà rồi cứu tôi','Nhà tôi có mùi gas','Làm gì khi tôi đang mắc kẹt?']){assert.equal((await page.evaluate(q=>FPC.assistantReply(q),q)).emergency,true,q)}
  const unknown=await page.evaluate(()=>FPC.assistantReply('Quy chuẩn thiết kế kho hóa chất XYZ cần độ dày tường bao nhiêu?'));assert.match(unknown.text,/Chưa có câu trả lời/);assert.ok(!unknown.source);
  await page.evaluate(()=>FPC.ask('Có nên sạc xe điện qua đêm?'));const sourceLink=page.locator('#fp3ChatLog .fp3-source').last();assert.match(await sourceLink.getAttribute('href'),/bocongan.gov.vn/);assert.equal(await sourceLink.getAttribute('target'),'_blank');await page.keyboard.press('Escape');
  passed('12 curated PCCC topics with official sources, live emergency priority and honest unknown fallback');
  // Test 2: owner publishes, resident sees, read receipt, RSVP, edit, draft, target, withdrawal.
  await go('ownerDashboard');await page.locator('#fp3DashboardLinks').getByRole('button',{name:'Quản lý thông báo',exact:true}).click();
  await screen().getByRole('button',{name:'+ Tạo thông báo',exact:true}).click();
  await page.locator('#fp3AnnTitle').fill('Tập huấn kiểm thử V3');await page.locator('#fp3AnnBody').fill('Nội dung lịch tập huấn được nhập từ giao diện.');await page.locator('#fp3AnnDate').fill('2026-12-20T14:00');await page.locator('#fp3AnnLocation').fill('Sảnh tầng 1');
  await screen().getByRole('button',{name:'Đăng thông báo',exact:true}).click();
  let a=(await data()).announcements.find(x=>x.title==='Tập huấn kiểm thử V3');assert.equal(a.status,'published');
  await page.locator('.brand').click();await page.locator('.role-card').filter({hasText:'Cư dân tòa nhà'}).click();await page.locator('#mainNav').getByRole('button',{name:'Bảng tin tòa nhà',exact:true}).click();
  const card=screen().locator('.fp3-card').filter({has:page.getByRole('heading',{name:'Tập huấn kiểm thử V3',exact:true})});await card.getByRole('button',{name:'Xem chi tiết',exact:true}).click();
  assert.equal((await data()).announcements.find(x=>x.id===a.id).views.length,1);
  await screen().getByRole('button',{name:'Sẽ tham gia',exact:true}).click();assert.equal(Object.values((await data()).announcements.find(x=>x.id===a.id).rsvps)[0],'yes');assert.equal(await page.locator('#fp3ParticipationDialog').isVisible(),true);assert.equal(await page.locator('#fp3ParticipationTitle').innerText(),'Đã xác nhận tham gia');assert.ok(!(await screen().innerText()).includes('Đã xác nhận tham gia.'));await page.locator('#fp3ParticipationDialog').getByRole('button',{name:'Đã hiểu'}).click();assert.equal(await page.locator('#fp3ParticipationDialog').isVisible(),false);await screen().getByRole('button',{name:'Sẽ tham gia',exact:true}).click();await page.keyboard.press('Escape');assert.equal(await page.locator('#fp3ParticipationDialog').isVisible(),false);await page.reload();await page.evaluate(id=>FPC.openAnnouncement(id,false),a.id);assert.equal(await screen().getByRole('button',{name:'Sẽ tham gia',exact:true}).getAttribute('aria-pressed'),'true');assert.equal(await page.locator('#fp3ParticipationDialog[open]').count(),0);
  await page.evaluate(id=>FPC.openAnnouncement(id,false),a.id);assert.equal((await data()).announcements.find(x=>x.id===a.id).views.length,1);
  await page.evaluate(id=>FPC.openAnnouncement(id,true),a.id);assert.match(await screen().innerText(),/1\/24 cư dân đã mở/);
  await screen().getByRole('button',{name:'Chỉnh sửa',exact:true}).click();await page.locator('#fp3AnnLocation').fill('Sảnh tầng 2');await screen().getByRole('button',{name:'Đăng thông báo',exact:true}).click();assert.equal((await data()).announcements.find(x=>x.id===a.id).location,'Sảnh tầng 2');
  await screen().getByRole('button',{name:'+ Tạo thông báo',exact:true}).click();await page.locator('#fp3AnnTitle').fill('Bản nháp thử');await screen().getByRole('button',{name:'Lưu bản nháp',exact:true}).click();
  assert.equal((await data()).announcements.find(x=>x.title==='Bản nháp thử').status,'draft');await go('residentAnnouncements');assert.ok(!(await screen().innerText()).includes('Bản nháp thử'));
  await page.evaluate(()=>FPC.editAnnouncement(''));await page.locator('#fp3AnnTitle').fill('Chỉ phòng 608');await page.locator('#fp3AnnBody').fill('Nội dung dành riêng phòng 608');await page.locator('#fp3AnnAudience').selectOption('room');await page.locator('#fp3AnnTargets').fill('608');await screen().getByRole('button',{name:'Đăng thông báo',exact:true}).click();
  await go('residentAnnouncements');assert.ok(!(await screen().innerText()).includes('Chỉ phòng 608'));
  await page.evaluate(()=>{state.resident.room='608';persist();navigate('residentAnnouncements')});assert.match(await screen().innerText(),/Chỉ phòng 608/);assert.match(await screen().innerText(),/Lịch kiểm tra thiết bị PCCC tầng 6/);
  await page.evaluate(()=>{state.resident.room='403';persist();navigate('residentAnnouncements')});assert.ok(!(await screen().innerText()).includes('Lịch kiểm tra thiết bị PCCC tầng 6'));
  page.once('dialog',dialog=>dialog.accept());await page.evaluate(id=>FPC.withdrawAnnouncement(id),a.id);await go('residentAnnouncements');assert.ok(!(await screen().innerText()).includes('Tập huấn kiểm thử V3'));
  passed('announcement publish/read receipt/RSVP/edit/draft/room and floor targeting/withdrawal');
  // Test 3: image upload, resident submission, owner status and response, resident visibility.
  await go('residentReportForm');await page.locator('#fp3ReportLocation').fill('Hành lang tầng 4, gần phòng 403');await page.locator('#fp3ReportDescription').fill('Lối thoát hiểm bị cản trở — phản ánh kiểm thử.');
  await page.locator('#fp3ReportImage').setInputFiles({name:'anh-demo.png',mimeType:'image/png',buffer:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+j2HkAAAAASUVORK5CYII=','base64')});
  await page.locator('#fp3ReportSubmit').click();await page.waitForFunction(()=>state.screen==='residentReportDetail');
  const r=(await data()).reports.find(x=>x.id==='FP-RPT-004');assert.ok(r);assert.equal(r.status,'Mới tiếp nhận');assert.equal(r.private,true);assert.match(r.attachment.data,/^data:image\/png;base64,/);assert.equal(await screen().locator('.fp3-image').count(),1);
  await page.evaluate(()=>FPC.openReport('FP-RPT-004',true));await page.locator('#fp3ReportStatus').selectOption('Đang xử lý');await page.locator('#fp3ReportResponse').fill('Ban quản lý đang dọn vật cản (demo).');await screen().getByRole('button',{name:'Lưu phản hồi và trạng thái'}).click();
  await page.evaluate(()=>FPC.openReport('FP-RPT-004',false));assert.match(await screen().innerText(),/Đang xử lý/);assert.match(await screen().innerText(),/đang dọn vật cản/);
  await page.evaluate(()=>{state.resident.room='608';persist();navigate('residentReports')});assert.ok(!(await screen().innerText()).includes('FP-RPT-004'));
  await page.evaluate(()=>{state.resident.room='403';persist()});await page.reload();await go('residentReports');assert.match(await screen().innerText(),/FP-RPT-004/);assert.equal((await data()).reports.find(x=>x.id==='FP-RPT-004').status,'Đang xử lý');
  passed('report ID/image persistence, owner response, resident status and sender isolation');
  // Official route and tel: link are checked without contacting emergency services.
  await go('residentSafety');await screen().getByRole('button',{name:'Xem kênh phản ánh chính thức'}).click();assert.equal(await screen().getByRole('link',{name:/Xem hướng dẫn chính thức/}).count(),1);assert.equal(await screen().getByRole('link',{name:/Tải cho/}).count(),2);assert.match(await screen().innerText(),/chưa tích hợp API/);assert.equal(await screen().getByRole('link',{name:'Gọi 114',exact:true}).getAttribute('href'),'tel:114');passed('official links, independent access and emergency dial intent (no call placed)');
  // Test 6: existing owner setup, signature, dashboard, resident modules, quiz and archive.
  await go('ownerProfile');await page.locator('#buildingName').fill('Sunrise Apartment');await screen().getByRole('button',{name:'Tiếp tục →',exact:true}).click();assert.equal(await screen().getAttribute('id'),'ownerDocs');
  await screen().getByRole('button',{name:/Tôi cần hỗ trợ/}).click();await page.locator('#supportModal').getByRole('button',{name:'Gửi báo lỗi →'}).click();await screen().getByRole('button',{name:'Tiếp tục →',exact:true}).click();await screen().getByRole('button',{name:'Xem hợp đồng đầy đủ →',exact:true}).click();
  await page.locator('#ownerAgreementSingle').check();await page.locator('#contractPayBtn').click();await page.locator('#payBtn').click();await page.locator('#payBtn').click();
  const sign=async()=>{const canvas=page.locator('#signaturePad'),box=await canvas.boundingBox();await page.mouse.move(box.x+30,box.y+45);await page.mouse.down();await page.mouse.move(box.x+100,box.y+75,{steps:8});await page.mouse.move(box.x+155,box.y+35,{steps:8});await page.mouse.up();await page.locator('#signatureModal').getByRole('button',{name:'Chèn vào tài liệu →'}).click()};
  await screen().getByRole('button',{name:'✍ Ký tên ở đây',exact:true}).click();await sign();await page.locator('#ownerSignFinishBtn').click();assert.equal(await screen().getAttribute('id'),'ownerActivation');await screen().getByRole('button',{name:'Đi đến Dashboard →'}).click();assert.equal(await page.locator('#residentRows tr').count(),5);
  await go('residentStart');await page.locator('#residentRoom').selectOption('608');await screen().getByRole('button',{name:'Bắt đầu FirePass →'}).click();await screen().getByRole('button',{name:'Bắt đầu phần 1 →'}).click();
  assert.equal(await page.locator('#residentFloorMap .sc-model-stage').count(),1);assert.equal(await page.locator('#residentFloorMap .sc-zone').count(),4);assert.equal(await page.locator('#residentFloorMap path[marker-end]').count(),0);
  const learningBefore=await page.evaluate(()=>JSON.stringify({micro:state.microComplete,challenge:state.safetyChallenge}));await page.locator('#residentFloorMap [data-zone="alarm"]').click();assert.match(await page.locator('#mapNearby').innerText(),/Chuông báo cháy/);assert.equal(await page.evaluate(()=>JSON.stringify({micro:state.microComplete,challenge:state.safetyChallenge})),learningBefore);
  await page.locator('#residentFloorTabs').getByRole('button',{name:'Tầng 4',exact:true}).click();assert.match(await page.locator('#residentFloorMap svg[role="img"]').getAttribute('aria-label'),/tầng 3D/);assert.match(await page.locator('#resRoomSentence').innerText(),/tầng 6/);await page.locator('#residentFloorTabs').getByRole('button',{name:'Tầng 6',exact:true}).click();
  for(let i=0;i<3;i++){await screen().getByRole('button',{name:`Kiểm tra phần ${i+1} →`,exact:true}).click();await page.locator('#microQuizContent .quiz-option').first().click();await page.locator('#microNext').click()}
  assert.equal(await screen().getAttribute('id'),'residentMilestone');await screen().getByRole('button',{name:'Bắt đầu Safety Challenge →'}).click();
  assert.equal(await screen().getAttribute('id'),'residentChallenge');await page.locator('#residentChallenge .sc-zone[data-zone="stairs"]').click();await page.locator('#scNext').click();await page.locator('#residentChallenge .sc-zone[data-zone="extinguisher"]').click();await page.locator('#scNext').click();await page.locator('#residentChallenge .sc-zone[data-zone="alarm"]').click();await page.locator('#scNext').click();await page.locator('[data-sc-select="stairs-safe"]').click();await page.locator('#scNext').click();await page.locator('#scContinue').click();await page.locator('#residentConsentOne').check();await screen().getByRole('button',{name:'✍ Ký tên ở đây',exact:true}).click();await sign();await page.locator('#residentConfirmBtn').click();await screen().getByRole('button',{name:'Xác nhận →',exact:true}).click();assert.equal(await screen().getAttribute('id'),'residentDone');
  await screen().getByRole('button',{name:'Xem Hồ sơ cư dân →'}).click();await screen().getByRole('button',{name:'Xem lại →',exact:true}).first().click();assert.equal(await screen().getAttribute('id'),'residentAcknowledgementView');
  const signature=await page.evaluate(()=>state.residentAcknowledgementSnapshot.signature);await go('residentCommunity');await page.locator('.account-btn').click();assert.equal(await page.locator('.account-tabs .active').getAttribute('data-role'),'resident');await go('residentCommunity');await screen().getByRole('button',{name:'Xem lại thông tin',exact:true}).click();await screen().getByRole('button',{name:/Lối thoát của tôi/}).click();assert.equal(await screen().getByRole('button',{name:'Kiểm tra phần 1 →',exact:true}).isVisible(),false);assert.equal(await page.evaluate(()=>state.residentAcknowledgementSnapshot.signature),signature);
  passed('existing owner setup/payment/signature/dashboard and resident modules/quizzes/acknowledgement/review preserved');
  // Chat uses textContent; announcement text is escaped.
  await page.evaluate(()=>FPC.ask('<img src=x onerror=alert(1)>'));assert.equal(await page.locator('#fp3ChatLog img').count(),0);await page.keyboard.press('Escape');
  await go('ownerDashboard');await page.screenshot({path:path.join(output,'owner-desktop.png'),fullPage:true});
  // All new routes with appropriate selected details and viewports; no horizontal overflow.
  const routes=['ownerDashboard','ownerAnnouncements','ownerAnnouncementEdit','ownerReports','residentCommunity','residentMap','residentGames','residentAnnouncements','residentSafety','residentReportForm','residentReports','residentOfficial'];
  for(const width of [1440,1280,1200,1181,1180,1024,768,390,360]){
   await page.setViewportSize({width,height:900});
   for(const id of routes){await go(id);assert.equal(await page.locator('.chip-demo').count(),0);assert.equal(await screen().locator('.notice.amber').count(),0);assert.ok(!/\bdemo\b/i.test(await screen().innerText()),'demo label '+id);if(width>=1181){assert.ok((await page.locator('.account-btn').boundingBox()).height<=44,'compact profile '+width);if(id.startsWith('resident'))assert.ok((await page.locator('#fp3Bell').boundingBox()).height<=44,'compact bell '+width)}const dimensions=await page.evaluate(()=>({scroll:document.documentElement.scrollWidth,width:innerWidth}));assert.ok(dimensions.scroll<=dimensions.width+1,`${id} overflow at ${width}: ${dimensions.scroll}`)}
   await go('residentCommunity');if(width>=981){const bottoms=await page.locator('.fp3-resident-hub>.fp3-card>.btn').evaluateAll(nodes=>nodes.map(n=>n.getBoundingClientRect().bottom));assert.ok(Math.max(...bottoms)-Math.min(...bottoms)<1,'hub buttons aligned '+width)}await page.locator('#fp3ChatLaunch').click();const popup=await page.locator('#fp3Chat').boundingBox(),chatButton=await page.locator('#fp3ChatLaunch').boundingBox();assert.ok(popup.y>=0);assert.ok(popup.y+popup.height<=chatButton.y, 'Chat must not cover its launcher');await page.keyboard.press('Escape');
   if(width===1440){await go('ownerDashboard');assert.equal(await page.locator('#mainNav button').first().evaluate(e=>getComputedStyle(e).fontSize),'14px')}
   if(width===390){await go('residentCommunity');await page.waitForTimeout(250);await page.locator('#toast').evaluate(e=>e.classList.remove('show'));await page.screenshot({path:path.join(output,'resident-mobile.png'),fullPage:true});await page.locator('#mobileNavToggle').click();assert.equal(await page.locator('#mainNav').isVisible(),true);await page.locator('#mainNav').getByRole('button',{name:'Bảng tin tòa nhà',exact:true}).click();await page.locator('#fp3Bell').click();assert.equal(await screen().getAttribute('id'),'residentAnnouncements');await page.locator('#fp3ChatLaunch').click();await page.screenshot({path:path.join(output,'chat-mobile.png'),fullPage:true});await page.keyboard.press('Escape')}
  }
  assert.equal(errors.length,0,errors.join('\n'));passed('desktop/tablet/mobile layouts 1440/1024/768/390/360, hamburger/bell/chat and zero JS errors');
  const offline=await browser.newContext(),offlinePage=await offline.newPage();await offlinePage.goto('file:///'+path.join(root,'index.html').replaceAll('\\','/'));await offlinePage.waitForFunction(()=>typeof FPC==='object');await offline.setOffline(true);await offlinePage.evaluate(()=>navigate('residentSafety'));assert.equal(await offlinePage.locator('.screen.current').getAttribute('id'),'residentSafety');await offline.close();passed('direct file opening and offline local features');
  const blocked=await browser.newContext();await blocked.addInitScript(()=>{const original=Storage.prototype.setItem;Storage.prototype.setItem=function(key,value){if(key==='firepass_community_v3')throw new DOMException('Quota exceeded','QuotaExceededError');return original.call(this,key,value)}});const blockedPage=await blocked.newPage();await blockedPage.goto(url);await blockedPage.waitForFunction(()=>typeof FPC==='object');await blockedPage.evaluate(()=>navigate('ownerAnnouncements'));assert.match(await blockedPage.locator('.screen.current').innerText(),/Không thể lưu/);await blocked.close();passed('blocked storage is reported instead of claiming saved');
  console.log(JSON.stringify({passed:passes.length,screenshots:output,errors},null,2));
 }finally{if(browser)await browser.close();await new Promise(resolve=>server.close(resolve))}
})().catch(error=>{console.error(error);process.exitCode=1});