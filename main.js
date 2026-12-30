const $=s=>document.querySelector(s),main=$('main'),pad=n=>String(n).padStart(2,'0')
let save={};try{save=JSON.parse(localStorage.mes303||'{}')}catch{}
save.read??={};save.stats??={};const persist=()=>{try{localStorage.mes303=JSON.stringify(save)}catch{}}
function theme(){document.body.classList.toggle('dark',!!save.dark);persist()}theme()
const bank=data.flatMap((c,k)=>c.topics.flatMap(({quiz},j)=>quiz.map(([q,a,b,c,d,why,key],n)=>({id:[k,j,n].join('-'),k,j,q,options:[a,b,c,d],key,why}))))
const wrong=x=>save.stats[x.id]===false,progress=k=>data[k].topics.filter((_,j)=>save.read[k+'-'+j]).length
$('footer').innerHTML='<b>MES303 · Kinh tế học vĩ mô</b> &nbsp; Tiến độ lưu trên trình duyệt này.<details><summary>Tài liệu và phạm vi ôn tập</summary><p>Biên soạn theo sáu bộ slide MES303 của HUB. Số trang cạnh từng mục trỏ đến PDF chương tương ứng. Đề luyện được viết lại theo dạng bài trong slide và bộ đề tham khảo, số liệu ví dụ là giả định. Chuyên đề mở rộng được tách khỏi sáu chương chính.</p> · <a target="_blank" rel="noopener" href="https://openstax.org/books/principles-macroeconomics-3e/pages/11-self-check-questions">OpenStax · Tự kiểm tra</a></details>'
function page(html,tab=0){
 document.body.classList.remove('testing');main.innerHTML=html;window.scrollTo(0,0)
 document.querySelectorAll('nav button').forEach((b,i)=>b.setAttribute('aria-current',tab===i))
}
const label=k=>k===6?'Mở rộng':'Chương '+pad(k+1)
function home(){
 const k=save.last??0,read=Object.values(save.read).filter(Boolean).length
 page(`<div class="intro"><div><div class="tag">HUB &nbsp; / &nbsp; Sổ tay ôn tập</div><h1>Kinh tế học<br><em style="color:var(--a)">vĩ mô</em></h1>
 <p>Học qua cơ chế, ví dụ và đồ thị. Kiểm tra từng ý ngay khi đọc hoặc ghép các chương thành một đề riêng.</p>
 <div class="buttons"><button class="primary" onclick="lesson(${k},${save.at||0})">${save.last==null?'Bắt đầu học':'Đọc tiếp'} · ${label(k)}</button><button onclick="practice()">Luyện đề</button></div></div>
 <button class="feature" onclick="labs()"><div class="row"><small>Mô phỏng tương tác</small><small>AD – AS</small></div><div class="serif">Khi tổng cầu tăng</div>${plot(45,0,true)}</button></div>
 <div class="row rule"><h2>Nội dung học</h2><span class="muted">${read}/45 mục đã học · ${Object.keys(save.stats).length}/90 câu đã làm</span></div>
 <div class="grid">${data.map((c,k)=>`<button class="chapter ${k===6?'wide':''}" onclick="lesson(${k})"><div class="row"><small>${label(k)}</small><span class="muted">${c.topics.length*2} câu</span></div><h3>${c.name}</h3><p>${c.sub}</p><small>Đã học ${progress(k)}/${c.topics.length} mục</small><div class="line"><i style="width:${progress(k)*100/c.topics.length}%"></i></div></button>`).join('')}</div>`)
}
function jump(k,j){save.at=j;persist();$('#s'+j).scrollIntoView({block:'start'})}
function mark(k,j,b){let key=k+'-'+j;save.read[key]=!save.read[key];b.textContent=save.read[key]?'✓ Đã học':'Đánh dấu đã học';save.at=Math.min(j+(save.read[key]?1:0),data[k].topics.length-1);persist()}
function lesson(k,j){
 const c=data[k];save.last=k;save.at=j??0;persist()
 page(`<div class="row"><small>${label(k)} · ${c.topics.length} mục</small><button onclick="practice(${k})">Ôn chương này</button></div><h1>${c.name}</h1><div class="read"><aside><small>Trong bài</small>${c.topics.map(({t},i)=>`<button onclick="jump(${k},${i})">${pad(i+1)} &nbsp; ${t[1]}</button>`).join('')}</aside><div>${c.topics.map(({t:[src,title,a,b,ex,f]},i)=>`<section id="s${i}"><small>${pad(i+1)} &nbsp; / &nbsp; ${k===6?'Bộ đề':'Slide'} ${src}</small><h2>${title}</h2><p>${a}</p><div class="math">${f}</div><p>${b}</p><div class="example"><b>Ví dụ</b>${ex}</div>
 ${k===4&&i===5?graph():k===5&&i===4?multiplier():''}
 <div class="buttons"><button onclick="mark(${k},${i},this)">${save.read[k+'-'+i]?'✓ Đã học':'Đánh dấu đã học'}</button><button class="primary" onclick="quick(${k},${i})">Thử 2 câu</button></div></section>`).join('')}
 <div class="row"><button class="primary" onclick="practice(${k})">Luyện ${2*c.topics.length} câu</button>${k<6?`<button onclick="lesson(${k+1})">${label(k+1)}</button>`:'<button onclick="home()">Mục lục</button>'}</div></div></div>`)
 if(j!=null)jump(k,j)
}
function formulas(){page('<div class="narrow"><small>Tra cứu nhanh</small><h1>Công thức & quy tắc</h1>'+data.map((c,k)=>`<details ${k===1?'open':''}><summary>${label(k)} · ${c.name}</summary>${c.topics.map(({t},j)=>`<button class="opt" onclick="lesson(${k},${j})"><span><small>${t[1]}</small><br>${t[5]}</span></button>`).join('')}</details>`).join('')+'</div>',3)}
function plot(d,s,hero=false){
 const x=225+(d+s)/2,y=140+(s-d)*.3,ink=hero?'#f6fffb':'var(--i)',ad=hero?'#f5bb73':'var(--o)',as=hero?'#82e0cb':'var(--a)'
 const line=(a,b,c,e,color,w=1,dash='')=>`<path d="M${a} ${b} L${c} ${e}" stroke="${color}" stroke-width="${w}" stroke-dasharray="${dash}"/>`
 const txt=(a,b,t,color=ink)=>`<text x="${a}" y="${b}" fill="${color}">${t}</text>`
 const curve=(z,r,color,dashed=false)=>line(75,140+r*(-150-z)*.6,375,140+r*(150-z)*.6,color,dashed?1.5:3,dashed?'5 5':'')
 return `<svg viewBox="0 0 450 286" role="img" aria-label="Tổng cầu và tổng cung, đường nét đứt là vị trí ban đầu khi có dịch chuyển"><g opacity=".12">${Array.from({length:9},(_,i)=>line(48,40+i*24,405,40+i*24,ink)).join('')}</g>
 ${line(48,20,48,252,ink)}${line(48,252,417,252,ink)}${txt(23,28,'P')}${txt(419,271,'Y')}${line(225,26,225,252,ink,1.4,'4 5')}${txt(206,18,'LRAS')}${txt(213,273,'Y*')}
 ${d?curve(0,1,ad,true):''}${s?curve(0,-1,as,true):''}${curve(d,1,ad)}${curve(s,-1,as)}
 ${txt(380,234-.6*d,'AD',ad)}${txt(379,54+.6*s,'SRAS',as)}
 ${line(48,y,x,y,ink,1,'3 4')}${line(x,y,x,252,ink,1,'3 4')}<circle cx="225" cy="140" r="4" fill="${ink}"/><circle cx="${x}" cy="${y}" r="7" fill="${ad}" stroke="${ink}" stroke-width="2"/></svg>`
}
function graph(){return `<div class="lab"><h3>Từ cú sốc đến cân bằng</h3><p class="muted">Bắt đầu tại Y*. Nét đứt giữ vị trí cũ. Chấm màu là cân bằng ngắn hạn mới.</p>
 <div id="fig">${plot(0,0)}</div><label>Tổng cầu · <b id="dc">Không đổi</b><input aria-label="Dịch AD" id="d" type="range" min="-1" max="1" value="0" oninput="adjust()"></label><label>Tổng cung ngắn hạn · <b id="sc">Không đổi</b><input aria-label="Dịch SRAS" id="s" type="range" min="-1" max="1" value="0" oninput="adjust()"></label><p id="out" aria-live="polite">Kéo sang trái để giảm, sang phải để tăng.</p><button onclick="$('#d').value=$('#s').value=0;adjust()">Đặt lại</button></div>`}
function adjust(){
 let d=+$('#d').value,s=+$('#s').value
 const change=v=>v>0?'tăng':v<0?'giảm':'không đổi'
 $('#dc').textContent=change(d);$('#sc').textContent=change(s);$('#fig').innerHTML=plot(d*45,s*45)
 $('#out').textContent='Sản lượng '+change(d+s)+', mức giá '+change(d-s)+'. '+(d&&s?'Hai cú sốc được vẽ mạnh ngang nhau. Nếu khác độ mạnh, '+(d===s?'mức giá':'sản lượng')+' chưa xác định được chiều.':s?'Chi phí đầu vào '+change(-s)+' làm SRAS dịch '+(s>0?'phải.':'trái.'):d?'Khi lương và kỳ vọng điều chỉnh, sản lượng có thể trở về Y* nếu tiềm năng giữ nguyên.':'Đang ở cân bằng dài hạn.')
}
function multiplier(){return `<div class="lab"><h3>Số nhân tài khóa</h3><p>So cùng 10 tỷ đồng trong mô hình giá cố định, không lấn át hay nhập khẩu.</p><label>MPC = <b id="mv">0,75</b><input type="range" min="0" max="95" step="5" value="75" oninput="calc(this.value/100)"></label><div id="res" aria-live="polite">${numbers(.75)}</div></div>`}
const fmt=n=>n.toLocaleString('vi-VN',{maximumFractionDigits:2})
function numbers(m){return [['Tăng G',10],['Giảm thuế',10*m],['Tăng trợ cấp',10*m]].map(([t,x])=>`<p>${t} · ΔY = ${fmt(x)} × ${fmt(1/(1-m))} = <b>${fmt(x/(1-m))} tỷ</b></p><div class="line"><i style="width:${x*10}%"></i></div>`).join('')+'<small>Thanh biểu thị tỷ lệ so với tăng G</small>'}
function calc(m){$('#mv').textContent=fmt(m);$('#res').innerHTML=numbers(m)}
function labs(){page('<div class="narrow"><small>Chương 05 & 06</small><h1>Mô phỏng</h1>'+graph()+multiplier()+'</div>',2)}
let selected=new Set(),qs=[],at=0,origin=null
const pick=()=>bank.filter(x=>selected.has(x.k))
function practice(k){
 if(k!=null)selected=new Set([k])
 page(`<div class="narrow"><small>90 câu · có giải thích</small><h1>Luyện đề</h1><div class="row"><h3>Tự chọn</h3><div class="buttons"><button onclick="selected=new Set(data.map((_,i)=>i));practice()">Chọn tất cả</button><button onclick="selected.clear();practice()">Bỏ chọn</button></div></div>
 ${data.map((c,i)=>`<label class="pick"><input type="checkbox" ${selected.has(i)?'checked':''} onchange="this.checked?selected.add(${i}):selected.delete(${i});count()">${label(i)} · ${c.name} <span class="muted">(${c.topics.length*2})</span></label>`).join('')}
 <p id="count" aria-live="polite"></p><div class="modes"></div><p class="muted">Đề mới ưu tiên câu chưa làm, sau đó đến câu đã làm lâu nhất. Mỗi câu chỉ xuất hiện một lần trong đề.</p></div>`,1);count()
}
let mode='',deadline=0,timer,ended=true
const unseen=x=>!(x.id in save.stats)
const modes={
 mix:['Trộn nhanh',15,'Xem lời giải ngay sau mỗi câu.'],
 exam:['Thi thử',40,'Một phút mỗi câu tính trên tổng đề. Được đổi đáp án trước khi nộp.'],
 rush:['Nước rút',10,'90 giây cho cả lượt. Xem lời giải khi hết giờ.'],
 lives:['Ba mạng',90,'Sai ba lần thì dừng. Không bỏ qua câu.'],
 fresh:['Câu chưa làm',90,'Chỉ lấy câu chưa từng trả lời.'],
 miss:['Ôn câu sai',90,'Làm đúng để đưa câu ra khỏi danh sách.'],
 all:['Toàn bộ',90,'Đi theo thứ tự từng chương.']
}
function pool(m){return pick().filter(m==='miss'?wrong:m==='fresh'?unseen:()=>true)}
function count(){
 let n=pick().length
 $('#count').textContent=n?selected.size+' phần · '+n+' câu':'Chọn ít nhất một phần để bắt đầu.'
 $('.modes').innerHTML=Object.entries(modes).map(([id,[title,max,desc]])=>{
 const size=Math.min(pool(id).length,max)
 return `<button id="${id}" ${size?'':'disabled'} class="${id==='mix'?'primary':''}" onclick="startMode('${id}')">${title} · ${size} câu<span>${desc}</span></button>`
 }).join('')
}
function startMode(m){
 const list=pool(m),age=x=>unseen(x)?-1:save.times?.[x.id]||0
 const ordered=m==='all'?list:shuffle(list).sort((a,b)=>age(a)-age(b))
 run(ordered.slice(0,modes[m][1]),null,m)
}
const timed=()=>mode==='exam'||mode==='rush'
function tick(){
 if(!deadline||ended)return
 let t=Math.ceil((deadline-Date.now())/1000)
 if(t<=0)return finish(true)
 $('#clock').textContent=pad(Math.floor(t/60))+':'+pad(t%60)
}
function record(x){
 save.stats[x.id]=x.choice===x.key
 ;(save.times??={})[x.id]=Date.now()
 if(save.stats[x.id])window.KTVMScore?.submit(x.id,x.choice)
 persist()
}
function leave(){
 if(timed()&&!confirm('Rời đề sẽ hủy câu trả lời chưa nộp. Bạn muốn thoát?'))return
 ended=true;clearInterval(timer);exitQuiz()
}
window.KTVMProgress={isActive:()=>!ended,restore(name,ids=[]){
 const key='ktvm-history-'+(name||'')
 if(save.profile!==key){
  if(save.profile)localStorage.setItem(save.profile,JSON.stringify([save.stats,save.times]))
  if(save.profile||name)[save.stats,save.times]=JSON.parse(localStorage.getItem(key)||'[{},{}]')
  save.profile=key
 }
 for(const id of ids)save.stats[id]??=true
 persist()
 if(ended&&$('.intro'))home()
 if(ended&&$('.modes'))count()
}}
function shuffle(list){let r=[...list];for(let i=r.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[r[i],r[j]]=[r[j],r[i]]}return r}
function quick(k,j){run(bank.filter(x=>x.k===k&&x.j===j),[k,j])}
function run(list,back=null,m='review'){if(!list.length)return;
 clearInterval(timer);ended=false;mode=m;deadline=timed()?Date.now()+(m==='rush'?90000:list.length*60000):0
 if(deadline)timer=setInterval(tick,250)
 origin=back;qs=list.map(x=>({...x,order:shuffle([0,1,2,3]),choice:null}));at=0;document.body.classList.add('testing');window.scrollTo(0,0);render()}
const solved=()=>qs.filter(x=>x.choice!==null),score=()=>qs.filter(x=>x.choice===x.key).length
function render(){
 let x=qs[at],done=x.choice!==null&&!timed(),lost=solved().length-score()
 main.innerHTML=`<div class="quiz narrow"><div><div class="row"><button onclick="leave()">Thoát</button><b>Câu ${at+1} / ${qs.length}</b><button onclick="finish()">Kết thúc</button></div><div class="line"><i style="width:${solved().length*100/qs.length}%"></i></div><small>${label(x.k)} · ${timed()?'<b id="clock"></b>':mode==='lives'?(3-lost)+' mạng':score()+' đúng'}</small></div>
 <article><h2>${x.q}</h2>${x.order.map((v,i)=>`<button class="opt ${done?v===x.key?'ok':x.choice===v?'bad':'':x.choice===v?'sel':''}" onclick="answer(${v})" ${done?'disabled':''}><b>${'ABCD'[i]}</b> ${x.options[v]}</button>`).join('')}
 ${done?`<div class="note" role="status"><b>${x.choice===x.key?'Chính xác':'Đáp án '+ 'ABCD'[x.order.indexOf(x.key)]+' · '+x.options[x.key]}</b><p>${x.why}</p><details><summary>Nhắc lại lý thuyết</summary><p>${data[x.k].topics[x.j].t.slice(2,4).join(' ')}</p></details></div>`:''}</article>
 <div class="row"><button ${at?'':'disabled'} onclick="at--;render()">Câu trước</button><span class="muted">${solved().length} đã làm</span><button class="primary" ${mode==='lives'&&!done?'disabled':''} onclick="if(at===qs.length-1)finish();else{at++;render()}">${at===qs.length-1?'Kết quả':'Câu tiếp'}</button></div></div>`
 tick()
}
function answer(v){
 if(ended)return
 if(timed()&&Date.now()>=deadline)return finish(true)
 const x=qs[at]
 if(!timed()&&x.choice!==null)return
 x.choice=v
 if(!timed())record(x)
 if(mode==='lives'&&solved().length-score()>=3)return finish(true)
 const pos=$('.quiz article').scrollTop
 render()
 $('.quiz article').scrollTop=timed()?pos:$('.quiz article').scrollHeight
}
function exitQuiz(){if(origin)lesson(...origin);else practice()}
function finish(auto=false){
 if(ended)return
 const left=qs.length-solved().length
 if(!auto&&left&&!confirm('Còn '+left+' câu chưa làm. Kết thúc bài?'))return
 ended=true;clearInterval(timer)
 if(timed())solved().forEach(record)
 const retry=qs.filter(x=>x.choice!==x.key)
 page(`<div class="narrow"><small>${auto?(timed()?'Hết giờ':'Hết mạng'):modes[mode]?.[0]||'Kết quả'}</small><h1>${score()} / ${qs.length} câu đúng</h1><p>${solved().length-score()} sai · ${left} bỏ qua</p><div class="buttons"><button class="primary" onclick="exitQuiz()">${origin?'Trở lại bài học':'Chọn đề khác'}</button>${retry.length?'<button onclick="run(qs.filter(x=>x.choice!==x.key),origin)">Làm lại câu sai và bỏ qua</button>':''}</div><h2 style="margin-top:32px">Xem lại</h2>${qs.map((x,i)=>`<details><summary>${x.choice===x.key?'✓':x.choice===null?'○':'✕'} ${i+1}. ${x.q}</summary><p>Bạn chọn · ${x.options[x.choice]||'Bỏ qua'}</p><b>Đúng · ${x.options[x.key]}</b><p>${x.why}</p><button onclick="lesson(${x.k},${x.j})">Đọc lại · ${data[x.k].topics[x.j].t[1]}</button></details>`).join('')}</div>`,1)
}
home()
