/* Safety Challenge content/configuration only. No UI or persistence here.
   Every floor below is an UNVERIFIED DEMO, matching demoLocations/renderMap.
   A real building requires its own verified layout and a matching map adapter. */
window.FIREPASS_CHALLENGE_DATA={
 schemaVersion:1,
 datasets:[{
  id:'sunrise-demo',revision:'sunrise-v1',building:'Sunrise Apartment',demo:true,layoutVerified:false,mapAdapter:'legacy-demo-map',floors:[3,4,5,6],roomSuffixes:[1,2,3,4,5,6,7,8],viewBox:{width:680,height:445},
  zones:[
   {id:'stairs',letter:'A',x:16,y:175,width:78,height:95},
   {id:'hallway',letter:'B',x:280,y:181,width:120,height:81},
   {id:'extinguisher',letter:'C',x:525,y:177,width:126,height:52},
   {id:'alarm',letter:'D',x:525,y:237,width:126,height:50}
  ],
  challenges:[
   {id:'exit',kind:'map',title:'Tìm lối thoát hiểm',prompt:'Quan sát phòng của bạn và các ký hiệu. Nhấn vào vị trí cầu thang thoát nạn trên sơ đồ mẫu.',targets:['stairs'],review:'Sơ đồ mẫu đặt Cầu thang A ở cuối hành lang bên trái. Đây là dữ liệu minh họa, không xác nhận lối thoát thực tế.',correct:'Bạn đã nhận ra Cầu thang A trên sơ đồ mẫu.',wrong:'Vị trí này không phải cầu thang thoát nạn trên sơ đồ mẫu. Hãy tìm ký hiệu cầu thang và thử lại.'},
   {id:'equipment',kind:'map',title:'Nhớ vị trí thiết bị PCCC',prompt:'Tìm lần lượt bình chữa cháy và chuông báo cháy trên sơ đồ mẫu.',targets:['extinguisher','alarm'],targetLabels:['bình chữa cháy','chuông báo cháy'],review:'Trong sơ đồ mẫu, bình chữa cháy ở bên phải hành lang, đối diện phòng {floor}04; chuông báo cháy nằm phía dưới bình. Vị trí chưa được xác minh tại công trình.',correct:'Đúng vị trí thiết bị trong sơ đồ mẫu.',wrong:'Chưa đúng thiết bị đang cần tìm. Quan sát biểu tượng bình chữa cháy hoặc chuông báo cháy rồi thử lại.'},
   {id:'scenario',kind:'choice',title:'Chọn hành động phù hợp',prompt:'Tình huống giả định: trong bài học thoát nạn khi có cháy ở chung cư, phương án di chuyển nào phù hợp khi tuyến đi còn an toàn?',review:'Hướng dẫn của Bộ Công an yêu cầu đi theo biển chỉ dẫn tới cầu thang thoát nạn, không dùng thang máy và không chen lấn. Đây là câu hỏi học tập, không phải đánh giá hiện trường.',contentStatus:'source-checked',source:{title:'Bộ Công an · Hướng dẫn xác định đường và lối thoát nạn',url:'https://bocongan.gov.vn/chinh-sach-phap-luat/chi-tiet-cau-hoi/c6bbdb1f-6a1c-49d5-9e5d-36b901a16885',checkedAt:'2026-12-06'},
    options:[
     {id:'lift',label:'Đi thang máy để xuống nhanh hơn.'},
     {id:'stairs-safe',label:'Theo biển chỉ dẫn đến cầu thang thoát nạn khi tuyến đi an toàn.'},
     {id:'push',label:'Chen lấn để vượt lên trước những người khác.'}
    ],correctOption:'stairs-safe',correct:'Đúng. Hướng dẫn dùng cầu thang thoát nạn, không dùng thang máy và không chen lấn.',wrong:'Chưa phù hợp. Bộ Công an khuyến cáo không dùng thang máy và không chen lấn khi thoát nạn.'}
  ]
 }]
};