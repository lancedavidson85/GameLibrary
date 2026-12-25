/* ===== QUESTION BANK =====
   4 age bands x 5 traits x 10 questions = 200 questions.
   A leading "~" marks a reverse-worded question (scored backwards). */
const Q={
 little:{
  cur:["I love asking “why?”","I like trying new foods.","I like looking at bugs, rocks and leaves up close.","I love making up new games.","I want to know what is inside things.","I like going to new places.","~I like to play the same game every day.","~I don’t like trying new things.","I love stories about space and dinosaurs.","~New things make me feel unsure."],
  org:["I put my toys away when I finish.","I like knowing what happens next in my day.","I line my things up neatly.","I finish a puzzle before I start a new one.","~I often lose my shoes or my coat.","~My room is usually messy.","I like to follow the rules of a game.","~I forget what I was asked to do.","I help get my bag ready the night before.","~I start lots of things and don’t finish them."],
  out:["I like talking to children I don’t know yet.","I love parties.","I like being the leader in a game.","I tell everyone my news.","~I like to play quietly on my own.","~I feel shy with new grown-ups.","I like singing or dancing in front of people.","I make friends quickly.","~Big groups make me want a quiet place.","I love playing games with lots of friends."],
  kind:["I share my toys.","I give a hug when someone is sad.","I help tidy up, even when it isn’t my mess.","I take turns nicely.","~I like winning more than sharing.","I say sorry when I upset someone.","I look after animals and plants.","~Sometimes I grab things I want.","I ask lonely children to play with me.","~I don’t always notice when someone is upset."],
  sen:["I worry about things that might happen.","I cry when I have big feelings.","Loud noises bother me.","~I stay calm when something goes wrong.","I feel nervous on my first day somewhere new.","My feelings change quickly.","~I don’t get upset easily.","I keep thinking about bad dreams.","~When I fall over, I get up and keep playing.","I get cross when things aren’t fair."]
 },
 kids:{
  cur:["I love finding out how things work.","I like trying new foods and new games.","I ask lots of questions in class.","I enjoy reading about faraway places.","I love art, music or making things up.","I’d love to try a real science experiment.","~I don’t really like it when things change.","~I’d rather stick to games I already know.","I imagine what the world will be like in the future.","~I find museums and documentaries boring."],
  org:["I keep my room and my bag tidy.","I finish my homework before I play.","I like making plans for the weekend.","I remember my PE kit without being reminded.","~I often lose things or forget stuff.","~I leave things until the last minute.","I like checking my work for mistakes.","I keep my promises.","~My desk is usually a bit of a mess.","I like making lists."],
  out:["I love being around lots of people.","I put my hand up to answer questions.","I like meeting new people.","I enjoy being in the school play or assembly.","~I’d rather play on my own than in a group.","~I’m quiet when I’m with new people.","I talk a lot with my friends.","I’d love to be team captain.","~After a busy day I need quiet time on my own.","I like getting everyone to join in."],
  kind:["I like helping other people.","I notice when someone is feeling sad.","I share my snacks with friends.","I let others go first.","~I get annoyed when people need my help.","I stick up for people who are being picked on.","~I think about what I want before what others want.","I forgive people when they say sorry.","I’m gentle with younger children and pets.","~I sometimes say mean things when I’m cross."],
  sen:["I worry a lot about things.","~I stay calm when things go wrong.","I get nervous before tests.","My mood changes a lot during the day.","~Not much makes me upset.","I get embarrassed easily.","I think about my mistakes for a long time.","~I bounce back quickly after a bad day.","I get frustrated when things are hard.","~I feel relaxed most of the time."]
 },
 teen:{
  cur:["I go down rabbit holes about random topics online.","I enjoy debating big questions.","I like music, films or books most people haven’t heard of.","I’d love to travel somewhere totally different.","I come up with original ideas for projects.","~I prefer facts to imagination.","~I’m not that into art or creative stuff.","I like learning skills that aren’t on the curriculum.","~I like my routine and don’t want it shaken up.","I enjoy thinking about how things could be done differently."],
  org:["I keep track of deadlines without being reminded.","I plan my revision ahead of time.","~I leave homework until the night before.","My room, phone and folders are pretty organised.","~I often forget where I’ve put things.","I finish what I start, even when it gets boring.","I’m usually on time.","~I get distracted easily when I’m meant to be working.","I set goals and work towards them.","~I make decisions on impulse."],
  out:["I feel energised after hanging out with a big group.","I’m happy to start conversations with people I don’t know.","I like being the centre of attention sometimes.","I’d rather go out than stay in.","~I prefer one-to-one chats to group chats.","~I keep my thoughts to myself in class.","I’m often the one making plans with friends.","I enjoy presenting or performing.","~I need alone time to recharge after socialising.","I find it easy to fit into new groups."],
  kind:["I’m the friend people come to when they need to talk.","I try to see things from other people’s point of view.","I’m happy to compromise to keep the peace.","~I can be blunt, even if it hurts feelings.","I help out without being asked.","~I don’t trust people easily.","I feel bad when someone gets left out.","~I like to win arguments, even small ones.","I give compliments when people do well.","~Other people’s problems aren’t really my business."],
  sen:["I overthink things I’ve said.","I get stressed about exams and school pressure.","~I handle pressure pretty well.","Comments online can really get to me.","My mood can change quickly.","~I rarely feel anxious.","I worry about what other people think of me.","~I stay calm in an emergency.","Small setbacks can ruin my day.","~I’m generally comfortable with who I am."]
 },
 adult:{
  cur:["I enjoy exploring new ideas, even abstract ones.","I seek out unfamiliar food, places and experiences.","Art, music or literature move me.","I like to question how things are usually done.","I have a vivid imagination.","~I prefer familiar routines to novelty.","~I’m not very interested in theoretical discussions.","I’m quick to pick up new hobbies.","~I struggle to see the point of creative pursuits.","I enjoy learning for its own sake."],
  org:["I plan my week in advance.","I pay close attention to detail.","I follow through on my commitments.","~I tend to procrastinate on important tasks.","I keep my workspace orderly.","~I often misplace things.","I like to finish tasks before relaxing.","~I sometimes act without thinking things through.","I set clear goals for myself.","~I find schedules restrictive."],
  out:["I feel comfortable around new people.","I’m often the one who gets conversations going.","Social events energise me.","I’m comfortable speaking up in meetings or groups.","~I prefer to stay in the background.","~I need time alone after socialising.","I have a wide circle of acquaintances.","I’m often enthusiastic and upbeat.","~I tend to keep conversations short.","I enjoy taking the lead."],
  kind:["I make time for other people’s problems.","I tend to assume the best about people.","I find it easy to empathise.","~I can be quite critical of others.","I avoid unnecessary conflict.","~I usually put my own interests first.","I go out of my way to make people feel welcome.","~I’m suspicious of other people’s motives.","I’m patient with people who are struggling.","~I’m not very interested in how others feel."],
  sen:["I get stressed easily.","I worry about things that may never happen.","~I stay relaxed under pressure.","My mood shifts often.","I take criticism to heart.","~I rarely feel down.","I feel overwhelmed when a lot happens at once.","~I recover quickly from setbacks.","I find it hard to switch off from worries.","~I feel emotionally steady most days."]
 }
};
/* ===== AGE BANDS ===== */
const BANDS={
 little:{label:"5–7",young:true,lens:[10,15],def:10,intro:"Answer some quick questions and watch your star light up!",
  opts:[["😐","No, not me"],["🙂","A tiny bit"],["😊","In the middle"],["😀","Mostly me"],["🤩","Totally me!"]],
  says:["Great choice!","Hoot! Love it!","You’re a star!","Wow, brilliant!","Nearly there!","Thanks for telling me!"],first:"Hoot hoot! Pick the one that’s most like you."},
 kids:{label:"8–11",young:true,lens:[10,15,25],def:15,intro:"Answer some quick questions and see your 5 personality traits shine on your very own star!",
  opts:[["😐","Not like me"],["🙂","A bit like me"],["😊","In the middle"],["😀","Mostly like me"],["🤩","Totally me!"]],
  says:["Great choice!","Ooh, interesting!","Hoot! Love it!","You’re doing brilliantly!","Nearly there, star!","Thanks for being honest!"],first:"Hoot hoot! Pick the one that’s most like you."},
 teen:{label:"12–15",young:false,lens:[10,15,25],def:15,intro:"Be honest, there are no right answers. Find out how your Big Five personality traits stack up.",
  opts:[["😐","Not me at all"],["🙂","Not really"],["😶","Kind of"],["😀","Mostly"],["🤩","That’s so me"]],
  says:["Nice.","Noted!","Interesting…","Keep going, you’ve got this.","Honest answers = better results.","Almost done!"],first:"Go with your first instinct."},
 adult:{label:"16+",young:false,lens:[10,15,25],def:25,intro:"A light-hearted Big Five personality snapshot. Answer as you are, not as you’d like to be.",
  opts:[["😐","Strongly disagree"],["🙂","Disagree"],["😶","Neutral"],["😀","Agree"],["🤩","Strongly agree"]],
  says:["Got it.","Thanks.","Noted.","Good, keep going.","First instinct is usually best.","Nearly there."],first:"Rate how well each statement describes you."}
};
/* ===== TRAITS ===== */
const TRAITS=[
 {k:"cur",icon:"🔍",name:"Curious",sci:"Openness",color:"#ff9f1c",
  d:"Curious people love new ideas, questions and adventures.",
  lv:["You like things to stay familiar and you enjoy what you know well.","You enjoy a mix of old favourites and new things. You’ll try something new when it sounds fun.","You love asking “why?” and “what if?”. New games, foods and ideas excite you."],
  lvo:["You value the familiar and practical. You prefer proven approaches over experimenting for its own sake.","You balance practicality with curiosity, open to new ideas when they have a clear point.","You are imaginative and drawn to new ideas, experiences and creative thinking."]},
 {k:"org",icon:"📋",name:"Organised",sci:"Conscientiousness",color:"#2ec4b6",
  d:"Organised people like plans, tidiness and finishing what they start.",
  lv:["You’re relaxed and go with the flow. You’re happy to be spontaneous.","You can be organised when it matters, and you also like a bit of freedom.","You like to plan ahead, keep things tidy and finish jobs properly. People can count on you."],
  lvo:["You are flexible and spontaneous, and can find rigid plans limiting.","You can plan and follow through when it matters, while staying adaptable.","You are reliable, structured and goal-driven, and you like to finish what you start."]},
 {k:"out",icon:"🎉",name:"Outgoing",sci:"Extraversion",color:"#ff5d8f",
  d:"Outgoing people get energy from being around others.",
  lv:["You like calm and quiet, and you’re happy on your own or with a close friend. Time alone recharges you.","You enjoy people but you also like your own space.","You love being with lots of people and joining in. Parties and team games are your thing!"],
  lvo:["You recharge in quieter settings and prefer depth over a large social circle.","You are comfortable both in company and on your own, depending on the situation.","You draw energy from people, enjoy social settings and tend to speak up."]},
 {k:"kind",icon:"💛",name:"Kind",sci:"Agreeableness",color:"#ffd23f",
  d:"Kind people care about others and love to help.",
  lv:["You’re good at speaking up for yourself. Sometimes it helps to check how others feel too.","You’re friendly and helpful a lot of the time, and you look after yourself too. A good balance!","You notice when others feel sad, you love to help and you share easily."],
  lvo:["You are direct and comfortable with challenge, and you protect your own interests.","You are cooperative and considerate, while still able to push back when needed.","You are warm, trusting and empathetic, and others feel supported by you."]},
 {k:"sen",icon:"🌈",name:"Sensitive",sci:"Emotional sensitivity",color:"#8c6bff",
  d:"Sensitive people feel their emotions strongly and notice their moods.",
  lv:["You stay calm and cool, even when things go wrong.","Sometimes you worry or have big feelings, and other times you’re calm. That’s very normal.","You feel things deeply and notice small changes in mood. Talking about worries can really help."],
  lvo:["You tend to stay calm and steady under pressure.","You feel stress at times but generally recover well.","You feel things intensely and notice emotional shifts. This often brings empathy, and stress-management habits can help."]}
];
const PETS={cur:["🦊","Fox","Explorer"],org:["🦫","Beaver","Architect"],out:["🦜","Parrot","Spark"],kind:["🐬","Dolphin","Peacemaker"],sen:["🦋","Butterfly","Deep Feeler"]};
const FACT={cur:"Scientists call this trait “Openness”. It’s one of the “Big Five” traits studied all over the world.",org:"Scientists call this “Conscientiousness”. Careful planners often do well on long projects.",out:"Scientists call this “Extraversion”. Outgoing people get energy from company, quieter people from time alone.",kind:"Scientists call this “Agreeableness”. Teams with kind members often work together better.",sen:"Scientists measure how strongly we feel emotions. The calm end is called “Emotional Stability”. Sensitive people often notice feelings others miss."};
const TIP={cur:"Superpower tip: ask “why?” about one thing today, then find out the answer.",org:"Superpower tip: make a tiny to-do list and tick things off. It feels great!",out:"Superpower tip: invite someone new to join your game today.",kind:"Superpower tip: do one kind thing today without being asked.",sen:"Superpower tip: say your feeling out loud, like “I feel nervous”. It helps it shrink."};
const TIPO={cur:"Try: one new thing this week, a podcast, recipe or route.",org:"Try: pick your top 3 tasks each morning and do the hardest first.",out:"Try: notice which situations drain or charge you, and plan around them.",kind:"Try: before disagreeing, repeat back what the other person said.",sen:"Try: name the feeling, then one small action you control."};
const SK={"":["⭐","✨","💫","🌟","🧠","🔍","💛","🌈"],space:["🚀","🪐","🌙","⭐","👽","☄️","🛸","✨"],jungle:["🌴","🦜","🐒","🍃","🦁","🌺","🐍","🦋"],ocean:["🐠","🐙","🐳","🐚","🌊","🦀","🐬","🫧"]};
const FCOL=["var(--ink)","#ff5d8f","#2ec4b6"];
/* ===== HELPERS ===== */
const $=id=>document.getElementById(id);
const art=w=>/^[aeiou]/i.test(w)?"an":"a";
const shuffle=a=>{a=a.slice();for(let n=a.length-1;n>0;n--){const r=Math.floor(Math.random()*(n+1));[a[n],a[r]]=[a[r],a[n]]}return a};
const store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
function toast(t){const e=document.createElement("div");e.className="toast";e.textContent=t;document.body.append(e);setTimeout(()=>e.remove(),2200)}
/* ===== STATE ===== */
let band=store.get("wai_band",""),len=0,skin="",QS=[],i=0,answers=[],name="",pcts=[],lock=false,muted=false,ac,players=[],autoRead=false,certURL=null;
/* ===== SOUND & SPEECH ===== */
function unlock(){try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state!=="running")ac.resume()}catch(e){}}
["pointerdown","keydown"].forEach(ev=>document.addEventListener(ev,unlock,{passive:true}));
function snd(f,d=.15,t="sine"){if(muted)return;try{if(!ac)unlock();const T=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();o.type=t;o.frequency.value=f;g.gain.setValueAtTime(.0001,T);g.gain.exponentialRampToValueAtTime(.3,T+.01);g.gain.exponentialRampToValueAtTime(.001,T+d);o.connect(g);g.connect(ac.destination);o.start(T);o.stop(T+d+.05)}catch(e){}}
const fan=()=>[523,659,784,1047].forEach((f,n)=>setTimeout(()=>snd(f,.25,"triangle"),n*140));
function speak(t){if(muted||!("speechSynthesis" in window))return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang="en-GB";u.rate=BANDS[band]&&band==="little"?.85:.95;speechSynthesis.speak(u)}
$("mute").onclick=()=>{muted=!muted;$("mute").textContent=muted?"🔇":"🔊";if(muted&&window.speechSynthesis)speechSynthesis.cancel()};
/* ===== START SCREEN ===== */
function chipGroup(box,items,cur,cb){const el=$(box);el.innerHTML="";items.forEach(([k,l])=>{const b=document.createElement("button");b.textContent=l;b.dataset.k=k;b.setAttribute("aria-pressed",String(k===cur));b.classList.toggle("sel",k===cur);b.onclick=()=>{el.querySelectorAll("button").forEach(x=>{const on=x===b;x.classList.toggle("sel",on);x.setAttribute("aria-pressed",String(on))});cb(k);snd(700)};el.append(b)})}
function setBand(k){band=k;store.set("wai_band",k);const B=BANDS[k];$("intro").textContent=B.intro;len=B.def;chipGroup("lens",B.lens.map(n=>[n,n+(n===10?" (quick)":n===25?" (deep)":"")]),len,v=>len=v);$("go").disabled=false;$("gonote").textContent=""}
chipGroup("ages",Object.entries(BANDS).map(([k,b])=>[k,b.label]),band,setBand);
function setSkin(s){skin=s;document.body.dataset.skin=s;const b=$("bg");b.innerHTML="";for(let n=0;n<16;n++){const e=document.createElement("span");e.textContent=SK[s][n%8];e.style.left=Math.random()*96+"%";e.style.animationDuration=(10+Math.random()*12)+"s";e.style.animationDelay=(-Math.random()*20)+"s";e.style.fontSize=(16+Math.random()*20)+"px";b.append(e)}}
chipGroup("skins",[["","⭐ Classic"],["space","🚀 Space"],["jungle","🌴 Jungle"],["ocean","🌊 Ocean"]],"",setSkin);
setSkin("");
if(band&&BANDS[band])setBand(band);else{band="";$("lens").innerHTML='<p class="hint">Pick your age first.</p>'}
/* ===== QUESTION PICKING (age-based, balanced, avoids repeats) ===== */
function buildQuiz(){
  const per=Math.max(2,Math.round(len/5)),seenKey="wai_seen_"+band,seen=new Set(store.get(seenKey,[])),sets={};
  TRAITS.forEach(t=>{
    let bank=Q[band][t.k].map(s=>({t:t.k,text:s.replace(/^~/,""),rev:s[0]==="~"}));
    let fresh=shuffle(bank.filter(q=>!seen.has(q.text))),old=shuffle(bank.filter(q=>seen.has(q.text)));
    if(fresh.length<per)bank.forEach(q=>seen.delete(q.text));
    const pool=fresh.concat(old),ch=pool.slice(0,per);
    if(!ch.some(q=>q.rev)){const r=pool.find(q=>q.rev&&!ch.includes(q));if(r)ch[per-1]=r}
    if(!ch.some(q=>!q.rev)){const r=pool.find(q=>!q.rev&&!ch.includes(q));if(r)ch[0]=r}
    sets[t.k]=shuffle(ch);
  });
  QS=[];for(let r=0;r<per;r++)shuffle(TRAITS).forEach(t=>{if(sets[t.k][r])QS.push(sets[t.k][r])});
  QS.forEach(q=>seen.add(q.text));store.set(seenKey,[...seen]);
}
/* ===== QUIZ ===== */
function show(id){["start","quiz","result"].forEach(s=>{const e=$(s);e.classList.toggle("hide",s!==id);if(s===id){e.classList.remove("pop");void e.offsetWidth;e.classList.add("pop")}})}
function readQ(){const B=BANDS[band];speak(QS[i].text+". "+B.opts.map(o=>o[1]).join(". "))}
function ask(){
  const B=BANDS[band];
  $("count").textContent="Question "+(i+1)+" of "+QS.length;
  $("prog").style.width=(i/QS.length*100)+"%";
  $("q").textContent=QS[i].text;
  const qe=$("q");qe.style.animation="none";void qe.offsetWidth;qe.style.animation="";
  $("back").disabled=i===0;
  if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();
  const o=$("opts");o.innerHTML="";
  B.opts.forEach((op,n)=>{
    const b=document.createElement("button"),e=document.createElement("span"),l=document.createElement("span"),k=document.createElement("span");
    e.className="e";e.textContent=op[0];l.textContent=op[1];k.className="k";k.textContent=n+1;
    b.append(e,l,k);
    b.onclick=ev=>{if(lock)return;lock=true;const r=b.getBoundingClientRect();b.classList.add("picked");burst(ev.clientX||r.left+r.width/2,ev.clientY||r.top+r.height/2);setTimeout(()=>{lock=false;pick(n+1)},380)};
    o.append(b);
  });
  if(autoRead)readQ();
}
function pick(v){
  const q=QS[i];answers[i]=q.rev?6-v:v;
  $("say").textContent=BANDS[band].says[Math.floor(Math.random()*BANDS[band].says.length)];snd(500+v*80);
  i++;if(i<QS.length)ask();else finish();
}
$("back").onclick=()=>{if(i>0&&!lock){i--;answers.length=i;$("say").textContent="No problem, have another go.";ask()}};
$("rd").onclick=readQ;
$("auto").onclick=()=>{autoRead=!autoRead;$("auto").setAttribute("aria-pressed",String(autoRead));if(autoRead)readQ()};
document.addEventListener("keydown",e=>{if($("quiz").classList.contains("hide")||e.target.tagName==="INPUT")return;const n=+e.key;if(n>=1&&n<=5){const b=$("opts").children[n-1];if(b)b.click()}else if(e.key==="Backspace"){e.preventDefault();$("back").click()}});
function start(){
  if(!band)return;
  name=$("name").value.trim();i=0;answers=[];
  autoRead=window.arcAutoRead===undefined?band==="little":window.arcAutoRead;$("auto").setAttribute("aria-pressed",String(autoRead));
  $("say").textContent=BANDS[band].first;
  $("keys").classList.toggle("hide",BANDS[band].young&&band==="little");
  buildQuiz();show("quiz");ask();
}
$("go").onclick=start;
$("name").addEventListener("keydown",e=>{if(e.key==="Enter")start()});
/* ===== EFFECTS ===== */
function burst(x,y){const em=["⭐","✨","💫","🌟"];for(let n=0;n<9;n++){const s=document.createElement("span");s.className="sp";s.textContent=em[n%4];const a=Math.random()*6.28,d=40+Math.random()*70;s.style.left=x+"px";s.style.top=y+"px";s.style.setProperty("--dx",Math.cos(a)*d+"px");s.style.setProperty("--dy",Math.sin(a)*d+"px");document.body.append(s);setTimeout(()=>s.remove(),900)}}
function confetti(c){const em=["🎉","⭐","✨","💛","🌈","🎊","🟣","🟡","🔴"];for(let n=0;n<c;n++){const s=document.createElement("span");s.className="cf";s.textContent=em[Math.floor(Math.random()*em.length)];s.style.left=Math.random()*100+"vw";s.style.fontSize=(14+Math.random()*18)+"px";s.style.setProperty("--x",(Math.random()*160-80)+"px");s.style.animationDuration=(2.5+Math.random()*2.5)+"s";s.style.animationDelay=(Math.random()*1.2)+"s";document.body.append(s);setTimeout(()=>s.remove(),7000)}}
function sparkles(){const b=$("starbox");for(let n=0;n<8;n++){const s=document.createElement("span");s.className="tw";s.textContent=n%2?"✨":"⭐";s.style.left=(Math.random()*90+2)+"%";s.style.top=(Math.random()*90)+"%";s.style.animationDelay=(Math.random()*2)+"s";s.style.fontSize=(12+Math.random()*12)+"px";b.append(s)}}
/* ===== SCORE DISPLAY (stars for under-12s, % for 12+) ===== */
const starsOf=p=>Math.max(1,Math.round(p/100*5*2)/2);
const young=()=>BANDS[band].young;
const fmt=p=>young()?starsOf(p)+"★":p+"%";
function countUp(){const els=[...document.querySelectorAll(".pct")];if(young()){els.forEach(el=>el.textContent=fmt(+el.dataset.p));return}const t0=performance.now()+700;(function f(t){const k=Math.max(0,Math.min(1,(t-t0)/1400)),e=1-Math.pow(1-k,3);els.forEach(el=>el.textContent=Math.round(el.dataset.p*e)+"%");if(k<1)requestAnimationFrame(f)})(performance.now())}
/* ===== STAR ===== */
const CX=180,CY=175,R=105,RI=48;
const pt=(a,r)=>[CX+r*Math.cos(a*Math.PI/180),CY+r*Math.sin(a*Math.PI/180)];
const kite=n=>{const a=-90+72*n;return[[CX,CY],pt(a-36,RI),pt(a,R),pt(a+36,RI)].map(p=>p[0].toFixed(1)+","+p[1].toFixed(1)).join(" ")};
const scl=p=>Math.max(.15,p/100);
function buildStar(){
  let s='<svg viewBox="0 0 360 350" role="img" aria-label="Your personality star">';
  TRAITS.forEach((t,n)=>{
    const a=-90+72*n,lp=pt(a,R+30);
    s+='<g class="seg" data-i="'+n+'" tabindex="0" role="button" aria-label="'+t.name+' '+fmt(pcts[n])+'">'
      +'<polygon class="dim" points="'+kite(n)+'"/>'
      +'<polygon class="lit" fill="'+t.color+'" points="'+kite(n)+'" style="transform:scale(0.01);transition-delay:'+(0.3+n*0.25)+'s" data-s="'+scl(pcts[n])+'"/>'
      +'<polygon class="ring" points="'+kite(n)+'"/></g>'
      +'<text class="ic" x="'+lp[0].toFixed(1)+'" y="'+(lp[1]-4).toFixed(1)+'">'+t.icon+'</text>'
      +'<text class="pct" x="'+lp[0].toFixed(1)+'" y="'+(lp[1]+17).toFixed(1)+'" data-p="'+pcts[n]+'">0</text>';
  });
  players.slice(-3).forEach((f,k)=>TRAITS.forEach((t,n)=>{s+='<polygon pointer-events="none" points="'+kite(n)+'" fill="none" stroke="'+FCOL[k]+'" stroke-width="3" stroke-dasharray="'+(6-k*2)+' 4" style="transform-box:view-box;transform-origin:180px 175px;transform:scale('+scl(f.p[n])+')"/>'}));
  s+='</svg>';
  $("starbox").innerHTML=s;sparkles();
  $("starbox").querySelectorAll(".seg").forEach(g=>{g.onclick=()=>select(+g.dataset.i);g.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();select(+g.dataset.i)}}});
  setTimeout(()=>$("starbox").querySelectorAll(".lit").forEach(p=>p.style.transform="scale("+p.dataset.s+")"),60);countUp();
}
function select(n){
  const t=TRAITS[n],p=pcts[n],y=young();
  $("starbox").querySelectorAll(".seg").forEach(g=>g.classList.toggle("sel",+g.dataset.i===n));
  $("chips").querySelectorAll("button").forEach((b,k)=>b.classList.toggle("sel",k===n));
  const lvl=p<40?0:p<70?1:2,lab=["Lower","Middle","Higher"][lvl],txt=(y?t.lv:t.lvo)[lvl];
  const d=$("detail");d.style.borderLeftColor=t.color;d.innerHTML="";d.classList.remove("anim");void d.offsetWidth;d.classList.add("anim");
  const h=document.createElement("h3");h.textContent=t.icon+" "+t.name+(y?"":" ("+t.sci+")")+": "+fmt(p);
  const st=document.createElement("div");st.className="stars";st.innerHTML='★★★★★<span class="f" style="width:'+(starsOf(p)/5*100)+'%">★★★★★</span>';
  const a=document.createElement("p");a.textContent=t.d;
  const b=document.createElement("p"),bb=document.createElement("b");bb.textContent=lab+" score: ";b.append(bb,document.createTextNode(txt));
  const fx=document.createElement("p");fx.textContent="🔬 "+FACT[t.k];
  const tp=document.createElement("p");tp.textContent="💡 "+(y?TIP:TIPO)[t.k];
  const rb=document.createElement("button");rb.className="ghost";rb.textContent="🔈 Read to me";rb.onclick=()=>speak(t.name+". "+t.d+" "+txt);
  d.append(h,st,a,b,fx,tp,rb);snd(400+n*100);
}
function resetDetail(){const d=$("detail");d.style.borderLeftColor="var(--accent)";d.innerHTML="<p>👆 Tap a point on the star or a trait button to see what it means.</p>"}
/* ===== RESULT ===== */
function headline(){
  const ord=pcts.map((p,n)=>n).sort((a,b)=>pcts[b]-pcts[a]),a=TRAITS[ord[0]],b=TRAITS[ord[1]],pa=PETS[a.k],pb=PETS[b.k],y=young();
  const who=name?name+", you’re":"You’re";
  if(pcts[ord[0]]===pcts[ord[1]])return{pet:pa[0]+pb[0],title:who+" a rare "+(y?pa[1]+"-"+pb[1]:pa[2]+"-"+pb[2])+" mix!",sub:"Your "+a.name+" and "+b.name+" sides are exactly level.",short:a.name+" + "+b.name+" mix"};
  const main=y?a.name+" "+pa[1]:"The "+pa[2];
  return{pet:pa[0],title:who+" "+(y?art(a.name)+" ":"")+main+"!",sub:y?"with a sprinkle of "+b.name+" "+pb[1]+" "+pb[0]:"with a strong "+b.name.toLowerCase()+" streak "+pb[0],short:y?art(a.name)+" "+main:main};
}
function finish(){
  $("prog").style.width="100%";
  const sums={};TRAITS.forEach(t=>sums[t.k]=[]);answers.forEach((v,n)=>sums[QS[n].t].push(v));
  pcts=TRAITS.map(t=>{const a=sums[t.k],avg=a.reduce((x,y)=>x+y,0)/a.length;return Math.round((avg-1)/4*100)});
  const H=headline();$("pet").textContent=H.pet;$("title").textContent=H.title;$("sub").textContent=H.sub;
  $("rhint").textContent=young()?"The bigger a colour, the more of that trait you have. Tap a point to find out more!":"Each point shows where you sit from 0 to 100%. Tap a point for details.";
  buildStar();
  const c=$("chips");c.innerHTML="";
  TRAITS.forEach((t,n)=>{const b=document.createElement("button");b.textContent=t.icon+" "+t.name+" "+fmt(pcts[n]);b.style.animationDelay=(1.3+n*0.12)+"s";b.onclick=()=>select(n);c.append(b)});
  resetDetail();
  // compare with other players
  const cm=$("cmp");
  if(players.length){cm.classList.remove("hide");cm.innerHTML="";const h=document.createElement("p");h.innerHTML="<b></b>";h.firstChild.textContent=(name||"You")+": solid colours.";cm.append(h);
    players.slice(-3).forEach((f,k)=>{const same=TRAITS.filter((t,n)=>Math.abs(pcts[n]-f.p[n])<=15).map(t=>t.icon+" "+t.name);const p=document.createElement("p");p.style.borderLeft="6px solid "+FCOL[k];p.style.paddingLeft="8px";p.textContent=f.n+" (outline): "+(same.length?"you are alike in "+same.join(", ")+".":"you’re very different, which makes a great team!");cm.append(p)});
  }else cm.classList.add("hide");
  // compare with last time
  const hist=store.get("wai_hist",[]),key=(name||"").toLowerCase(),prev=key?[...hist].reverse().find(h=>h.k===key&&h.b===band):null,tr=$("trend");
  if(prev){tr.classList.remove("hide");tr.innerHTML="";const h=document.createElement("p");h.innerHTML="<b>📈 Since last time</b> ";h.append(document.createTextNode("("+new Date(prev.d).toLocaleDateString("en-GB")+")"));tr.append(h);
    TRAITS.forEach((t,n)=>{const df=pcts[n]-prev.p[n],p=document.createElement("p");p.className="trend";p.textContent=t.icon+" "+t.name+": "+(Math.abs(df)<5?"about the same":df>0?"⬆️ up "+df:"⬇️ down "+(-df));tr.append(p)});
  }else tr.classList.add("hide");
  hist.push({k:key,b:band,d:Date.now(),p:pcts.slice()});store.set("wai_hist",hist.slice(-50));
  show("result");window.scrollTo(0,0);confetti(60);fan();
}
/* ===== RESULT ACTIONS ===== */
function cert(){
  const c=document.createElement("canvas");c.width=800;c.height=720;const x=c.getContext("2d"),cx=400,cy=410,R2=190,RI2=86,H=headline(),cs=getComputedStyle(document.body);
  x.fillStyle="#fff8e7";x.fillRect(0,0,800,720);x.strokeStyle=cs.getPropertyValue("--accent").trim()||"#7c4dff";x.lineWidth=12;x.strokeRect(14,14,772,692);
  x.fillStyle="#2b2250";x.textAlign="center";x.font="bold 38px sans-serif";x.fillText("🌟 Star Profile 🌟",400,78);
  x.font="28px sans-serif";x.fillText((name||"Superstar")+" is "+H.short+" "+H.pet,400,126);
  x.font="18px sans-serif";x.fillStyle="#7a7399";x.fillText(new Date().toLocaleDateString("en-GB"),400,156);
  const P=(a,r)=>[r*Math.cos(a*Math.PI/180),r*Math.sin(a*Math.PI/180)];
  TRAITS.forEach((t,n)=>{const a=-90+72*n;[[1,"#e6dfff"],[scl(pcts[n]),t.color]].forEach(([s,col])=>{x.beginPath();[[0,0],P(a-36,RI2),P(a,R2),P(a+36,RI2)].forEach((p,k)=>x[k?"lineTo":"moveTo"](cx+p[0]*s,cy+p[1]*s));x.closePath();x.fillStyle=col;x.fill();x.strokeStyle="#fff8e7";x.lineWidth=3;x.stroke()});
    const l=P(a,R2+48);x.fillStyle="#2b2250";x.font="34px sans-serif";x.fillText(t.icon,cx+l[0],cy+l[1]);x.font="bold 22px sans-serif";x.fillText(t.name+" "+fmt(pcts[n]),cx+l[0],cy+l[1]+30)});
  c.toBlob(b=>{if(certURL)URL.revokeObjectURL(certURL);certURL=URL.createObjectURL(b);const a=document.createElement("a");a.href=certURL;a.download=((name||"my")+"-star-profile.png").replace(/\s+/g,"-").toLowerCase();document.body.append(a);a.click();a.remove();setTimeout(()=>{URL.revokeObjectURL(certURL);certURL=null},4000)});
}
$("cert").onclick=cert;
$("share").onclick=()=>{const H=headline(),t=(name||"I")+(name?" is ":" am ")+H.short+" "+H.pet+"\n"+TRAITS.map((t,n)=>t.icon+" "+t.name+": "+fmt(pcts[n])).join("\n")+"\nFrom the Who Am I? Star Quiz";
  if(navigator.clipboard)navigator.clipboard.writeText(t).then(()=>toast("Copied! 📋"),()=>toast("Couldn’t copy, sorry"));else toast("Copy isn’t supported here")};
$("prt").onclick=()=>window.print();
$("clr").onclick=()=>{try{Object.keys(localStorage).filter(k=>k.startsWith("wai_")).forEach(k=>localStorage.removeItem(k))}catch(e){}$("trend").classList.add("hide");toast("Saved results cleared")};
$("fr").onclick=()=>{players.push({n:name||"Player "+(players.length+1),p:pcts.slice()});$("fnote").textContent="Player "+(players.length+1)+", it’s your turn! Type your name, pick your age and play.";$("name").value="";show("start");window.scrollTo(0,0);$("name").focus()};
$("again").onclick=()=>{players=[];$("fnote").textContent="";$("name").value="";show("start");window.scrollTo(0,0)};
