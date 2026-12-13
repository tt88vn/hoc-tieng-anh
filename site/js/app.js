// App học tiếng Anh cơ bản. Dữ liệu nằm ở các file data-*.js, nạp trước file này.
{
const {GROUPS,G,TF,P,PAT,VOCAB,SOUNDS,DIALOGUES}=window;
const $=s=>document.querySelector(s);
const $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const rnd=a=>a[Math.floor(Math.random()*a.length)];
const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/đ/g,'d');
const pad=n=>String(n).padStart(2,'0');
const dayStr=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const today=()=>dayStr(new Date());
const DAY=864e5;
const SPK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l5 4V5L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 8v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z"/></svg>';
const MIC='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.9V21h2v-3.1a7 7 0 0 0 6-6.9h-2z"/></svg>';

/* ================= TRẠNG THÁI ================= */
const DEF={xp:0,streak:0,tab:'grammar',accent:'en-US',rate:'1',done:[],fav:[],vt:'all',best:0,days:[],srs:{},tests:{},place:null,newDay:null,sync:null,updated:0};
let st=Object.assign({},DEF);
try{Object.assign(st,JSON.parse(localStorage.getItem('eng-basic')||'{}'))}catch(e){}
for(const k of ['done','fav','days'])if(!Array.isArray(st[k]))st[k]=[];
for(const k of ['srs','tests'])if(!st[k]||typeof st[k]!=='object')st[k]={};
const listeners=[];
function save(){st.updated=Date.now();try{localStorage.setItem('eng-basic',JSON.stringify(st))}catch(e){}listeners.forEach(f=>f())}
function markDay(){const t=today();if(!st.days.includes(t)){st.days.push(t);if(st.days.length>400)st.days=st.days.slice(-400)}}
function dayStreak(){
  const set=new Set(st.days);let d=new Date(),n=0;
  if(!set.has(dayStr(d)))d=new Date(Date.now()-DAY);
  while(set.has(dayStr(d))){n++;d=new Date(d.getTime()-DAY)}
  return n;
}
const dueCount=()=>queue().all.length;
function showStats(){$('#sXP').textContent=st.xp;$('#sDays').textContent=dayStreak();$('#sDue').textContent=dueCount()}
function mark(ok,pts=10){if(ok){st.xp+=pts;st.streak++}else st.streak=0;markDay();save();showStats()}

/* ================= GIỌNG ĐỌC ================= */
const synth=window.speechSynthesis;
let voices=[];
const loadVoices=()=>{try{voices=synth?synth.getVoices():[]}catch(e){voices=[]}};
loadVoices();
if(synth&&'onvoiceschanged' in synth)synth.onvoiceschanged=loadVoices;
if(!synth)$('#voiceNote').textContent='Trình duyệt này không hỗ trợ giọng đọc.';
function speak(text,onend,o={}){
  if(!synth){onend&&onend();return}
  try{
    const u=new SpeechSynthesisUtterance(text);
    u.lang=st.accent;u.rate=+st.rate*(o.rate||1);u.pitch=o.pitch||1;
    const list=voices.filter(v=>v.lang.replace('_','-')===st.accent);
    const pool=list.length?list:voices.filter(v=>v.lang.startsWith('en'));
    if(pool.length)u.voice=pool[(o.voice||0)%pool.length];
    if(onend){u.onend=onend;u.onerror=onend}
    synth.speak(u);
  }catch(e){onend&&onend()}
}
const stop=()=>{try{synth&&synth.cancel()}catch(e){}};
$('#accent').value=st.accent;$('#rate').value=st.rate;
$('#accent').onchange=e=>{st.accent=e.target.value;save()};
$('#rate').onchange=e=>{st.rate=e.target.value;save()};

/* ================= NHẬN GIỌNG NÓI (CHẤM PHÁT ÂM) ================= */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
$('#micNote').textContent=SR?'':'Luyện nói cần Chrome (Android, máy tính) hoặc Safari (iPhone).';
const ONES=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'];
const TENS=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
function numWords(n){
  n=+n;if(n<20)return ONES[n];if(n<100)return TENS[Math.floor(n/10)]+(n%10?' '+ONES[n%10]:'');
  if(n<1000)return ONES[Math.floor(n/100)]+' hundred'+(n%100?' '+numWords(n%100):'');
  return String(n).split('').map(d=>ONES[d]).join(' ');
}
function tokens(s){
  s=norm(s).replace(/[’‘]/g,"'")
   .replace(/(\d+):(\d+)/g,(m,a,b)=>a+' '+(b==='00'?'':b))
   .replace(/\d+/g,m=>' '+numWords(m)+' ')
   .replace(/n't\b/g,' not').replace(/'m\b/g,' am').replace(/'re\b/g,' are').replace(/'ll\b/g,' will').replace(/'ve\b/g,' have').replace(/'d\b/g,' would')
   .replace(/\b(it|that|what|he|she|there|here|where|who|how)'s\b/g,'$1 is').replace(/\blet's\b/g,'let us').replace(/'s\b/g,'')
   .replace(/\bok\b/g,'okay').replace(/-/g,' ').replace(/[^a-z' ]/g,' ');
  return s.split(/\s+/).filter(Boolean);
}
function align(target,heard){
  const a=tokens(target),b=tokens(heard),n=a.length,m=b.length;
  const dp=Array.from({length:n+1},()=>new Array(m+1).fill(0));
  for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)dp[i][j]=a[i]===b[j]?dp[i+1][j+1]+1:Math.max(dp[i+1][j],dp[i][j+1]);
  const ok=new Array(n).fill(false);let i=0,j=0;
  while(i<n&&j<m){if(a[i]===b[j]){ok[i]=true;i++;j++}else if(dp[i+1][j]>=dp[i][j+1])i++;else j++}
  return {words:a,ok,score:n?Math.round(100*ok.filter(Boolean).length/n):0};
}
let recActive=null;
function recognize(target,out,btn){
  return new Promise(res=>{
    if(!SR){out.innerHTML='<span class="bad">Trình duyệt này chưa hỗ trợ nhận giọng nói. Hãy mở app bằng Chrome trên Android/máy tính hoặc Safari trên iPhone.</span>';return res(null)}
    if(recActive){try{recActive.abort()}catch(e){}}
    stop();
    let r;try{r=new SR()}catch(e){out.textContent='Không mở được micro.';return res(null)}
    recActive=r;r.lang=st.accent;r.interimResults=false;r.maxAlternatives=5;r.continuous=false;
    let got=false,errd=false;
    btn&&btn.classList.add('rec');
    out.innerHTML='<span class="live">Đang nghe... hãy nói câu trên</span>';
    r.onresult=e=>{
      got=true;
      const alts=[...e.results[0]].map(x=>x.transcript);
      let best=null,heard='';
      for(const h of alts){const a=align(target,h);if(!best||a.score>best.score){best=a;heard=h}}
      const cls=best.score>=85?'good':best.score>=60?'mid':'low';
      out.innerHTML=`<span class="score ${cls}">${best.score}%</span> ${best.words.map((w,i)=>`<span class="${best.ok[i]?'w-ok':'w-bad'}">${esc(w)}</span>`).join(' ')}<div class="heard">App nghe được: "${esc(heard)}"</div>`;
      if(best.score>=80)mark(true,10);else{markDay();save();showStats()}
      res(best.score);
    };
    r.onerror=e=>{errd=true;
      const m={'not-allowed':'Bạn chưa cho phép dùng micro. Bấm biểu tượng ổ khóa trên thanh địa chỉ để bật quyền micro rồi thử lại.','service-not-allowed':'Trình duyệt không cho dùng nhận giọng nói ở đây. Hãy mở app ở trang web riêng (GitHub Pages) bằng Chrome hoặc Safari.','no-speech':'Không nghe thấy gì. Bấm micro rồi nói to, rõ hơn.','audio-capture':'Không tìm thấy micro trên thiết bị.','network':'Nhận giọng nói cần kết nối mạng.','aborted':''};
      out.innerHTML=`<span class="bad">${esc(m[e.error]??('Lỗi micro: '+e.error))}</span>`;res(null)};
    r.onend=()=>{btn&&btn.classList.remove('rec');if(recActive===r)recActive=null;if(!got&&!errd){out.innerHTML='<span class="bad">Không nghe rõ, thử lại nhé.</span>';res(null)}};
    try{r.start()}catch(e){btn&&btn.classList.remove('rec');out.textContent='Không mở được micro.';res(null)}
  });
}

/* nút loa, micro, lưu câu dùng chung toàn app */
const micBtn=t=>`<button class="mic" data-mic="${esc(t)}" aria-label="Luyện nói: ${esc(t)}">${MIC}</button>`;
const spkBtn=t=>`<button class="spk" data-say="${esc(t)}" aria-label="Nghe: ${esc(t)}">${SPK}</button>`;
const exRow=([en,vi,tip])=>{const fav=st.fav.includes(en);return `<div class="ex"><div class="t"><div class="en">${esc(en)}</div><div class="vi">${esc(vi)}</div>${tip?`<div class="tip">${esc(tip)}</div>`:''}</div><button class="star" data-fav="${esc(en)}" aria-pressed="${fav}" aria-label="Lưu câu vào ôn tập">${fav?'★':'☆'}</button>${micBtn(en)}${spkBtn(en)}</div>`};
document.addEventListener('click',e=>{
  const s=e.target.closest('[data-say]');if(s){stop();speak(s.dataset.say);return}
  const m=e.target.closest('[data-mic]');
  if(m){
    const row=m.closest('.ex,.vrow,.prow,[data-row]')||m.parentElement;
    let out=row.nextElementSibling;
    if(!out||!out.classList.contains('pron')){out=document.createElement('div');out.className='pron';row.after(out)}
    recognize(m.dataset.mic,out,m);return;
  }
  const f=e.target.closest('[data-fav]');
  if(f){const en=f.dataset.fav,i=st.fav.indexOf(en);
    if(i>=0){st.fav.splice(i,1);delete st.srs['p:'+en]}else{st.fav.push(en);addCard('p:'+en)}
    save();showStats();
    const on=st.fav.includes(en);$$('[data-fav]').forEach(x=>{if(x.dataset.fav===en){x.setAttribute('aria-pressed',on);x.textContent=on?'★':'☆'}});
    if(tSub==='fav'&&!$('#talk').hidden)renderP();return}
  const hid=e.target.closest('.hide-en .en');if(hid){const r=hid.closest('.ex');r.classList.add('show');speak(r.querySelector('[data-say]').dataset.say)}
});

/* ================= BÀI KIỂM TRA DÙNG CHUNG ================= */
function runTest(box,qs,title,onDone,onAnswer){
  let i=0,right=0;const wrong=[];
  const show=()=>{
    if(i>=qs.length){
      const pct=Math.round(100*right/qs.length);
      box.innerHTML=`<div class="test"><h3>${esc(title)}: xong</h3><div class="bigscore">${right}/${qs.length} <small>(${pct}%)</small></div><div id="tAfter"></div>
      ${wrong.length?`<h4>Câu sai, xem lại</h4>${wrong.map(w=>`<div class="ex"><div class="t"><div class="en">${esc(w.full)}</div><div class="vi">${esc(w.t)}</div></div>${spkBtn(w.full)}</div>`).join('')}`:'<p>Bạn làm đúng tất cả!</p>'}</div>`;
      onDone&&onDone(pct,right,qs.length,box.querySelector('#tAfter'));return}
    const it=qs[i],q=it.q,ord=shuffle(q[1].map((o,k)=>({o,k})));
    box.innerHTML=`<div class="test"><div class="tprog"><i style="width:${100*i/qs.length}%"></i></div><div class="tmeta">Câu ${i+1}/${qs.length} · ${esc(it.t)}</div><div class="tq">${esc(q[0])}</div><div class="opts big">${ord.map(x=>`<button data-k="${x.k}">${esc(x.o)}</button>`).join('')}</div><div class="fb" aria-live="polite"></div></div>`;
    box.querySelector('.opts').onclick=e=>{
      const b=e.target.closest('[data-k]');if(!b||box.dataset.lock)return;box.dataset.lock=1;
      const ok=+b.dataset.k===q[2];const full=fullAns(q);
      box.querySelectorAll('[data-k]').forEach(x=>{if(+x.dataset.k===q[2])x.classList.add('ok')});
      if(ok)right++;else{b.classList.add('bad');wrong.push({full,t:it.t})}
      onAnswer&&onAnswer(it,ok);
      const fb=box.querySelector('.fb');fb.textContent=ok?'Chính xác!':'Đáp án: '+full;fb.style.color=ok?'var(--ok)':'var(--bad)';
      mark(ok,5);
      setTimeout(()=>{delete box.dataset.lock;i++;show()},ok?700:1600);
    };
  };
  show();
}
const fullAns=q=>q[0].replace('___',q[1][q[2]]).replace(/\s*\(.*\)$/,'').replace(/^.*→\s*/,'');
const groupQs=gid=>G.filter(g=>g.grp===gid).flatMap(g=>g.q.map(q=>({q,t:g.name,id:g.id})));

/* ================= NGỮ PHÁP ================= */
G.forEach((g,i)=>g.n=i+1);
const gById=id=>G.find(g=>g.id===id);
let gCur=null,gGroup='all';
const gq=()=>norm($('#gSearch').value.trim());
const gMatch=g=>{const q=gq();return(gGroup==='all'||g.grp===gGroup)&&(!q||norm(g.name+' '+g.k+' '+g.lead).includes(q))};
function renderGChips(){$('#gChips').innerHTML=[{id:'all',name:'Tất cả'},...GROUPS].map(x=>`<button data-gg="${x.id}" aria-current="${x.id===gGroup}">${esc(x.name)}</button>`).join('')}
function renderSide(){
  $('#gSide').innerHTML=GROUPS.map(gr=>{
    const items=G.filter(g=>g.grp===gr.id&&gMatch(g));if(!items.length)return'';
    return `<h4>${esc(gr.name)}</h4>`+items.map(g=>`<button data-g="${g.id}" aria-current="${g.id===gCur}">${g.n}. ${esc(g.name)}${st.done.includes(g.id)?'<span class="tick">✓</span>':''}</button>`).join('');
  }).join('')||'<p class="empty">Không có chủ điểm phù hợp.</p>';
}
function renderIndex(){
  const rec=st.place&&st.place.start;
  const html=GROUPS.map(gr=>{
    const items=G.filter(g=>g.grp===gr.id&&gMatch(g));if(!items.length)return'';
    const dn=G.filter(g=>g.grp===gr.id&&st.done.includes(g.id)).length,tot=G.filter(g=>g.grp===gr.id).length;
    const best=st.tests['g:'+gr.id];
    return `<div class="grp"><div class="grph"><h3>${esc(gr.name)} <small>${dn}/${tot} bài${best!=null?` · kiểm tra ${best}%`:''}</small></h3><button class="mini" data-gtest="${gr.id}">Kiểm tra nhóm</button></div><p>${esc(gr.d)}${rec===gr.id?' · <b class="hl">Nên bắt đầu từ đây</b>':''}</p><div class="cards">${items.map(g=>`<button data-g="${g.id}" style="--c:${gr.c}" class="${st.done.includes(g.id)?'done':''}"><b>${g.n}. ${esc(g.name)}${st.done.includes(g.id)?' ✓':''}</b><span>${esc(g.f[0])}</span></button>`).join('')}</div></div>`;
  }).join('');
  $('#gPanel').innerHTML=`<h2>Mục lục ngữ pháp</h2><p class="lead">${G.length} chủ điểm từ cơ bản đến mở rộng. Tìm kiếm hoặc chọn nhóm để lọc nhanh. Làm đúng hết bài luyện để đánh dấu đã học.${st.place?'':' Chưa biết bắt đầu từ đâu? Làm <a href="#review" data-go-test>bài kiểm tra trình độ</a>.'}</p>${html||'<p class="empty">Không tìm thấy chủ điểm nào. Thử từ khóa khác, ví dụ: thì, so sánh, if.</p>'}`;
}
function renderTopic(){
  const g=gById(gCur),i=G.indexOf(g),pv=G[i-1],nx=G[i+1],gr=GROUPS.find(x=>x.id===g.grp);
  $('#gPanel').innerHTML=`<div class="jump"><button data-act="idx">Mục lục</button><select id="gJump" aria-label="Chuyển nhanh chủ điểm">${GROUPS.map(gp=>`<optgroup label="${esc(gp.name)}">${G.filter(x=>x.grp===gp.id).map(x=>`<option value="${x.id}"${x.id===g.id?' selected':''}>${x.n}. ${esc(x.name)}</option>`).join('')}</optgroup>`).join('')}</select></div>
  <div class="crumb">${esc(gr.name)} · Bài ${g.n}/${G.length}</div>
  <h2>${esc(g.name)}</h2><p class="lead">${esc(g.lead)}</p>
  <div class="formula">${g.f.map(x=>`<div>${esc(x)}</div>`).join('')}</div>
  <div class="note">${esc(g.note)}</div>
  <h3>Ví dụ</h3>${g.ex.map(exRow).join('')}
  <h3>Luyện nhanh</h3>${g.q.map((q,qi)=>`<div class="q" data-q="${qi}"><p>${esc(q[0])}</p><div class="opts">${q[1].map((o,oi)=>`<button data-o="${oi}">${esc(o)}</button>`).join('')}</div><div class="fb"></div></div>`).join('')}
  <div class="pn">${pv?`<button data-g="${pv.id}"><span>‹ Bài trước</span><b>${esc(pv.name)}</b></button>`:''}${nx?`<button class="nx" data-g="${nx.id}"><span>Bài tiếp ›</span><b>${esc(nx.name)}</b></button>`:''}</div>`;
  $('#gJump').onchange=e=>openTopic(e.target.value);
}
function renderG(){renderGChips();renderSide();gCur?renderTopic():renderIndex()}
function openTopic(id,noHash){
  gCur=id&&gById(id)?id:null;renderSide();gCur?renderTopic():renderIndex();
  if(!noHash){const h=gCur?'g-'+gCur:'grammar';if(location.hash.slice(1)!==h)history.pushState(null,'','#'+h)}
  if($('#grammar').getBoundingClientRect().top<0)$('#grammar').scrollIntoView({block:'start'});
}
function groupTest(gid){
  const gr=GROUPS.find(x=>x.id===gid);gCur=null;renderSide();
  const qs=shuffle(groupQs(gid)).slice(0,12);
  $('#gPanel').innerHTML='<div class="jump"><button data-act="idx">‹ Mục lục</button></div><div id="gTest"></div>';
  runTest($('#gTest'),qs,'Kiểm tra: '+gr.name,(pct,r,n,after)=>{
    const prev=st.tests['g:'+gid];if(prev==null||pct>prev)st.tests['g:'+gid]=pct;save();
    after.innerHTML=`<p>${pct>=80?'Rất tốt! Bạn đã nắm vững nhóm này.':pct>=50?'Khá ổn. Hãy xem lại các câu sai bên dưới.':'Bạn nên học lại các bài trong nhóm này.'}</p><button class="btn" data-gtest="${gid}">Làm lại</button> <button class="btn alt" data-act="idx">Về mục lục</button>`;
  });
}
$('#gChips').onclick=e=>{const b=e.target.closest('[data-gg]');if(b){gGroup=b.dataset.gg;renderGChips();renderSide();if(gCur)openTopic(null);else renderIndex()}};
$('#gSearch').oninput=()=>{renderSide();if(gCur&&innerWidth<=860)openTopic(null);else if(!gCur)renderIndex()};
$('#gSearch').onkeydown=e=>{if(e.key==='Enter'){const f=G.find(gMatch);if(f)openTopic(f.id)}};
$('#gSide').onclick=e=>{const b=e.target.closest('[data-g]');if(b)openTopic(b.dataset.g)};
$('#gPanel').onclick=e=>{
  const t=e.target.closest('[data-gtest]');if(t){groupTest(t.dataset.gtest);return}
  if(e.target.closest('[data-go-test]')){e.preventDefault();rSub='test';go('review');return}
  const nav=e.target.closest('[data-g]');if(nav){openTopic(nav.dataset.g);return}
  if(e.target.closest('[data-act=idx]')){openTopic(null);return}
  const b=e.target.closest('[data-o]');if(!b)return;
  const box=b.closest('.q');if(box.dataset.done)return;
  const g=gById(gCur),q=g.q[+box.dataset.q],ok=+b.dataset.o===q[2];
  box.dataset.done=ok?'1':'0';
  box.querySelectorAll('[data-o]').forEach(x=>{if(+x.dataset.o===q[2])x.classList.add('ok')});
  if(!ok)b.classList.add('bad');
  const full=fullAns(q);
  const fb=box.querySelector('.fb');fb.textContent=ok?'Chính xác!':'Chưa đúng. Đáp án: '+full;fb.style.color=ok?'var(--ok)':'var(--bad)';
  mark(ok);if(ok)speak(full);
  const all=$$('#gPanel .q');
  if(all.every(x=>x.dataset.done==='1')&&!st.done.includes(gCur)){st.done.push(gCur);save();renderSide();fb.textContent+=' Bạn đã hoàn thành bài này ✓'}
};

/* ================= TỪ VỰNG + ÂM KHÓ ================= */
const ALLV=VOCAB.flatMap(t=>t.words.map(w=>({w:w[0],vi:w[1],ipa:w[2],id:w[3],topic:t.name})));
const vById=Object.fromEntries(ALLV.map(v=>[v.id,v]));
let vSub='words',vTopic=VOCAB[0].name,sCur=null;
function renderV(){
  $$('#vSub button').forEach(b=>b.setAttribute('aria-current',b.dataset.s===vSub));
  $('#vWords').hidden=vSub!=='words';$('#vSounds').hidden=vSub!=='sounds';
  vSub==='words'?renderWords():renderSounds();
}
function renderWords(){
  $('#vCats').innerHTML=VOCAB.map(t=>`<button data-vt="${esc(t.name)}" aria-current="${t.name===vTopic}">${esc(t.name)} · ${t.words.length}</button>`).join('');
  const q=norm($('#vSearch').value.trim());
  const list=q?ALLV.filter(v=>norm(v.w+' '+v.vi).includes(q)):ALLV.filter(v=>v.topic===vTopic);
  const inCards=list.filter(v=>st.srs['v:'+v.id]).length;
  $('#vInfo').innerHTML=q?`${list.length} kết quả trong ${ALLV.length} từ`:`${list.length} từ · ${inCards} từ đã có trong ôn tập`+(inCards<list.length?` <button class="mini" data-vadd="all">Thêm cả chủ đề vào ôn tập</button>`:'');
  $('#vList').innerHTML=list.map(v=>{const on=!!st.srs['v:'+v.id];return `<div class="vrow"><div class="t"><div class="en">${esc(v.w)} <span class="ipa">/${esc(v.ipa)}/</span></div><div class="vi">${esc(v.vi)}${q?` · <small>${esc(v.topic)}</small>`:''}</div></div><button class="add" data-vadd="${esc(v.id)}" aria-pressed="${on}" aria-label="${on?'Đã có trong ôn tập':'Thêm vào ôn tập'}">${on?'✓':'+'}</button>${micBtn(v.w)}${spkBtn(v.w)}</div>`}).join('')||'<p class="empty">Không tìm thấy từ nào.</p>';
}
$('#vSub').onclick=e=>{const b=e.target.closest('[data-s]');if(b){vSub=b.dataset.s;renderV()}};
$('#vCats').onclick=e=>{const b=e.target.closest('[data-vt]');if(b){vTopic=b.dataset.vt;$('#vSearch').value='';renderWords()}};
$('#vSearch').oninput=renderWords;
$('#vWords').addEventListener('click',e=>{
  const a=e.target.closest('[data-vadd]');if(!a)return;
  if(a.dataset.vadd==='all'){ALLV.filter(v=>v.topic===vTopic).forEach(v=>addCard('v:'+v.id))}
  else{const k='v:'+a.dataset.vadd;if(st.srs[k])delete st.srs[k];else addCard(k)}
  save();showStats();renderWords();
});
function renderSounds(){
  const box=$('#vSounds');
  if(!sCur){
    box.innerHTML=`<p class="lead">Những âm người Việt hay đọc sai nhất. Mỗi bài có mẹo đặt lưỡi, môi, các cặp từ dễ nhầm để luyện nghe và nói. Phiên âm theo giọng Anh Mỹ.</p><div class="cards">${SOUNDS.map(s=>`<button data-snd="${s.id}" class="${st.tests['s:'+s.id]>=80?'done':''}"><b>${esc(s.name)}</b><span>${esc(s.pairs.slice(0,3).map(p=>p.join(' / ')).join(', '))}${st.tests['s:'+s.id]!=null?` · nghe đúng ${st.tests['s:'+s.id]}%`:''}</span></button>`).join('')}</div>`;
    return;
  }
  const s=SOUNDS.find(x=>x.id===sCur),i=SOUNDS.indexOf(s),nx=SOUNDS[i+1];
  box.innerHTML=`<div class="jump"><button data-snd="">‹ Danh sách âm</button></div>
  <h2>${esc(s.name)}</h2><div class="note">${esc(s.tip)}</div>
  <h3>Cặp từ dễ nhầm</h3><p class="lead">Nghe từng từ, rồi bấm micro để nói. App sẽ chấm xem bạn nói có đúng từ đó không.</p>
  <div class="pairs">${s.pairs.map(([a,b])=>`<div class="pair"><div class="prow" data-row><b>${esc(a)}</b>${micBtn(a)}${spkBtn(a)}</div><span class="vs">vs</span><div class="prow" data-row><b>${esc(b)}</b>${micBtn(b)}${spkBtn(b)}</div></div>`).join('')}</div>
  <h3>Luyện thêm</h3>${s.words.map(w=>`<div class="ex"><div class="t"><div class="en">${esc(w)}</div></div>${micBtn(w)}${spkBtn(w)}</div>`).join('')}
  <h3>Nghe và chọn đúng từ</h3><div class="stage small" id="sQuiz"></div>
  ${nx?`<div class="pn"><button class="nx" data-snd="${nx.id}"><span>Bài tiếp ›</span><b>${esc(nx.name)}</b></button></div>`:''}`;
  soundQuiz(s);
}
function soundQuiz(s){
  const box=$('#sQuiz');let n=0,right=0;const N=8;
  const round=()=>{
    if(n>=N){const pct=Math.round(100*right/N);const p=st.tests['s:'+s.id];if(p==null||pct>p)st.tests['s:'+s.id]=pct;save();
      box.innerHTML=`<div class="mid">Bạn nghe đúng ${right}/${N}</div><p>${pct>=80?'Tai bạn đã phân biệt tốt hai âm này!':'Nghe lại các cặp từ phía trên rồi thử lần nữa nhé.'}</p><button class="w" data-sq="again">Làm lại</button>`;return}
    const pair=rnd(s.pairs),ans=rnd(pair);let lock=0;
    box.innerHTML=`<p class="sub">Câu ${n+1}/${N}: bấm nghe rồi chọn từ bạn nghe được.</p><button class="play" data-say="${esc(ans)}">${SPK} Nghe</button><div class="choices" style="margin-top:12px">${shuffle(pair).map(w=>`<button data-w="${esc(w)}">${esc(w)}</button>`).join('')}</div><div class="msg"></div>`;
    setTimeout(()=>speak(ans),250);
    box.querySelector('.choices').onclick=e=>{const b=e.target.closest('[data-w]');if(!b||lock)return;lock=1;
      const ok=b.dataset.w===ans;if(ok)right++;mark(ok,5);
      b.classList.add(ok?'ok':'bad');if(!ok)box.querySelector(`[data-w="${CSS.escape(ans)}"]`).classList.add('ok');
      box.querySelector('.msg').textContent=ok?'Đúng rồi!':'Từ đó là "'+ans+'"';
      n++;setTimeout(round,ok?900:1600)};
  };
  box.onclick=e=>{if(e.target.closest('[data-sq=again]'))soundQuiz(s)};
  round();
}
$('#vSounds').addEventListener('click',e=>{const b=e.target.closest('[data-snd]');if(b){sCur=b.dataset.snd||null;stop();renderSounds();$('#vocab').scrollIntoView({block:'start'})}});

/* ================= GIAO TIẾP ================= */
const catNames=Object.keys(P);
let tSub='topic',cat=catNames[0],playing=false;
const ALLP=catNames.flatMap(c=>P[c].map(x=>[...x,c])).concat(PAT.flatMap(p=>p.ex.map(x=>[x[0],x[1],null,'Mẫu câu'])));
const pByEn=new Map(ALLP.map(x=>[x[0],x]));
function renderP(){
  $$('#tSub button').forEach(b=>b.setAttribute('aria-current',b.dataset.s===tSub));
  $('#cats').hidden=tSub!=='topic';
  $('#cats').innerHTML=catNames.map(c=>`<button data-c="${esc(c)}" aria-current="${c===cat}">${esc(c)} · ${P[c].length}</button>`).join('');
  const q=norm($('#search').value.trim());
  const f=x=>!q||norm(x[0]+' '+x[1]).includes(q);
  let html='',n=0;
  if(tSub==='pattern'){
    const ps=PAT.filter(p=>!q||norm(p.p+' '+p.m+' '+p.ex.map(e=>e.join(' ')).join(' ')).includes(q));n=ps.length;
    html=ps.map(p=>`<div class="pat"><h3>${esc(p.p)}</h3><p class="m">${esc(p.m)}</p>${p.ex.map(exRow).join('')}${p.tip?`<p class="m" style="margin-top:8px">${esc(p.tip)}</p>`:''}</div>`).join('');
    $('#cnt').textContent=n+' mẫu câu';
    if(!n)html='<p class="empty">Không tìm thấy mẫu câu nào.</p>';
  }else{
    const items=tSub==='fav'?st.fav.map(en=>pByEn.get(en)||[en,'']).filter(f):(q?ALLP.filter(f):P[cat]);
    n=items.length;html=`<div class="phr">${items.map(exRow).join('')}</div>`;
    $('#cnt').textContent=tSub==='fav'?(n?n+' câu đã lưu, tự động có trong mục Ôn tập':''):(q?n+' kết quả trong tất cả chủ đề':n+' câu · tổng cộng '+ALLP.length+' câu và mẫu câu');
    if(!n)html=`<p class="empty">${tSub==='fav'?'Chưa có câu nào. Bấm ☆ cạnh một câu để lưu lại và ôn sau.':'Không tìm thấy câu nào.'}</p>`;
  }
  $('#phr').innerHTML=html;
  $('#phr').classList.toggle('hide-en',$('#hideEn').checked);
}
$('#tSub').onclick=e=>{const b=e.target.closest('[data-s]');if(b){tSub=b.dataset.s;stopPlay();renderP()}};
$('#cats').onclick=e=>{const b=e.target.closest('[data-c]');if(b){cat=b.dataset.c;$('#search').value='';stopPlay();renderP()}};
$('#search').oninput=renderP;
$('#hideEn').onchange=renderP;
function stopPlay(){playing=false;stop();$$('.ex.playing').forEach(x=>x.classList.remove('playing'))}
$('#stopAll').onclick=stopPlay;
$('#playAll').onclick=()=>{
  stopPlay();playing=true;
  const rows=$$('#phr .ex');let i=0;
  const next=()=>{
    rows.forEach(r=>r.classList.remove('playing'));
    if(!playing||i>=rows.length){playing=false;return}
    const r=rows[i++];r.classList.add('playing');r.scrollIntoView({block:'nearest'});
    speak(r.querySelector('[data-say]').dataset.say,()=>setTimeout(next,1500));
  };next();
};

/* ================= HỘI THOẠI NHẬP VAI ================= */
let dCur=null,dRun=null;
function renderD(){
  const box=$('#dBox');
  if(!dCur){
    box.innerHTML=`<p class="lead">Chọn một tình huống, chọn vai của bạn. App đọc lời nhân vật kia, đến lượt bạn thì nói câu của mình vào micro để được chấm điểm.</p><div class="cards">${DIALOGUES.map(d=>{const b=st.tests['d:'+d.id];return `<button data-dlg="${d.id}" class="${b>=80?'done':''}"><b>${esc(d.title)}</b><span>${esc(d.level)} · ${d.lines.length} câu · ${esc(d.roles.join(' và '))}${b!=null?` · điểm ${b}%`:''}</span></button>`}).join('')}</div>`;return}
  const d=DIALOGUES.find(x=>x.id===dCur);
  box.innerHTML=`<div class="jump"><button data-dlg="">‹ Danh sách</button></div><h2>${esc(d.title)}</h2><p class="lead">${esc(d.level)} · Chọn cách luyện:</p>
  <div class="roles">${d.roles.map((r,i)=>`<button class="btn" data-role="${i}">Đóng vai ${esc(r)}</button>`).join('')}<button class="btn alt" data-role="listen">Nghe cả bài</button></div>
  <div id="dStage"></div>
  <h3>Toàn bộ hội thoại</h3>${d.lines.map(l=>`<div class="ex"><div class="t"><div class="who">${esc(d.roles[l[0]])}</div><div class="en">${esc(l[1])}</div><div class="vi">${esc(l[2])}</div></div>${micBtn(l[1])}${spkBtn(l[1])}</div>`).join('')}`;
}
function startRole(d,role){
  stop();const stage=$('#dStage');let i=0;const scores=[];dRun={};const run=dRun;
  const lineHtml=(l,mine)=>`<div class="bub ${mine?'me':''}"><div class="who">${esc(d.roles[l[0]])}${mine?' (bạn)':''}</div><div class="en">${esc(l[1])}</div><div class="vi">${esc(l[2])}</div></div>`;
  stage.innerHTML=`<div class="chat" id="dChat"></div><div id="dTurn"></div>`;
  const chat=$('#dChat'),turn=$('#dTurn');
  stage.scrollIntoView({block:'start'});
  const next=()=>{
    if(run!==dRun)return;
    if(i>=d.lines.length){
      if(role==='listen'){turn.innerHTML='<p class="msgline">Hết bài. Hãy thử đóng vai để luyện nói nhé.</p>';return}
      const sc=scores.filter(x=>x!=null);const avg=sc.length?Math.round(sc.reduce((a,b)=>a+b,0)/sc.length):0;
      const p=st.tests['d:'+d.id];if(sc.length&&(p==null||avg>p))st.tests['d:'+d.id]=avg;save();
      turn.innerHTML=`<div class="done-box"><div class="bigscore">${sc.length?avg+'%':'Xong!'}</div><p>${sc.length?(avg>=80?'Tuyệt vời, bạn nói rất rõ!':'Luyện lại những câu điểm thấp nhé.'):'Bạn chưa dùng micro, thử nói to để được chấm điểm.'}</p><button class="btn" data-role="${role}">Làm lại</button> <button class="btn alt" data-role="${1-role}">Đổi vai</button></div>`;return}
    const l=d.lines[i],mine=role!=='listen'&&l[0]===+role;
    if(!mine){
      chat.insertAdjacentHTML('beforeend',lineHtml(l,false));chat.lastElementChild.scrollIntoView({block:'nearest'});
      turn.innerHTML='<p class="msgline">Đang nghe...</p>';
      speak(l[1],()=>{i++;setTimeout(next,500)},{pitch:l[0]?1.15:.9,voice:l[0]});return}
    turn.innerHTML=`<div class="myturn"><div class="who">Lượt của bạn: hãy nói</div><div class="vi big">${esc(l[2])}</div><div class="en hidden" id="dAns">${esc(l[1])}</div>
      <div class="gbar">${SR?`<button class="play" id="dMic">${MIC} Bấm và nói</button>`:''}<button class="btn alt" id="dHint">Xem câu mẫu</button><button class="btn alt" data-say="${esc(l[1])}">Nghe mẫu</button><button class="btn" id="dNext">Tiếp ›</button></div><div class="pron" id="dOut">${SR?'':'Trình duyệt chưa hỗ trợ micro: hãy đọc to câu mẫu rồi bấm Tiếp.'}</div></div>`;
    let sc=null;
    $('#dHint').onclick=()=>$('#dAns').classList.remove('hidden');
    if(SR)$('#dMic').onclick=async()=>{const r=await recognize(l[1],$('#dOut'),$('#dMic'));if(r!=null){sc=Math.max(sc??0,r);$('#dAns').classList.remove('hidden')}};
    $('#dNext').onclick=()=>{scores.push(sc);chat.insertAdjacentHTML('beforeend',lineHtml(l,true)+(sc!=null?`<div class="bubscore">${sc}%</div>`:''));i++;next()};
  };
  next();
}
$('#dBox').addEventListener('click',e=>{
  const b=e.target.closest('[data-dlg]');if(b){dCur=b.dataset.dlg||null;dRun=null;stop();renderD();$('#dialog').scrollIntoView({block:'start'});return}
  const r=e.target.closest('[data-role]');if(r){const d=DIALOGUES.find(x=>x.id===dCur);startRole(d,r.dataset.role==='listen'?'listen':+r.dataset.role)}
});

/* ================= ÔN TẬP THÔNG MINH (LẶP LẠI NGẮT QUÃNG) ================= */
function addCard(k){if(!st.srs[k])st.srs[k]={due:0,iv:0,ef:2.5,reps:0,lapses:0,added:Date.now(),last:0}}
st.fav.forEach(en=>addCard('p:'+en));
function cardInfo(k){
  if(k.startsWith('v:')){const v=vById[k.slice(2)];return v?{kind:'v',front:v.w,ipa:v.ipa,back:v.vi,say:v.w}:null}
  const en=k.slice(2),p=pByEn.get(en);return {kind:'p',front:p?p[1]:'',back:en,say:en};
}
const NEW_PER_DAY=15;
function newLeft(){if(!st.newDay||st.newDay.d!==today())st.newDay={d:today(),n:0};return Math.max(0,NEW_PER_DAY-st.newDay.n)}
function queue(){
  const now=Date.now(),keys=Object.keys(st.srs).filter(k=>cardInfo(k));
  const due=keys.filter(k=>st.srs[k].reps>0&&st.srs[k].due<=now).sort((a,b)=>st.srs[a].due-st.srs[b].due);
  const fresh=keys.filter(k=>st.srs[k].reps===0&&st.srs[k].due<=now).sort((a,b)=>st.srs[a].added-st.srs[b].added).slice(0,newLeft());
  return {due,fresh,all:[...due,...fresh]};
}
const fmtIv=d=>d<1/24?Math.max(1,Math.round(d*1440))+' phút':d<1?Math.round(d*24)+' giờ':d<30?Math.round(d)+' ngày':Math.round(d/30)+' tháng';
function plan(c,g){
  let {iv,ef,reps}=c;
  if(g===0)return {iv:10/1440,ef:Math.max(1.3,ef-.2),reps:0,lapse:1};
  if(g===1)iv=reps===0?1/24:Math.max(1,iv*1.2),ef=Math.max(1.3,ef-.15);
  if(g===2)iv=reps===0?1:reps===1?3:iv*ef;
  if(g===3)iv=reps===0?4:Math.max(iv*ef*1.3,iv+1),ef=Math.min(3,ef+.15);
  return {iv,ef,reps:reps+1,lapse:0};
}
function grade(k,g){
  const c=st.srs[k],wasNew=c.reps===0&&!c.last,p=plan(c,g);
  Object.assign(c,{iv:p.iv,ef:p.ef,reps:p.reps,lapses:c.lapses+p.lapse,last:Date.now(),due:Date.now()+p.iv*DAY});
  if(wasNew){newLeft();st.newDay.n++}
  st.xp+=g?3:1;markDay();save();showStats();
}
let rSub='cards',sess=null;
function renderR(){
  $$('#rSub button').forEach(b=>b.setAttribute('aria-current',b.dataset.s===rSub));
  ({cards:renderCards,test:renderTests,prog:renderProg})[rSub]();
}
function renderCards(){
  const box=$('#rBox');
  if(sess){showCard();return}
  const q=queue(),total=Object.keys(st.srs).length,learned=Object.values(st.srs).filter(c=>c.iv>=21).length;
  const fc=[];for(let d=0;d<7;d++){const end=new Date();end.setHours(24,0,0,0);const hi=end.getTime()+d*DAY,lo=hi-DAY;fc.push(Object.values(st.srs).filter(c=>c.reps>0&&(d===0?c.due<hi:c.due>=lo&&c.due<hi)).length)}
  const mx=Math.max(1,...fc);
  box.innerHTML=`<div class="kpis"><div><b>${q.due.length}</b><span>thẻ đến hạn ôn</span></div><div><b>${q.fresh.length}</b><span>thẻ mới hôm nay</span></div><div><b>${learned}</b><span>đã nhớ lâu</span></div><div><b>${total}</b><span>tổng số thẻ</span></div></div>
  ${q.all.length?`<button class="btn bigbtn" data-r="start">Bắt đầu ôn ${q.all.length} thẻ</button>`:`<div class="note">${total?'Hôm nay bạn đã ôn xong. Quay lại ngày mai nhé!':'Chưa có thẻ nào. Thêm từ vựng hoặc lưu câu giao tiếp (☆) để bắt đầu ôn.'}</div>`}
  <h3>Thêm từ mới để học</h3><div class="addrow"><select id="rTopic" aria-label="Chủ đề từ vựng">${VOCAB.map(t=>`<option>${esc(t.name)}</option>`).join('')}</select><button class="btn alt" data-r="add10">Thêm 10 từ</button></div>
  <p class="m">Mỗi ngày học tối đa ${NEW_PER_DAY} thẻ mới. Thẻ nào bạn nhớ tốt sẽ được hẹn ôn thưa dần (1 ngày, 3 ngày, 1 tuần, 1 tháng...); thẻ quên sẽ quay lại sớm.</p>
  <h3>Lịch ôn 7 ngày tới</h3><div class="fc">${fc.map((n,d)=>`<div><i style="height:${Math.round(100*n/mx)}%"></i><b>${n}</b><span>${d===0?'Hôm nay':['CN','T2','T3','T4','T5','T6','T7'][new Date(Date.now()+d*DAY).getDay()]}</span></div>`).join('')}</div>`;
}
function startSess(){const q=queue();sess={keys:shuffle(q.due).concat(q.fresh),i:0,shown:false,again:[]};showCard()}
function showCard(){
  const box=$('#rBox');
  if(sess.i>=sess.keys.length&&sess.again.length){sess.keys=sess.keys.concat(sess.again);sess.again=[]}
  if(sess.i>=sess.keys.length){const n=sess.keys.length;sess=null;box.innerHTML=`<div class="done-box"><div class="bigscore">Xong ${n} thẻ!</div><p>Giỏi lắm. Thẻ tiếp theo sẽ đến hạn vào những ngày tới.</p><button class="btn" data-r="home">Về trang ôn tập</button></div>`;return}
  const k=sess.keys[sess.i],c=st.srs[k],ci=cardInfo(k);
  const left=sess.keys.length-sess.i;
  box.innerHTML=`<div class="flash"><div class="fmeta">Còn ${left} thẻ · ${ci.kind==='v'?'Từ vựng: nhớ nghĩa':'Câu: nói bằng tiếng Anh'}${c.reps===0?' · <b>mới</b>':''}</div>
    <div class="front">${esc(ci.front)}${ci.ipa?`<div class="ipa">/${esc(ci.ipa)}/</div>`:''}</div>
    ${sess.shown?`<div class="back">${esc(ci.back)}</div>`:''}
    <div class="gbar center">${spkBtn(ci.say)}${ci.kind==='p'&&sess.shown?micBtn(ci.say):''}</div>
    ${sess.shown?`<div class="grades">${['Quên','Khó','Nhớ','Dễ'].map((t,g)=>`<button data-gr="${g}" class="g${g}"><b>${t}</b><span>${fmtIv(plan(c,g).iv)}</span></button>`).join('')}</div>`:`<button class="btn bigbtn" data-r="show">Hiện đáp án</button>`}</div>`;
  if(ci.kind==='v'&&!sess.shown)setTimeout(()=>speak(ci.say),200);
  if(sess.shown&&ci.kind==='p')speak(ci.say);
}
$('#rBox').addEventListener('click',e=>{
  const b=e.target.closest('[data-r]');
  if(b){const a=b.dataset.r;
    if(a==='start')startSess();
    if(a==='show'){sess.shown=true;showCard()}
    if(a==='home'){sess=null;renderCards()}
    if(a==='add10'){const t=VOCAB.find(x=>x.name===$('#rTopic').value);const fresh=t.words.filter(w=>!st.srs['v:'+w[3]]).slice(0,10);fresh.forEach(w=>addCard('v:'+w[3]));save();showStats();renderCards();
      $('#rBox').insertAdjacentHTML('afterbegin',`<div class="toast">${fresh.length?'Đã thêm '+fresh.length+' từ chủ đề '+esc(t.name):'Chủ đề này đã có đủ trong ôn tập'}</div>`)}
    if(a==='place')placement();
    return}
  const g=e.target.closest('[data-gr]');
  if(g&&sess){const k=sess.keys[sess.i],gv=+g.dataset.gr;grade(k,gv);if(gv===0)sess.again.push(k);sess.i++;sess.shown=false;showCard()}
  const gt=e.target.closest('[data-gtest]');if(gt){go('grammar');groupTest(gt.dataset.gtest)}
});
function placement(){
  const qs=[];const per={base:4,tense:5,quest:3,word:3,verb:3,adv:3};
  for(const gr of GROUPS)qs.push(...shuffle(groupQs(gr.id)).slice(0,per[gr.id]||3).map(x=>({...x,grp:gr.id})));
  const box=$('#rBox');const res={};
  box.innerHTML='<div id="pT"></div>';
  const tbox=$('#pT');
  runTest(tbox,qs,'Kiểm tra trình độ',(pct,r,n,after)=>{
    const by=GROUPS.map(gr=>({gr,p:res[gr.id]?Math.round(100*res[gr.id][0]/res[gr.id][1]):0}));
    const weak=by.find(x=>x.p<70);
    const level=pct>=85?'Khá (B1)':pct>=65?'Sơ trung cấp (A2)':pct>=40?'Sơ cấp (A1)':'Mới bắt đầu';
    st.place={pct,level,start:weak?weak.gr.id:null,at:Date.now(),by:Object.fromEntries(by.map(x=>[x.gr.id,x.p]))};save();
    after.innerHTML=`<p>Trình độ ước tính: <b>${level}</b></p><div class="bars">${by.map(x=>`<div class="bar"><span>${esc(x.gr.name)}</span><i><b style="width:${x.p}%"></b></i><em>${x.p}%</em></div>`).join('')}</div>
    <p>${weak?`Gợi ý: bắt đầu từ nhóm <b>${esc(weak.gr.name)}</b>.`:'Bạn nắm khá chắc ngữ pháp cơ bản. Hãy tập trung vào hội thoại và từ vựng.'}</p>
    ${weak?`<button class="btn" data-gostart="${weak.gr.id}">Học nhóm ${esc(weak.gr.name)}</button>`:''} <button class="btn alt" data-r="place">Làm lại</button>`;
  },(it,ok)=>{const r=res[it.grp]=res[it.grp]||[0,0];r[1]++;if(ok)r[0]++});
}
$('#rBox').addEventListener('click',e=>{const s=e.target.closest('[data-gostart]');if(s){const gid=s.dataset.gostart;const first=G.find(g=>g.grp===gid&&!st.done.includes(g.id))||G.find(g=>g.grp===gid);go('grammar');openTopic(first.id)}});
function renderTests(){
  const p=st.place;
  $('#rBox').innerHTML=`<div class="pat"><h3>Kiểm tra trình độ đầu vào</h3><p class="m">21 câu trải đều 6 nhóm ngữ pháp, khoảng 5 phút. App sẽ ước tính trình độ và gợi ý nên bắt đầu học từ đâu.</p>${p?`<p>Lần gần nhất: <b>${p.pct}%</b> · ${esc(p.level)}</p>`:''}<button class="btn" data-r="place">${p?'Làm lại':'Bắt đầu'}</button></div>
  <h3>Kiểm tra cuối mỗi nhóm ngữ pháp</h3><div class="cards">${GROUPS.map(gr=>{const b=st.tests['g:'+gr.id];return `<button data-gtest="${gr.id}" style="--c:${gr.c}" class="${b>=80?'done':''}"><b>${esc(gr.name)}</b><span>${groupQs(gr.id).length} câu hỏi · ${b!=null?'điểm cao nhất '+b+'%':'chưa làm'}</span></button>`}).join('')}</div>`;
}
function renderProg(){
  const set=new Set(st.days),cells=[];
  const start=new Date();start.setDate(start.getDate()-34);start.setDate(start.getDate()-((start.getDay()+6)%7));
  for(let d=new Date(start);d<=new Date();d.setDate(d.getDate()+1))cells.push({s:dayStr(d),on:set.has(dayStr(d)),t:dayStr(d)===today()});
  const cards=Object.values(st.srs),learned=cards.filter(c=>c.iv>=21).length,young=cards.filter(c=>c.reps>0&&c.iv<21).length;
  const gt=GROUPS.map(gr=>st.tests['g:'+gr.id]).filter(x=>x!=null);
  $('#rBox').innerHTML=`<div class="kpis"><div><b>${dayStreak()}</b><span>ngày học liên tiếp</span></div><div><b>${st.days.length}</b><span>tổng số ngày học</span></div><div><b>${st.xp}</b><span>điểm</span></div><div><b>${st.done.length}/${G.length}</b><span>bài ngữ pháp</span></div></div>
  <h3>Lịch học 5 tuần gần đây</h3><div class="cal"><span>T2</span><span>T3</span><span>T4</span><span>T5</span><span>T6</span><span>T7</span><span>CN</span>${cells.map(c=>`<i class="${c.on?'on':''} ${c.t?'td':''}" title="${c.s}"></i>`).join('')}</div>
  <h3>Từ vựng và câu</h3><div class="bars">
   <div class="bar"><span>Đã nhớ lâu</span><i><b style="width:${cards.length?100*learned/cards.length:0}%"></b></i><em>${learned}</em></div>
   <div class="bar"><span>Đang học</span><i><b style="width:${cards.length?100*young/cards.length:0}%;background:var(--sun)"></b></i><em>${young}</em></div>
   <div class="bar"><span>Chưa học</span><i><b style="width:${cards.length?100*(cards.length-learned-young)/cards.length:0}%;background:var(--line)"></b></i><em>${cards.length-learned-young}</em></div></div>
  <h3>Kết quả kiểm tra</h3><div class="bars">${st.place?`<div class="bar"><span>Trình độ đầu vào</span><i><b style="width:${st.place.pct}%"></b></i><em>${st.place.pct}%</em></div>`:''}${GROUPS.map(gr=>{const b=st.tests['g:'+gr.id];return `<div class="bar"><span>${esc(gr.name)}</span><i><b style="width:${b||0}%"></b></i><em>${b!=null?b+'%':'–'}</em></div>`}).join('')}</div>
  <div id="syncBox"></div>`;
  renderSync();
}
$('#rSub').onclick=e=>{const b=e.target.closest('[data-s]');if(b){rSub=b.dataset.s;sess=null;renderR()}};

/* ================= TRÒ CHƠI ================= */
const VT=Object.fromEntries(VOCAB.map(t=>[t.name,t.words.map(w=>[w[0],w[1]])]));
const vNames=Object.keys(VT);
const ALLVW=vNames.flatMap(k=>VT[k]);
const vocab=()=>st.vt!=='all'&&VT[st.vt]?VT[st.vt]:ALLVW;
$('#vTopic').innerHTML=`<option value="all">Tất cả (${ALLVW.length} từ)</option>`+vNames.map(k=>`<option value="${esc(k)}">${esc(k)} (${VT[k].length})</option>`).join('');
$('#vTopic').value=VT[st.vt]?st.vt:'all';
$('#vTopic').onchange=e=>{st.vt=e.target.value;save();startGame()};
const FILL=G.flatMap(g=>g.q.map(q=>({q,t:g.name})));
const ORDER=[...new Set([...G.flatMap(g=>g.ex.map(e=>e[0])),...catNames.flatMap(c=>P[c].map(x=>x[0])),...DIALOGUES.flatMap(d=>d.lines.map(l=>l[1]))])].filter(s=>{const n=s.split(' ').length;return n>=4&&n<=9&&!/[.]{3}|\?.*\?|\..+\./.test(s)});
const ORDERVI=new Map([...G.flatMap(g=>g.ex),...catNames.flatMap(c=>P[c]),...DIALOGUES.flatMap(d=>d.lines.map(l=>[l[1],l[2]]))].map(x=>[x[0],x[1]]));
const TRANS=catNames.flatMap(c=>P[c]).filter(x=>x[0].length<45);
const GAMES=[
 {id:'match',name:'Ghép cặp',d:'Nối từ với nghĩa',v:1},
 {id:'listen',name:'Nghe và chọn',d:'Nghe từ, chọn nghĩa',v:1},
 {id:'speed',name:'Thử thách 60 giây',d:'Trả lời càng nhiều càng tốt',v:1},
 {id:'scramble',name:'Xáo chữ',d:'Sắp chữ cái thành từ',v:1},
 {id:'spell',name:'Chép chính tả',d:'Nghe và gõ lại từ',v:1},
 {id:'say',name:'Nói đúng từ',d:'Nhìn nghĩa, nói từ tiếng Anh',v:1},
 {id:'fill',name:'Điền vào chỗ trống',d:`${FILL.length} câu ngữ pháp`},
 {id:'tf',name:'Đúng hay sai',d:'Bắt lỗi ngữ pháp'},
 {id:'order',name:'Sắp xếp câu',d:'Xếp từ thành câu'},
 {id:'trans',name:'Dịch nhanh',d:'Chọn câu tiếng Anh đúng'}
];
let gm='match',timer=null;
const stage=$('#stage');
function renderGames(){$('#games').innerHTML=GAMES.map(g=>`<button data-gm="${g.id}" aria-current="${g.id===gm}"><b>${esc(g.name)}</b><span>${esc(g.d)}</span></button>`).join('');$('#vsel').hidden=!GAMES.find(g=>g.id===gm).v}
$('#games').onclick=e=>{const b=e.target.closest('[data-gm]');if(b){gm=b.dataset.gm;renderGames();startGame();if(innerWidth<700)stage.scrollIntoView({block:'start'})}};
const bar=extra=>`<div class="gbar">${extra||''}<button class="g" data-act="new">Ván mới</button></div><div class="msg" id="msg" aria-live="polite"></div>`;
const msg=(t,ok)=>{const m=$('#msg');if(m){m.textContent=t;m.style.color=ok===false?'#ffe1dc':'#fff'}};
stage.addEventListener('click',e=>{if(e.target.closest('[data-act=new]'))startGame()});
const shakeEl=x=>{x.classList.remove('shake');void x.offsetWidth;x.classList.add('shake')};
function gMatchGame(){
  const pick=shuffle(vocab()).slice(0,6);let left=6,sel=null;
  const tiles=shuffle(pick.flatMap((p,i)=>[{k:i,t:p[0],vi:0},{k:i,t:p[1],vi:1}]));
  stage.innerHTML=`<h3>Ghép cặp</h3><p class="sub">Chọn một ô tiếng Anh và ô nghĩa tiếng Việt tương ứng.</p><div class="board">${tiles.map(x=>`<button class="tile${x.vi?' vi':''}" data-k="${x.k}" data-vi="${x.vi}" data-t="${esc(x.t)}">${esc(x.t)}</button>`).join('')}</div>${bar()}`;
  stage.querySelector('.board').onclick=e=>{
    const t=e.target.closest('.tile');if(!t||t.classList.contains('done'))return;
    if(t.dataset.vi==='0')speak(t.dataset.t);
    if(!sel){sel=t;t.classList.add('sel');return}
    if(sel===t){t.classList.remove('sel');sel=null;return}
    if(sel.dataset.vi===t.dataset.vi){sel.classList.remove('sel');sel=t;t.classList.add('sel');return}
    const ok=sel.dataset.k===t.dataset.k;
    if(ok){sel.classList.add('done');t.classList.add('done');left--;msg(left?'Đúng rồi!':'Hoàn thành! Bấm "Ván mới" để chơi tiếp.')}
    else{shakeEl(sel);shakeEl(t);msg('Chưa khớp, thử lại.',false)}
    mark(ok);sel.classList.remove('sel');sel=null;
  };
}
function gListen(){
  const opts=shuffle(vocab()).slice(0,4),ans=rnd(opts);let done=0;
  stage.innerHTML=`<h3>Nghe và chọn</h3><p class="sub">Bấm nghe, rồi chọn nghĩa đúng của từ.</p><button class="play" data-say="${esc(ans[0])}">${SPK} Nghe từ</button><div class="big" id="lw">? ? ?</div><div class="choices">${opts.map(o=>`<button data-v="${esc(o[0])}">${esc(o[1])}</button>`).join('')}</div>${bar('<button class="w" data-act="next">Câu tiếp</button>')}`;
  setTimeout(()=>speak(ans[0]),300);
  stage.querySelector('.choices').onclick=e=>{const b=e.target.closest('[data-v]');if(!b||done)return;done=1;
    const ok=b.dataset.v===ans[0];
    stage.querySelectorAll('.choices button').forEach(x=>{if(x.dataset.v===ans[0])x.classList.add('ok')});
    if(!ok)b.classList.add('bad');$('#lw').textContent=ans[0];
    msg(ok?'Chính xác!':'Từ đó là "'+ans[0]+'" ('+ans[1]+').',ok);mark(ok);
    if(ok)setTimeout(()=>{if(gm==='listen'&&$('#lw'))gListen()},1300)};
  stage.querySelector('[data-act=next]').onclick=gListen;
}
function gSpeed(){
  let left=60,score=0,total=0,cur;
  stage.innerHTML=`<h3>Thử thách 60 giây</h3><p class="sub">Chọn nghĩa đúng càng nhanh càng tốt. Kỷ lục: <b>${st.best||0}</b> câu.</p><div class="timer"><i id="tb"></i></div><div style="display:flex;justify-content:space-between;font-weight:900"><span id="tl">60 giây</span><span id="ts">0 đúng</span></div><div class="big" id="sw"></div><div class="choices" id="sc"></div>${bar()}`;
  const next=()=>{const opts=shuffle(vocab()).slice(0,4);cur=rnd(opts);$('#sw').textContent=cur[0];$('#sc').innerHTML=opts.map(o=>`<button data-v="${esc(o[0])}">${esc(o[1])}</button>`).join('')};
  next();
  $('#sc').onclick=e=>{const b=e.target.closest('[data-v]');if(!b||left<=0)return;total++;
    const ok=b.dataset.v===cur[0];if(ok){score++;st.xp+=5;markDay();save();showStats();msg('')}else{shakeEl(b);msg('"'+cur[0]+'" = '+cur[1],false)}
    $('#ts').textContent=score+' đúng';next()};
  timer=setInterval(()=>{left--;$('#tl').textContent=left+' giây';$('#tb').style.width=(left/60*100)+'%';
    if(left<=0){clearInterval(timer);timer=null;const rec=score>(st.best||0);if(rec){st.best=score;save()}
      $('#sc').innerHTML='';$('#sw').textContent=score+' / '+total+' câu đúng';msg(rec?'Kỷ lục mới! Bấm "Ván mới" để chơi lại.':'Hết giờ! Bấm "Ván mới" để chơi lại.')}},1000);
}
function gScramble(){
  const pool=vocab().filter(v=>/^[a-z]+$/.test(v[0])&&v[0].length>=3&&v[0].length<=10);
  const ans=rnd(pool);const letters=ans[0].split('').map((c,i)=>({c,i}));
  let mix=shuffle(letters);if(mix.map(x=>x.c).join('')===ans[0])mix=mix.reverse();
  stage.innerHTML=`<h3>Xáo chữ</h3><p class="sub">Bấm các chữ cái theo đúng thứ tự để tạo thành từ có nghĩa: <b>${esc(ans[1])}</b></p><div class="line" id="sl"></div><div class="line pool" id="sp">${mix.map(x=>`<button class="chip" data-i="${x.i}">${esc(x.c)}</button>`).join('')}</div>${bar('<button class="w" data-act="chk">Kiểm tra</button><button class="g" data-say="'+esc(ans[0])+'">Nghe gợi ý</button>')}`;
  const line=$('#sl'),p=$('#sp');let done=0;
  const check=()=>{if(p.children.length){msg('Hãy dùng hết các chữ cái.',false);return}
    const got=[...line.children].map(c=>c.textContent).join('');
    if(got===ans[0]){done=1;msg('Chính xác: '+ans[0],true);mark(true);speak(ans[0]);setTimeout(()=>{if(gm==='scramble'&&$('#sl'))gScramble()},1600)}
    else{msg('Chưa đúng, bấm chữ ở dòng trên để sửa.',false);shakeEl(line);st.streak=0;save()}};
  p.onclick=e=>{const c=e.target.closest('.chip');if(c&&!done){line.appendChild(c);if(!p.children.length)check()}};
  line.onclick=e=>{const c=e.target.closest('.chip');if(c&&!done)p.appendChild(c)};
  stage.querySelector('[data-act=chk]').onclick=check;
}
function gSpell(){
  const ans=rnd(vocab().filter(v=>/^[a-z]+$/.test(v[0])));let tries=0,done=0;
  stage.innerHTML=`<h3>Nghe chép chính tả</h3><p class="sub">Nghe từ và gõ lại. Gợi ý nghĩa: <b>${esc(ans[1])}</b></p><button class="play" data-say="${esc(ans[0])}">${SPK} Nghe từ</button><div class="hint" id="sh">${ans[0].replace(/./g,'_ ')}</div><form class="spell" id="sf"><input id="si" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Gõ từ bạn nghe được" aria-label="Từ bạn nghe được"><button class="w">Kiểm tra</button></form>${bar('<button class="g" data-act="next">Từ khác</button>')}`;
  setTimeout(()=>speak(ans[0]),300);
  $('#sf').onsubmit=e=>{e.preventDefault();if(done)return;
    const v=$('#si').value.trim().toLowerCase();if(!v)return;
    if(v===ans[0]){done=1;msg('Chính xác: '+ans[0],true);$('#sh').textContent=ans[0].split('').join(' ');mark(true);setTimeout(()=>{if(gm==='spell'&&$('#sf'))gSpell()},1600);return}
    tries++;$('#sh').textContent=ans[0].split('').map((c,i)=>i<tries?c:'_').join(' ');
    if(tries>=3){done=1;msg('Đáp án là "'+ans[0]+'".',false);$('#sh').textContent=ans[0].split('').join(' ');mark(false)}
    else msg('Chưa đúng, đã mở thêm một chữ cái gợi ý.',false);
    speak(ans[0])};
  stage.querySelector('[data-act=next]').onclick=gSpell;
}
function gSay(){
  const ans=rnd(vocab());
  stage.innerHTML=`<h3>Nói đúng từ</h3><p class="sub">Nhìn nghĩa tiếng Việt, bấm micro và nói từ tiếng Anh.</p><div class="big">${esc(ans[1])}</div>
  ${SR?`<button class="play" id="gMic">${MIC} Bấm và nói</button>`:'<p>Trình duyệt chưa hỗ trợ micro. Hãy dùng Chrome hoặc Safari.</p>'}<div class="pron light" id="gOut"></div>${bar('<button class="w" id="gReveal">Xem đáp án</button><button class="g" data-act="next">Từ khác</button>')}`;
  if(SR)$('#gMic').onclick=async()=>{const r=await recognize(ans[0],$('#gOut'),$('#gMic'));if(r>=80){msg('Tuyệt! "'+ans[0]+'"',true);setTimeout(()=>{if(gm==='say'&&$('#gOut'))gSay()},1500)}};
  $('#gReveal').onclick=()=>{msg('Đáp án: '+ans[0],false);speak(ans[0])};
  stage.querySelector('[data-act=next]').onclick=gSay;
}
function gFill(){
  const it=rnd(FILL),q=it.q;let done=0;const order=shuffle(q[1].map((o,i)=>({o,i})));
  stage.innerHTML=`<h3>Điền vào chỗ trống</h3><p class="sub">Chủ điểm: ${esc(it.t)}</p><div class="mid">${esc(q[0])}</div><div class="choices one">${order.map(x=>`<button data-i="${x.i}">${esc(x.o)}</button>`).join('')}</div>${bar('<button class="w" data-act="next">Câu tiếp</button>')}`;
  stage.querySelector('.choices').onclick=e=>{const b=e.target.closest('[data-i]');if(!b||done)return;done=1;
    const ok=+b.dataset.i===q[2];
    stage.querySelectorAll('.choices button').forEach(x=>{if(+x.dataset.i===q[2])x.classList.add('ok')});
    if(!ok)b.classList.add('bad');const full=fullAns(q);msg(ok?'Chính xác!':'Đáp án: '+full,ok);mark(ok);speak(full)};
  stage.querySelector('[data-act=next]').onclick=gFill;
}
function gTF(){
  const it=rnd(TF);let done=0;
  stage.innerHTML=`<h3>Đúng hay sai</h3><p class="sub">Câu dưới đây đúng ngữ pháp hay có lỗi?</p><div class="mid">${esc(it[0])}</div><div class="tf"><button class="y" data-a="1">Đúng</button><button class="n" data-a="0">Sai</button></div>${bar('<button class="w" data-act="next">Câu tiếp</button>')}`;
  stage.querySelector('.tf').onclick=e=>{const b=e.target.closest('[data-a]');if(!b||done)return;done=1;
    const ok=+b.dataset.a===it[1];const right=it[1]?it[0]:it[2];
    msg((ok?'Chính xác! ':'Chưa đúng. ')+(it[1]?'Câu này đúng.':'Sửa lại: '+it[2]),ok);mark(ok);speak(right);
    if(ok)setTimeout(()=>{if(gm==='tf'&&$('.tf'))gTF()},2200)};
  stage.querySelector('[data-act=next]').onclick=gTF;
}
function gOrder(){
  const ans=rnd(ORDER),vi=ORDERVI.get(ans)||'';
  let pool=shuffle(ans.split(' ').map((w,i)=>({w,i})));if(pool.map(x=>x.w).join(' ')===ans)pool=pool.reverse();
  let done=0;
  stage.innerHTML=`<h3>Sắp xếp câu</h3><p class="sub">Bấm các từ theo đúng thứ tự. Nghĩa: <b>${esc(vi)}</b></p><div class="line" id="oLine"></div><div class="line pool" id="oPool">${pool.map(x=>`<button class="chip" data-i="${x.i}">${esc(x.w)}</button>`).join('')}</div>${bar('<button class="w" data-act="check">Kiểm tra</button><button class="g" data-say="'+esc(ans)+'">Nghe gợi ý</button>')}`;
  const line=$('#oLine'),p=$('#oPool');
  p.onclick=e=>{const c=e.target.closest('.chip');if(c&&!done)line.appendChild(c)};
  line.onclick=e=>{const c=e.target.closest('.chip');if(c&&!done)p.appendChild(c)};
  stage.querySelector('[data-act=check]').onclick=()=>{if(done)return;
    if(p.children.length){msg('Hãy dùng hết các từ.',false);return}
    const ok=[...line.children].map(c=>c.textContent).join(' ')===ans;done=1;
    msg(ok?'Tuyệt vời!':'Câu đúng: "'+ans+'"',ok);mark(ok);speak(ans);
    setTimeout(()=>{if(gm==='order'&&$('#oLine'))gOrder()},ok?2200:3500)};
}
function gTrans(){
  const opts=shuffle(TRANS).slice(0,4),ans=rnd(opts);let done=0;
  stage.innerHTML=`<h3>Dịch nhanh</h3><p class="sub">Chọn câu tiếng Anh có nghĩa giống câu tiếng Việt.</p><div class="mid">${esc(ans[1])}</div><div class="choices one">${opts.map(o=>`<button data-v="${esc(o[0])}">${esc(o[0])}</button>`).join('')}</div>${bar('<button class="w" data-act="next">Câu tiếp</button>')}`;
  stage.querySelector('.choices').onclick=e=>{const b=e.target.closest('[data-v]');if(!b||done)return;done=1;
    const ok=b.dataset.v===ans[0];
    stage.querySelectorAll('.choices button').forEach(x=>{if(x.dataset.v===ans[0])x.classList.add('ok')});
    if(!ok)b.classList.add('bad');msg(ok?'Chính xác!':'Đáp án: '+ans[0],ok);mark(ok);speak(ans[0]);
    if(ok)setTimeout(()=>{if(gm==='trans'&&$('.choices'))gTrans()},1800)};
  stage.querySelector('[data-act=next]').onclick=gTrans;
}
function startGame(){
  stop();if(timer){clearInterval(timer);timer=null}
  ({match:gMatchGame,listen:gListen,speed:gSpeed,scramble:gScramble,spell:gSpell,say:gSay,fill:gFill,tf:gTF,order:gOrder,trans:gTrans})[gm]();
}

/* ================= ĐỒNG BỘ TIẾN ĐỘ ================= */
const SYNC_URL=(window.SYNC_URL||'').replace(/\/$/,'');
const CODE_RE=/^[A-HJ-NP-Z2-9]{10}$/;
function newCode(){const a='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',r=new Uint32Array(10);crypto.getRandomValues(r);return [...r].map(x=>a[x%a.length]).join('')}
function merge(a,b){ // gộp tiến độ hai thiết bị, giữ phần tiến bộ hơn
  const o=Object.assign({},a);
  o.xp=Math.max(a.xp||0,b.xp||0);o.best=Math.max(a.best||0,b.best||0);
  for(const k of ['done','fav','days'])o[k]=[...new Set([...(a[k]||[]),...(b[k]||[])])].sort();
  o.tests=Object.assign({},b.tests||{});for(const [k,v] of Object.entries(a.tests||{}))o.tests[k]=Math.max(v,o.tests[k]??-1);
  o.srs=Object.assign({},b.srs||{});for(const [k,v] of Object.entries(a.srs||{})){const w=o.srs[k];if(!w||(v.last||0)>=(w.last||0))o.srs[k]=v}
  const pa=a.place,pb=b.place;o.place=!pa?pb:!pb?pa:(pa.at>=pb.at?pa:pb);
  return o;
}
const SYNC_KEYS=['xp','best','done','fav','days','tests','srs','place'];
let syncState='',pushT=null;
async function syncNow(){
  if(!SYNC_URL||!st.sync||!CODE_RE.test(st.sync.code))return;
  syncState='Đang đồng bộ...';renderSyncState();
  try{
    const r=await fetch(SYNC_URL+'/p/'+st.sync.code);
    let remote={};if(r.ok)remote=await r.json();else if(r.status!==404)throw new Error('HTTP '+r.status);
    const m=merge(st,remote);for(const k of SYNC_KEYS)st[k]=m[k];
    const body={};for(const k of SYNC_KEYS)body[k]=st[k];body.updated=Date.now();
    const w=await fetch(SYNC_URL+'/p/'+st.sync.code,{method:'PUT',headers:{'content-type':'application/json'},body:JSON.stringify(body)});
    if(!w.ok)throw new Error('HTTP '+w.status);
    st.sync.at=Date.now();try{localStorage.setItem('eng-basic',JSON.stringify(st))}catch(e){}
    syncState='Đã đồng bộ lúc '+new Date().toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit'});
    showStats();
  }catch(e){syncState='Chưa đồng bộ được (mất mạng?). Sẽ thử lại sau.'}
  renderSyncState();
}
listeners.push(()=>{if(SYNC_URL&&st.sync){clearTimeout(pushT);pushT=setTimeout(syncNow,4000)}});
function renderSyncState(){const s=$('#syncState');if(s)s.textContent=syncState}
function renderSync(){
  const box=$('#syncBox');if(!box)return;
  if(!SYNC_URL){box.innerHTML=`<div class="pat"><h3>Đồng bộ giữa các thiết bị</h3><p class="m">Tính năng này chưa được bật trên máy chủ. Hiện tiến độ chỉ lưu trên trình duyệt này.</p></div>`;return}
  if(!st.sync){box.innerHTML=`<div class="pat"><h3>Đồng bộ giữa các thiết bị</h3><p class="m">Tạo mã đồng bộ ở thiết bị này, rồi nhập cùng mã ở điện thoại hoặc máy tính khác. Điểm, bài đã học và thẻ ôn tập sẽ được gộp và giữ giống nhau. Không cần tài khoản; ai có mã là xem được tiến độ, nên đừng chia sẻ mã.</p><div class="addrow"><button class="btn" data-sync="new">Tạo mã mới</button></div><form class="addrow" id="syncForm"><input class="inp" id="syncIn" placeholder="Nhập mã 10 ký tự" maxlength="12" autocapitalize="characters" aria-label="Mã đồng bộ"><button class="btn alt">Dùng mã này</button></form><p class="bad" id="syncErr"></p></div>`;
    box.querySelector('[data-sync=new]').onclick=()=>{st.sync={code:newCode(),at:0};save();renderSync();syncNow()};
    $('#syncForm').onsubmit=e=>{e.preventDefault();const c=$('#syncIn').value.trim().toUpperCase().replace(/[^A-Z0-9]/g,'');if(!CODE_RE.test(c)){$('#syncErr').textContent='Mã gồm 10 ký tự chữ và số, ví dụ: K7M2QX9PRT';return}st.sync={code:c,at:0};save();renderSync();syncNow()};
    return}
  box.innerHTML=`<div class="pat"><h3>Đồng bộ giữa các thiết bị</h3><p class="m">Mã đồng bộ của bạn (nhập mã này ở thiết bị khác):</p><div class="code">${esc(st.sync.code)}</div><div class="addrow"><button class="btn" data-sync="now">Đồng bộ ngay</button><button class="btn alt" data-sync="copy">Sao chép mã</button><button class="btn alt" data-sync="off">Ngắt đồng bộ</button></div><p class="m" id="syncState">${esc(syncState||(st.sync.at?'Lần cuối: '+new Date(st.sync.at).toLocaleString('vi-VN'):''))}</p></div>`;
  box.querySelector('[data-sync=now]').onclick=syncNow;
  box.querySelector('[data-sync=copy]').onclick=async e=>{try{await navigator.clipboard.writeText(st.sync.code);e.target.textContent='Đã sao chép'}catch(x){e.target.textContent='Hãy chép mã bằng tay'}};
  box.querySelector('[data-sync=off]').onclick=()=>{st.sync=null;save();renderSync()};
}

/* ================= ĐIỀU HƯỚNG ================= */
const tabs=['grammar','vocab','talk','dialog','review','game'];
const renders={grammar:()=>{},vocab:renderV,talk:renderP,dialog:renderD,review:renderR,game:()=>{if(!stage.innerHTML)startGame()}};
function route(){
  let h=location.hash.slice(1)||st.tab||'grammar',t=h,topic=null;
  if(h.startsWith('g-')){t='grammar';topic=h.slice(2)}
  if(!tabs.includes(t))t='grammar';
  if(st.tab!==t){st.tab=t;try{localStorage.setItem('eng-basic',JSON.stringify(st))}catch(e){}}
  stopPlay();dRun=null;
  tabs.forEach(x=>{$('#'+x).hidden=x!==t;const b=$('#t-'+x);b.setAttribute('aria-selected',x===t);if(x===t)b.scrollIntoView({block:'nearest',inline:'nearest'})});
  if(t==='grammar'&&(topic||h==='grammar')&&gCur!==topic)openTopic(topic,true);
  if(t!=='game'&&timer){clearInterval(timer);timer=null}
  renders[t]();
}
function go(t){const h=t==='grammar'&&gCur?'g-'+gCur:t;if(location.hash.slice(1)!==h)history.pushState(null,'','#'+h);route()}
$$('nav button').forEach(b=>b.onclick=()=>go(b.dataset.tab));
window.addEventListener('popstate',route);
window.addEventListener('hashchange',route);

/* khởi động */
showStats();renderG();renderGames();
if(!location.hash&&st.tab&&st.tab!=='grammar')history.replaceState(null,'','#'+st.tab);
route();
if(SYNC_URL&&st.sync)syncNow();
}
