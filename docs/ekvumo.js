const {entries,words}=JSON.parse(document.getElementById('demos').textContent);
const tabs=Array.from(document.querySelectorAll('[role=tab]'));
const scene=document.getElementById('scene'),panel=document.getElementById('stage'),caption=document.getElementById('caption'),mode=document.getElementById('mode');
let current=0,stopped=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function display(index){
 current=index;
 const data=entries[index];
 tabs.forEach((tab,i)=>{
   tab.setAttribute('aria-selected',String(index===i));
   tab.tabIndex=i===index?0:-1;
 });
 scene.alt=data.alt;
 scene.src=stopped?data.poster:data.gif;
 panel.setAttribute('aria-labelledby',tabs[index].id);
 mode.title=stopped?words.play:words.stop;
 mode.setAttribute('aria-label',mode.title);
 mode.innerHTML=stopped?words.playIcon:words.stopIcon;
 caption.innerHTML=data.text;
}
tabs.forEach((tab,i)=>{
 tab.addEventListener('click',()=>display(i));
 tab.addEventListener('keydown',e=>{
   const n=tabs.length;
   let next={ArrowLeft:(current+n-1)%n,ArrowRight:(current+1)%n,Home:0,End:n-1}[e.key];
   if(next!==undefined){e.preventDefault();tabs[next].focus();display(next)}
 });
});
mode.addEventListener('click',()=>{stopped=!stopped;display(current)});
display(0);
