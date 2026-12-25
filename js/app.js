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

/* ---- Shared data layer (main site + admin.html) ---- */
const IP=(()=>{
  const DEFAULTS={
    settings:{name:"IronPulse Fitness Club",phone:"+880 1712-345678",email:"hello@ironpulsefitness.club",
      address:"Level 4, House 12, Road 5, Dhanmondi, Dhaka 1205",
      hours:"Sat–Thu 6:00 AM – 10:00 PM · Friday 8:00 AM – 8:00 PM",
      announcement:"🎉 This month: NO joining fee + 1 free personal-training session with every Pro plan!"},
    plans:[
      {id:"p1",name:"Starter",monthly:1500,yearly:15000,popular:false,features:["Full gym floor access","Locker & shower","1 group class / week","Fitness assessment"]},
      {id:"p2",name:"Pro",monthly:2500,yearly:25000,popular:true,features:["Everything in Starter","Unlimited group classes","Steam room access","Monthly body-composition scan","1 personal-training session / month"]},
      {id:"p3",name:"Elite",monthly:4000,yearly:40000,popular:false,features:["Everything in Pro","8 personal-training sessions / month","Custom meal plan","Guest pass every month","Priority class booking"]}
    ],
    classes:[
      {id:"c1",name:"Sunrise HIIT",day:"Saturday",time:"7:00 AM",category:"HIIT",trainer:"Tanvir Hasan",intensity:"High"},
      {id:"c2",name:"Power Strength",day:"Saturday",time:"6:00 PM",category:"Strength",trainer:"Arif Rahman",intensity:"High"},
      {id:"c3",name:"Morning Yoga Flow",day:"Sunday",time:"7:30 AM",category:"Yoga",trainer:"Nadia Karim",intensity:"Low"},
      {id:"c4",name:"Spin & Burn",day:"Sunday",time:"6:30 PM",category:"Cardio",trainer:"Sharmin Akter",intensity:"Medium"},
      {id:"c5",name:"Boxing Fundamentals",day:"Monday",time:"7:00 PM",category:"Boxing",trainer:"Tanvir Hasan",intensity:"High"},
      {id:"c6",name:"Core & Mobility",day:"Monday",time:"8:00 AM",category:"Yoga",trainer:"Nadia Karim",intensity:"Low"},
      {id:"c7",name:"Zumba Party",day:"Tuesday",time:"6:00 PM",category:"Dance",trainer:"Sharmin Akter",intensity:"Medium"},
      {id:"c8",name:"Deadlift Club",day:"Tuesday",time:"7:30 PM",category:"Strength",trainer:"Arif Rahman",intensity:"High"},
      {id:"c9",name:"Ladies-Only Strength",day:"Wednesday",time:"11:00 AM",category:"Strength",trainer:"Sharmin Akter",intensity:"Medium"},
      {id:"c10",name:"Cross Training WOD",day:"Wednesday",time:"7:00 PM",category:"HIIT",trainer:"Tanvir Hasan",intensity:"High"},
      {id:"c11",name:"Evening Yoga & Breathwork",day:"Thursday",time:"7:00 PM",category:"Yoga",trainer:"Nadia Karim",intensity:"Low"},
      {id:"c12",name:"Weekend Warrior Circuit",day:"Friday",time:"10:00 AM",category:"Cardio",trainer:"Arif Rahman",intensity:"Medium"}
    ],
    trainers:[
      {id:"t1",name:"Arif Rahman",role:"Head Coach · Strength",exp:11,rating:4.9,bio:"National-level powerlifting coach. Builds raw strength safely, one progressive week at a time."},
      {id:"t2",name:"Nadia Karim",role:"Yoga & Mobility",exp:8,rating:5.0,bio:"RYT-500 yoga teacher specialising in posture, back-pain relief and mindful breathing."},
      {id:"t3",name:"Tanvir Hasan",role:"HIIT & Boxing",exp:7,rating:4.8,bio:"Former amateur boxer. Fast, fun, high-energy sessions that torch calories and build confidence."},
      {id:"t4",name:"Sharmin Akter",role:"Nutrition & Zumba",exp:6,rating:4.9,bio:"Certified nutrition coach and Zumba instructor — sustainable food habits, zero crash diets."}
    ],
    bookings:[],messages:[],newsletter:[]
  };
  const load=(k)=>{try{const v=JSON.parse(localStorage.getItem("ironpulse_"+k));return v??structuredClone(DEFAULTS[k]);}catch{return structuredClone(DEFAULTS[k]);}};
  const save=(k,v)=>localStorage.setItem("ironpulse_"+k,JSON.stringify(v));
  const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const money=n=>"৳"+Number(n||0).toLocaleString("en-IN");
  const uid=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  return{DEFAULTS,load,save,esc,money,uid};
})();
window.IP=IP;

document.addEventListener("DOMContentLoaded",()=>{
  const s=IP.load("settings");
  $$("[data-setting]").forEach(el=>{const k=el.dataset.setting;if(s[k])el.textContent=s[k];});
  $$("[data-setting-href]").forEach(el=>{const k=el.dataset.settingHref;if(s[k])el.href=(k==="phone"?"tel:":"mailto:")+s[k].replace(/\s/g,"");});
  const ann=$("#announce");
  if(ann&&s.announcement){ann.textContent=s.announcement;ann.hidden=false;}
  const track=$("#tickerTrack");
  if(track){const items=["STRENGTH","HIIT","YOGA","BOXING","ZUMBA","SPIN","CROSS TRAINING","NUTRITION"];
    const seq=items.map(i=>`<span>${i} <b>✦</b></span>`).join("");
    track.innerHTML=seq+seq;}
  /* Animated counters */
  const counters=$$("[data-count]");
  if(counters.length&&"IntersectionObserver"in window){
    const io=new IntersectionObserver(es=>es.forEach(e=>{
      if(!e.isIntersecting)return;io.unobserve(e.target);
      const end=+e.target.dataset.count,t0=performance.now();
      const step=t=>{const p=Math.min((t-t0)/1400,1);e.target.textContent=Math.round(end*(1-Math.pow(1-p,3))).toLocaleString("en-IN");if(p<1)requestAnimationFrame(step);};
      requestAnimationFrame(step);
    }),{threshold:.4});
    counters.forEach(c=>io.observe(c));
  } else counters.forEach(c=>c.textContent=(+c.dataset.count).toLocaleString("en-IN"));
});
