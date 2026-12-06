/* Presentation-only cleanup requested for the classroom walkthrough.
   Stored records, demo flags, dataset IDs and validation rules stay unchanged. */
(() => {
 'use strict';
 function clean(root){
  if(root.nodeType!==Node.ELEMENT_NODE&&root.nodeType!==Node.TEXT_NODE)return;
  if(root.nodeType===Node.ELEMENT_NODE){
   if(root.matches('script,style,input,textarea'))return;
   const banners=[...(root.matches('.notice.amber')?[root]:[]),...root.querySelectorAll('.notice.amber')];
   for(const banner of banners){
    if(banner.querySelector('button,a,input,select')){banner.classList.remove('amber');banner.classList.add('blue')}
    else banner.remove();
   }
  }
  const nodes=[];
  if(root.nodeType===Node.TEXT_NODE)nodes.push(root);
  else{const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);while(walker.nextNode())nodes.push(walker.currentNode)}
  for(const node of nodes){
   if(node.parentElement?.closest('script,style,input,textarea'))continue;
   if(!/\bdemo\b/i.test(node.data))continue;
   const text=node.data.replace(/\s*\((?:dữ liệu\s+)?demo\)/giu,'')
    .replace(/\b(?:trong\s+)?(?:bản\s+)?demo(?:\s+v\d+(?:\.\d+)*)?\b/giu,'')
    .replace(/\(\s*\)/g,'').replace(/\s+([.,;:])/g,'$1').replace(/^\s*[·•—–-]\s*|\s*[·•—–-]\s*$/g,'').replace(/ {2,}/g,' ');
   if(text!==node.data)node.data=text;
  }
 }
 clean(document.body);
 new MutationObserver(records=>{
  for(const record of records){
   if(record.type==='characterData')clean(record.target);
   else for(const node of record.addedNodes)clean(node);
  }
 }).observe(document.body,{childList:true,subtree:true,characterData:true});
})();
