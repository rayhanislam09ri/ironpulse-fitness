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

document.addEventListener("DOMContentLoaded",()=>{
  /* ---- Membership plans with monthly/yearly toggle ---- */
  const grid=$("#plansGrid"); let billing="monthly";
  function renderPlans(){
    if(!grid)return;
    const plans=IP.load("plans");
    grid.innerHTML=plans.map(p=>{
      const price=billing==="monthly"?p.monthly:p.yearly;
      const per=billing==="monthly"?"per month, cancel anytime":
        `per year · only ${IP.money(Math.round(p.yearly/12))}/month — 2 months free`;
      return `<article class="plan-card reveal in ${p.popular?"popular":""}">
        ${p.popular?'<span class="pop-badge">MOST POPULAR</span>':""}
        <p class="plan-name">${IP.esc(p.name)}</p>
        <p class="plan-price">${IP.money(price)}<small>/${billing==="monthly"?"mo":"yr"}</small></p>
        <p class="plan-per">${per}</p>
        <ul class="plan-feats">${(p.features||[]).map(f=>`<li>${IP.esc(f)}</li>`).join("")}</ul>
        <a class="btn ${p.popular?"btn-lime":"btn-ghost"}" href="#trial" data-plan="${IP.esc(p.name)}">Start with ${IP.esc(p.name)}</a>
      </article>`;}).join("");
    $$("[data-plan]",grid).forEach(a=>a.addEventListener("click",()=>{
      const sel=$("#trialGoal"); if(sel)sel.value="Membership — "+a.dataset.plan;
    }));
  }
  const bm=$("#btMonthly"),by=$("#btYearly");
  function setBilling(b){billing=b;
    bm?.classList.toggle("active",b==="monthly");by?.classList.toggle("active",b==="yearly");
    bm?.setAttribute("aria-pressed",b==="monthly");by?.setAttribute("aria-pressed",b==="yearly");
    renderPlans();}
  bm?.addEventListener("click",()=>setBilling("monthly"));
  by?.addEventListener("click",()=>setBilling("yearly"));
  renderPlans();

  /* ---- Class schedule: day/category filter + search ---- */
  const cGrid=$("#classesGrid"); if(!cGrid)return;
  const days=["All","Saturday","Sunday","Monday","Tuesday","Wednesday","Thursday","Friday"];
  const todayName=new Date().toLocaleDateString("en-US",{weekday:"long"});
  let fDay="All",fCat="All",query="";
  const dayChips=$("#dayChips"),catChips=$("#catChips");
  function chips(el,items,current,fn){
    el.innerHTML=items.map(i=>`<button class="chip ${i===current?"active":""}" data-v="${IP.esc(i)}" aria-pressed="${i===current}">${i==="All"?"All":IP.esc(i)}${i===todayName?" · Today":""}</button>`).join("");
    $$(".chip",el).forEach(c=>c.addEventListener("click",()=>fn(c.dataset.v)));
  }
  function renderClasses(){
    const all=IP.load("classes");
    const cats=["All",...new Set(all.map(c=>c.category))];
    chips(dayChips,days,fDay,v=>{fDay=v;renderClasses();});
    chips(catChips,cats,fCat,v=>{fCat=v;renderClasses();});
    const list=all.filter(c=>(fDay==="All"||c.day===fDay)&&(fCat==="All"||c.category===fCat)&&
      (c.name+" "+c.trainer+" "+c.category).toLowerCase().includes(query));
    cGrid.innerHTML=list.map(c=>`<article class="class-card">
      <div class="class-top"><span class="class-cat" data-cat="${IP.esc(c.category)}">${IP.esc(c.category)}</span>
      <span class="intensity" data-level="${IP.esc(c.intensity)}"><i></i>${IP.esc(c.intensity)}</span></div>
      <h3>${IP.esc(c.name)}</h3>
      <div class="class-meta"><span>🗓 <b>${IP.esc(c.day)}</b>${c.day===todayName?" (today)":""} · 🕐 <b>${IP.esc(c.time)}</b></span>
      <span>👤 Coach <b>${IP.esc(c.trainer)}</b></span></div>
      <p class="class-book"><a href="#trial" data-class="${IP.esc(c.name)}">Book a free trial seat →</a></p>
    </article>`).join("");
    $("#classesEmpty").hidden=list.length>0;
    $$("[data-class]",cGrid).forEach(a=>a.addEventListener("click",()=>{
      const sel=$("#trialGoal"); if(sel)sel.value="Free trial class — "+a.dataset.class;
    }));
    const next=$("#heroNext");
    if(next){const todays=all.filter(c=>c.day===todayName);
      next.innerHTML=`<span class="tag">TODAY</span><p>${todays.length?
        todays.map(c=>`<b>${IP.esc(c.name)}</b> · ${IP.esc(c.time)}`).join(" &nbsp;|&nbsp; "):
        "Open gym all day — come train at your pace."}</p>`;}
  }
  $("#classSearch")?.addEventListener("input",e=>{query=e.target.value.trim().toLowerCase();renderClasses();});
  renderClasses();
});

document.addEventListener("DOMContentLoaded",()=>{
  /* ---- Trainers ---- */
  const tGrid=$("#trainersGrid");
  if(tGrid){
    const initials=n=>n.split(" ").map(w=>w[0]).slice(0,2).join("").toUpperCase();
    tGrid.innerHTML=IP.load("trainers").map(t=>`<article class="trainer-card reveal in">
      <div class="avatar" aria-hidden="true">${IP.esc(initials(t.name))}</div>
      <h3>${IP.esc(t.name)}</h3><p class="trainer-role">${IP.esc(t.role)}</p>
      <p class="trainer-bio">${IP.esc(t.bio)}</p>
      <div class="trainer-meta"><span><b>${IP.esc(t.exp)} yrs</b> experience</span><span><b>${IP.esc(t.rating)}★</b> rating</span></div>
    </article>`).join("");
  }
  /* ---- BMI calculator ---- */
  const bmiForm=$("#bmiForm");
  bmiForm?.addEventListener("submit",e=>{
    e.preventDefault();
    const h=parseFloat($("#bmiHeight").value),w=parseFloat($("#bmiWeight").value);
    const err=$("#bmiError"),res=$("#bmiResult");
    const bad=(msg,el)=>{err.textContent=msg;err.hidden=false;res.hidden=true;el.classList.add("invalid");el.focus();};
    $("#bmiHeight").classList.remove("invalid");$("#bmiWeight").classList.remove("invalid");
    if(!h||h<100||h>230)return bad("Please enter a valid height between 100 and 230 cm.",$("#bmiHeight"));
    if(!w||w<30||w>250)return bad("Please enter a valid weight between 30 and 250 kg.",$("#bmiWeight"));
    err.hidden=true;
    const bmi=w/Math.pow(h/100,2);
    const cat=bmi<18.5?["Underweight","#5cc8ff","Time to build up — strength training plus a calorie-surplus meal plan works wonders. A coach can set your targets free at your trial."]:
      bmi<25?["Healthy range","#3ddc84","Great base! Maintain it with a mix of strength and cardio, and chase performance goals like your first pull-up."]:
      bmi<30?["Overweight","#ffb01a","A very fixable starting point. 3–4 sessions a week plus small food swaps usually moves this within 8–12 weeks."]:
      ["Obese","#ff4d4d","Every strong member here started somewhere. Low-impact classes and coach guidance make the first step safe — book a free trial and talk to us."];
    $("#bmiValue").innerHTML=`${bmi.toFixed(1)} <small>· ${cat[0]}</small>`;
    $("#bmiValue").style.color=cat[1];
    $("#bmiAdvice").textContent=cat[2];
    res.hidden=false;
    requestAnimationFrame(()=>{$("#bmiMarker").style.left=Math.min(Math.max((bmi-14)/24*100,2),98)+"%";});
  });
  /* ---- Member stories slider ---- */
  const stories=[
    {q:"I joined for one month to 'try'. That was two years and 14 kg ago. The coaches adjusted everything around my office hours — I never felt judged, only pushed.",n:"Rahim Uddin, 34",m:"Pro member · Lost 14 kg"},
    {q:"The ladies-only strength hour changed everything for me. I deadlift my bodyweight now and my back pain is gone. Best money I spend every month.",n:"Farhana Islam, 29",m:"Elite member · Deadlift 70 kg"},
    {q:"As a student the 15% discount helps, but honestly I'd pay full price. Clean floor, working equipment, and Tanvir bhai's HIIT class is addictive.",n:"Sakib Hasan, 22",m:"Starter member · Student"},
    {q:"After my second baby I thought fitness was over for me. Nadia apa's yoga and Sharmin apa's meal plan proved me wrong — gently, week by week.",n:"Nasrin Akter, 37",m:"Pro member · Postnatal comeback"}
  ];
  const card=$("#storyCard"); if(!card)return;
  let idx=0,timer;
  const dots=$("#storyDots");
  dots.innerHTML=stories.map((_,i)=>`<button role="tab" aria-label="Story ${i+1}"></button>`).join("");
  function show(i){
    idx=(i+stories.length)%stories.length;const s=stories[idx];
    card.innerHTML=`<p class="stars" aria-label="5 out of 5 stars">★★★★★</p>
      <blockquote>“${s.q}”</blockquote><figcaption><b>${s.n}</b>${s.m}</figcaption>`;
    $$("button",dots).forEach((d,j)=>d.classList.toggle("active",j===idx));
  }
  function auto(){clearInterval(timer);timer=setInterval(()=>show(idx+1),6000);}
  $("#storyPrev")?.addEventListener("click",()=>{show(idx-1);auto();});
  $("#storyNext")?.addEventListener("click",()=>{show(idx+1);auto();});
  $$("button",dots).forEach((d,i)=>d.addEventListener("click",()=>{show(i);auto();}));
  show(0);auto();
});

function toast(msg){
  let t=$(".toast"); if(!t){t=document.createElement("div");t.className="toast";t.setAttribute("role","status");document.body.appendChild(t);}
  t.textContent=msg; t.classList.add("show");
  clearTimeout(t._h); t._h=setTimeout(()=>t.classList.remove("show"),4200);
}
document.addEventListener("DOMContentLoaded",()=>{
  /* Plan/class buttons pre-select the trial goal (create option if needed) */
  document.addEventListener("click",e=>{
    const a=e.target.closest("[data-plan],[data-class]"); if(!a)return;
    const sel=$("#trialGoal"); if(!sel)return;
    const val=a.dataset.plan?"Membership — "+a.dataset.plan:"Free trial class — "+a.dataset.class;
    if(![...sel.options].some(o=>o.value===val))sel.add(new Option(val,val));
  },true);

  /* ---- Free-trial booking with validation + reference ID ---- */
  const form=$("#trialForm");
  if(form){
    const dateEl=$("#trialDate");
    dateEl.min=new Date().toISOString().slice(0,10);
    form.addEventListener("submit",e=>{
      e.preventDefault();
      const name=$("#trialName"),phone=$("#trialPhone"),err=$("#trialError"),ok=$("#trialSuccess");
      [name,phone,dateEl].forEach(el=>el.classList.remove("invalid"));
      const fail=(m,el)=>{err.textContent=m;err.hidden=false;ok.hidden=true;el.classList.add("invalid");el.focus();};
      if(name.value.trim().length<3)return fail("Please enter your full name.",name);
      if(!/^01[3-9]\d{8}$/.test(phone.value.replace(/[\s-]/g,"")))
        return fail("Please enter a valid Bangladeshi mobile number (01XXXXXXXXX).",phone);
      if(!dateEl.value)return fail("Please pick your preferred trial date.",dateEl);
      if(dateEl.value<dateEl.min)return fail("That date has already passed — please pick an upcoming date.",dateEl);
      err.hidden=true;
      const ref="IP-"+Math.random().toString(36).slice(2,8).toUpperCase();
      const bookings=IP.load("bookings");
      bookings.unshift({id:IP.uid("b"),ref,name:name.value.trim(),phone:phone.value.trim(),
        goal:$("#trialGoal").value,date:dateEl.value,time:$("#trialTime").value,
        status:"Pending",created:new Date().toISOString()});
      IP.save("bookings",bookings);
      ok.innerHTML=`<strong>✅ Trial booked, ${IP.esc(name.value.trim().split(" ")[0])}!</strong><br>
        Show this reference ID at the front desk:<br><span class="ref">${ref}</span><br>
        ${IP.esc(dateEl.value)} · ${IP.esc($("#trialTime").value)} — we'll call ${IP.esc(phone.value.trim())} to confirm.`;
      ok.hidden=false; form.querySelectorAll("input").forEach(i=>i.value="");
      toast("🎉 Free trial booked! Reference: "+ref);
    });
  }
  /* ---- FAQ accordion ---- */
  const faq=$("#faqList");
  if(faq){
    const s=IP.load("settings"),plans=IP.load("plans");
    const cheapest=Math.min(...plans.map(p=>p.monthly));
    const items=[
      ["How much is membership?",`Plans start at ${IP.money(cheapest)}/month. Yearly billing gives you 2 months free, students get 15% off with ID, and there is no joining fee this month. See the Plans section for full details.`],
      ["Can I try before joining?","Yes — your first session is completely free, including a body-composition scan and coach consultation. Book it in the Free Trial section and show your reference ID at the desk."],
      ["Is there a ladies-only time?","Yes. Ladies-Only Strength runs Wednesdays at 11:00 AM, and our female coaches lead several classes through the week. The changing area is fully private."],
      ["What should I bring?","Workout clothes, indoor training shoes, a towel and a water bottle. Lockers, showers and steam (Pro/Elite) are included — just bring a padlock or buy one at the desk."],
      ["Can I pause or cancel?","Monthly plans can be cancelled anytime before the next billing date. Pro and Elite members can pause for up to 30 days per year for travel or illness."],
      ["Where are you and when are you open?",`${s.address}. ${s.hours}. Call us at ${s.phone} for directions or parking help.`]
    ];
    faq.innerHTML=items.map(([q,a],i)=>`<div class="faq-item">
      <button class="faq-q" aria-expanded="false" aria-controls="faqA${i}">${IP.esc(q)}<span class="chev" aria-hidden="true">⌄</span></button>
      <div class="faq-a" id="faqA${i}"><p>${IP.esc(a)}</p></div></div>`).join("");
    $$(".faq-item",faq).forEach(item=>{
      const btn=$(".faq-q",item),panel=$(".faq-a",item);
      btn.addEventListener("click",()=>{
        const open=item.classList.contains("open");
        $$(".faq-item.open",faq).forEach(o=>{o.classList.remove("open");$(".faq-a",o).style.maxHeight="0";$(".faq-q",o).setAttribute("aria-expanded","false");});
        if(!open){item.classList.add("open");panel.style.maxHeight=panel.scrollHeight+"px";btn.setAttribute("aria-expanded","true");}
      });
    });
  }
  /* ---- Contact message -> admin inbox ---- */
  const cForm=$("#contactForm");
  cForm?.addEventListener("submit",e=>{
    e.preventDefault();
    const name=$("#msgName"),contact=$("#msgContact"),body=$("#msgBody"),err=$("#msgError");
    [name,contact,body].forEach(el=>el.classList.remove("invalid"));
    const fail=(m,el)=>{err.textContent=m;err.hidden=false;el.classList.add("invalid");el.focus();};
    if(name.value.trim().length<2)return fail("Please enter your name.",name);
    if(!(/^01[3-9]\d{8}$/.test(contact.value.replace(/[\s-]/g,""))||/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.value.trim())))
      return fail("Please enter a valid email or Bangladeshi mobile number.",contact);
    if(body.value.trim().length<5)return fail("Please write a short message.",body);
    err.hidden=true;
    const msgs=IP.load("messages");
    msgs.unshift({id:IP.uid("m"),name:name.value.trim(),contact:contact.value.trim(),
      body:body.value.trim(),read:false,created:new Date().toISOString()});
    IP.save("messages",msgs);
    cForm.reset(); $("#msgOk").hidden=false; toast("✅ Message sent to IronPulse!");
  });
  /* ---- Newsletter ---- */
  const nForm=$("#newsletterForm");
  nForm?.addEventListener("submit",e=>{
    e.preventDefault();
    const email=$("#newsEmail"),err=$("#newsError");
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())){
      err.textContent="Please enter a valid email address.";err.hidden=false;email.classList.add("invalid");email.focus();return;}
    err.hidden=true;email.classList.remove("invalid");
    const list=IP.load("newsletter");
    if(!list.includes(email.value.trim())){list.push(email.value.trim());IP.save("newsletter",list);}
    nForm.reset(); $("#newsOk").hidden=false; toast("✅ Subscribed — welcome to the Pulse!");
  });
});

/* ---- Scroll reveal animations ---- */
document.addEventListener("DOMContentLoaded",()=>{
  const els=$$(".reveal:not(.in)");
  if(!("IntersectionObserver"in window)){els.forEach(el=>el.classList.add("in"));return;}
  const io=new IntersectionObserver(es=>es.forEach(e=>{
    if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target);}
  }),{threshold:.12,rootMargin:"0px 0px -40px 0px"});
  els.forEach(el=>io.observe(el));
});

document.addEventListener("DOMContentLoaded",()=>{
  if(document.body.classList.contains("admin-body"))return; /* no chatbot inside Admin Panel */
  const fab=document.createElement("button");
  fab.className="chat-fab";fab.setAttribute("aria-label","Chat with AI Assistant");
  fab.innerHTML='<span class="fab-dot"></span>💬 AI Assistant';
  const panel=document.createElement("section");
  panel.className="chat-panel";panel.setAttribute("aria-label","AI Assistant chat");
  panel.innerHTML=`
    <div class="chat-head"><span class="chat-avatar" aria-hidden="true">🏋️</span>
      <div><strong>AI Assistant</strong><span>● Online · Bangla + English</span></div>
      <button class="chat-close" aria-label="Close chat">✕</button></div>
    <div class="chat-body" id="chatBody" aria-live="polite"></div>
    <div class="chat-quick" id="chatQuick"></div>
    <form class="chat-form" id="chatForm">
      <label class="sr-only" for="chatInput">Type your question</label>
      <input id="chatInput" placeholder="Ask about plans, classes, trial…" autocomplete="off">
      <button class="chat-send" type="submit" aria-label="Send">➤</button></form>`;
  document.body.append(fab,panel);
  const body=$("#chatBody",panel),quick=$("#chatQuick",panel),input=$("#chatInput",panel);
  let greeted=false;
  fab.addEventListener("click",()=>{
    panel.classList.toggle("open");
    if(panel.classList.contains("open")){input.focus();
      if(!greeted){greeted=true;bot("আসসালামু আলাইকুম! 👋 I'm the IronPulse AI Assistant.\nAsk me about membership prices, class times, trainers or your free trial — বাংলায়ও জিজ্ঞেস করতে পারেন!");}}
  });
  $(".chat-close",panel).addEventListener("click",()=>panel.classList.remove("open"));
  document.addEventListener("keydown",e=>{if(e.key==="Escape")panel.classList.remove("open");});
  function addMsg(text,who){
    const d=document.createElement("div");d.className="msg "+who;d.innerHTML=text;
    body.appendChild(d);body.scrollTop=body.scrollHeight;return d;
  }
  function bot(text){
    const t=addMsg('<span class="typing"><i></i><i></i><i></i></span>',"bot");
    setTimeout(()=>{t.innerHTML=text;body.scrollTop=body.scrollHeight;},650);
  }
  const QUICK=["💰 Membership prices","🗓 Today's classes","🎁 Free trial","📍 Address & hours","👩 Ladies-only time","🇧🇩 দাম কত?"];
  quick.innerHTML=QUICK.map(q=>`<button class="quick-btn" type="button">${q}</button>`).join("");
  $$(".quick-btn",quick).forEach(b=>b.addEventListener("click",()=>ask(b.textContent.replace(/^\S+\s/,""))));
  $("#chatForm",panel).addEventListener("submit",e=>{
    e.preventDefault();const v=input.value.trim();if(!v)return;input.value="";ask(v);
  });
  function ask(text){addMsg(IP.esc(text),"user");bot(answer(text.toLowerCase()));}
  function answer(q){
    const s=IP.load("settings"),plans=IP.load("plans"),classes=IP.load("classes"),trainers=IP.load("trainers");
    const has=(...ws)=>ws.some(w=>q.includes(w));
    const today=new Date().toLocaleDateString("en-US",{weekday:"long"});
    if(has("price","cost","plan","membership","fee","dam","দাম","মেম্বার","প্ল্যান","টাকা","charge"))
      return "💰 <b>Membership plans:</b>\n"+plans.map(p=>
        `• <b>${IP.esc(p.name)}</b> — ${IP.money(p.monthly)}/month or ${IP.money(p.yearly)}/year (2 months free)${p.popular?" ⭐ most popular":""}`).join("\n")+
        "\nStudents get 15% off, and there's NO joining fee this month. Yearly = best value!";
    if(has("today","আজ","ajke","schedule","class","ক্লাস","সময়","time table","routine")){
      const todays=classes.filter(c=>c.day===today);
      const all=classes.slice(0,6).map(c=>`• ${IP.esc(c.day)} ${IP.esc(c.time)} — ${IP.esc(c.name)} (${IP.esc(c.trainer)})`).join("\n");
      return (todays.length?`🗓 <b>Today (${today}):</b>\n`+todays.map(c=>`• ${IP.esc(c.time)} — <b>${IP.esc(c.name)}</b> with ${IP.esc(c.trainer)}`).join("\n")+"\n\n":"")+
        `Upcoming classes:\n${all}\nFull schedule is in the Classes section above — you can filter by day!`;
    }
    if(has("trial","free","ট্রায়াল","ফ্রি","try"))
      return "🎁 Your <b>first session is completely free</b> — full workout + body-composition scan + coach consultation.\nJust fill the <a href=\"#trial\">Free Trial form</a> on this page, you'll get a reference ID instantly. Show it at the front desk!";
    if(has("address","location","where","ঠিকানা","কোথায়","kothay","direction","map"))
      return `📍 We're at <b>${IP.esc(s.address)}</b>.\n🕐 ${IP.esc(s.hours)}\n📞 ${IP.esc(s.phone)} — call us for parking help!`;
    if(has("hour","open","close","খোলা","কখন","kokhon"))
      return `🕐 <b>Opening hours:</b>\n${IP.esc(s.hours)}\nPeak time is 6–8 PM; mornings are quieter if you like space.`;
    if(has("trainer","coach","ট্রেইনার","কোচ"))
      return "👥 <b>Our coaches:</b>\n"+trainers.map(t=>`• <b>${IP.esc(t.name)}</b> — ${IP.esc(t.role)} (${t.exp} yrs, ${t.rating}★)`).join("\n")+
        "\nPersonal training is included in Elite, and Pro gets 1 session/month.";
    if(has("ladies","women","female","মহিলা","মেয়ে","meye"))
      return "👩 Yes! <b>Ladies-Only Strength</b> runs every <b>Wednesday 11:00 AM</b> with Coach Sharmin Akter. Female coaches also lead Zumba, Spin and Yoga, and the changing area is fully private.";
    if(has("bmi","weight","ওজন","মোটা","চিকন","lose","fat"))
      return "⚖️ Try our <a href=\"#bmi\">BMI Calculator</a> on this page for a quick number. For real fat loss, members usually train 3–4×/week (HIIT + Strength) with a meal plan — Sharmin apa builds those free for Elite members.";
    if(has("join","admission","ভর্তি","bhorti","start","শুরু","register"))
      return "🚀 Joining is easy:\n1) Book a <a href=\"#trial\">free trial</a> (or just walk in)\n2) Pick Starter / Pro / Elite\n3) Pay by bKash, Nagad, card or cash\nNo joining fee this month — bring your NID or student ID for the discount!";
    if(has("bkash","nagad","payment","pay","পেমেন্ট","বিকাশ"))
      return "💳 We accept <b>bKash, Nagad, debit/credit card and cash</b> at the front desk. Monthly plans auto-remind you before renewal — no surprise charges.";
    if(has("phone","call","number","whatsapp","নম্বর","ফোন"))
      return `📞 Call or WhatsApp us: <b>${IP.esc(s.phone)}</b>\n✉️ ${IP.esc(s.email)}\nWe reply within club hours.`;
    if(has("hello","hi","hey","আসসালামু","হ্যালো","salam"))
      return "ওয়ালাইকুম আসসালাম! 💪 How can I help — membership prices, today's classes, or booking your free trial?";
    if(has("thank","ধন্যবাদ","dhonnobad","ok","ভালো"))
      return "You're most welcome! 😊 See you on the training floor — your free trial is waiting.";
    return "Hmm, I want to give you the right answer 🤔 I can help with:\n• Membership prices & plans\n• Class schedule & trainers\n• Free trial booking\n• Address, hours & contact\nTry one of the quick buttons below, or call us at "+IP.esc(s.phone)+".";
  }
});
