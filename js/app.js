/* IronPulse Fitness Club — site logic */
"use strict";
const $=(s,c=document)=>c.querySelector(s), $$=(s,c=document)=>[...c.querySelectorAll(s)];
document.addEventListener("DOMContentLoaded",()=>{
  const y=$("#year"); if(y) y.textContent=new Date().getFullYear();
  const burger=$("#burger"), nav=$("#nav");
  if(burger&&nav){
    burger.addEventListener("click",()=>{
      const open=nav.classList.toggle("open");
      burger.classList.toggle("open",open);
      burger.setAttribute("aria-expanded",open);
      burger.setAttribute("aria-label",open?"Close menu":"Open menu");
    });
    $$("a",nav).forEach(a=>a.addEventListener("click",()=>{nav.classList.remove("open");burger.classList.remove("open");burger.setAttribute("aria-expanded","false");}));
  }
  const header=$("#header");
  addEventListener("scroll",()=>header&&header.classList.toggle("scrolled",scrollY>10),{passive:true});
});
