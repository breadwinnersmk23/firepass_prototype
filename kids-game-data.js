/* Replace these demonstration illustrations with checked building photos later.
   Recognition only: no equipment operation or emergency procedure is taught. */
window.FIREPASS_KIDS_GAME={
 title:'Bé tìm đúng biển báo an toàn',
 subtitle:'Cùng bé nhận biết những hình ảnh an toàn quen thuộc trong tòa nhà.',
 images:{
  exit:{src:'assets/kids-game/exit-sign.png',alt:'Biển EXIT màu xanh có hình người đi qua cửa',placeholder:true},
  extinguisher:{src:'assets/kids-game/extinguisher.png',alt:'Bình chữa cháy màu đỏ có tay cầm và vòi màu đen',placeholder:true},
  bell:{src:'assets/kids-game/fire-alarm-bell.png',alt:'Chuông báo cháy hình tròn màu đỏ gắn trên đế',placeholder:true}
 },
 questions:[
  {id:'find-exit',prompt:'Đâu là biển chỉ dẫn lối thoát hiểm?',options:['exit','extinguisher','bell'],correct:'exit'},
  {id:'find-extinguisher',prompt:'Đâu là bình chữa cháy?',options:['bell','exit','extinguisher'],correct:'extinguisher'},
  {id:'find-alarm',prompt:'Đâu là chuông báo cháy?',options:['extinguisher','bell','exit'],correct:'bell'}
 ]
};
