const ORIGINS = new Set(['https://ngtrung17.github.io']);
const TOKEN_RE=/^[A-Za-z0-9_-]{32,64}$/;
const headers=(req)=>{const origin=req.headers.get('Origin');return {'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff','vary':'Origin',...(ORIGINS.has(origin)?{'access-control-allow-origin':origin,'access-control-allow-methods':'GET, POST, OPTIONS','access-control-allow-headers':'Content-Type, Authorization','access-control-max-age':'600'}:{})}};
const res=(req,data,status=200)=>new Response(JSON.stringify(data),{status,headers:headers(req)});
const error=(req,message,status=400)=>res(req,{error:message},status);
async function digest(t){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t));return [...new Uint8Array(b)].map(c=>c.toString(16).padStart(2,'0')).join('')}
function makeToken(){let b=crypto.getRandomValues(new Uint8Array(24));return btoa(String.fromCharCode(...b)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
async function body(req){const t=await req.text();if(t.length>120000)throw new Error('size');return JSON.parse(t)}
async function authorize(req,db){const t=(req.headers.get('authorization')||'').replace(/^Bearer /,'');if(!TOKEN_RE.test(t))return null;return db.prepare('SELECT id,nickname,locked,hidden FROM players WHERE token_hash=?').bind(await digest(t)).first()}
async function profile(db,p){const q=await db.prepare('SELECT question_id FROM solved WHERE player_id=?').bind(p.id).all();return {locked:!!p.locked,hidden:!!p.hidden,nickname:p.nickname,score:q.results.length,solved:q.results.map(x=>x.question_id)}}
async function leaderboard(db){const list=await db.prepare('SELECT p.nickname, COUNT(s.question_id) AS score FROM players p LEFT JOIN solved s ON p.id=s.player_id WHERE p.hidden=0 GROUP BY p.id,p.nickname ORDER BY score DESC,p.nickname COLLATE NOCASE ASC LIMIT 100').all();let prev=-1,rank=0;return list.results.map((x,i)=>{if(x.score!==prev)rank=i+1;prev=x.score;return {rank,nickname:x.nickname,score:x.score}})}
export default {async fetch(req,env){
  const u=new URL(req.url), path=u.pathname.replace(/\/$/,'')||'/';
  if(req.method==='OPTIONS')return new Response(null,{status:204,headers:headers(req)});
  if(path==='/'||path==='/api/health')return res(req,{ok:true,service:'KTVM standings',version:2});
  if(!env.DB)return error(req,'Dịch vụ chưa sẵn sàng.',503);
  const db=env.DB;
  try{
    if(path==='/admin'||path==='/api/admin')return await handleAdmin(req,env,path,u.origin);
    if(path==='/api/leaderboard'&&req.method==='GET')return res(req,{players:await leaderboard(db)});
    if(path==='/api/register'&&req.method==='POST'){
      const input=await body(req),nickname=typeof input.nickname==='string'?input.nickname.trim().normalize('NFC').replace(/\s+/g,' '):'';
      if(nickname.length<2||nickname.length>28||!/^([\p{L}\p{N} _.-])+$/u.test(nickname))return error(req,'Biệt danh 2–28 ký tự; chỉ dùng chữ, số, dấu cách, gạch và dấu chấm.');
      const token=makeToken(),id=crypto.randomUUID(),hash=await digest(token);
      try{await db.prepare('INSERT INTO players(id,nickname,token_hash,created_at) VALUES(?,?,?,?)').bind(id,nickname,hash,Date.now()).run()}
      catch(e){if(String(e).includes('UNIQUE'))return error(req,'Biệt danh đã tồn tại. Chọn tên khác hoặc khôi phục tài khoản.',409);throw e}
      return res(req,{nickname,score:0,solved:[],recoveryCode:token},201);
    }
    if(path==='/api/me'&&req.method==='GET'){const player=await authorize(req,db);if(!player)return error(req,'Mã khôi phục không hợp lệ.',401);return res(req,await profile(db,player))}
    if(path==='/api/answers'&&req.method==='POST'){
      const p=await authorize(req,db);if(!p)return error(req,'Vui lòng khôi phục tài khoản.',401);
      if(p.locked)return res(req,await profile(db,p));
      const input=await body(req);
      if(!Array.isArray(input.answers)||input.answers.length>600)return error(req,'Danh sách câu trả lời không hợp lệ.');
      const seen=new Set(),accepted=[];
      for(const a of input.answers){if(!a||typeof a.id!=='string'||!Number.isInteger(a.option)||a.option<0||a.option>3||!Object.hasOwn(KEY,a.id)||seen.has(a.id))continue;seen.add(a.id);if(KEY[a.id]===a.option)accepted.push(a.id)}
      const now=Date.now();
      for(let i=0;i<accepted.length;i+=80){
        const q=accepted.slice(i,i+80).map(id=>db.prepare('INSERT OR IGNORE INTO solved(player_id,question_id,solved_at) SELECT id,?,? FROM players WHERE id=? AND locked=0').bind(id,now,p.id));
        if(q.length)await db.batch(q);
      }
      return res(req,await profile(db,p));
    }
    return error(req,'Không tìm thấy.',404);
  }catch(e){if(e instanceof SyntaxError||e.message==='size')return error(req,'Dữ liệu không hợp lệ.');return error(req,'Dịch vụ bảng xếp hạng đang bận. Vui lòng thử lại.',503)}
}};

const KEY={"0-0-0": 0, "0-0-1": 1, "0-1-0": 1, "0-1-1": 0, "0-2-0": 2, "0-2-1": 3, "0-3-0": 1, "0-3-1": 3, "0-4-0": 3, "0-4-1": 0, "0-5-0": 2, "0-5-1": 0, "0-6-0": 0, "0-6-1": 3, "1-0-0": 1, "1-0-1": 3, "1-1-0": 2, "1-1-1": 0, "1-2-0": 3, "1-2-1": 2, "1-3-0": 0, "1-3-1": 1, "1-4-0": 1, "1-4-1": 2, "1-5-0": 1, "1-5-1": 1, "1-6-0": 1, "1-6-1": 2, "2-0-0": 0, "2-0-1": 1, "2-1-0": 2, "2-1-1": 1, "2-2-0": 0, "2-2-1": 2, "2-3-0": 2, "2-3-1": 1, "2-4-0": 2, "2-4-1": 0, "2-5-0": 3, "2-5-1": 1, "2-6-0": 2, "2-6-1": 1, "3-0-0": 0, "3-0-1": 1, "3-1-0": 3, "3-1-1": 0, "3-2-0": 1, "3-2-1": 3, "3-3-0": 0, "3-3-1": 2, "3-4-0": 1, "3-4-1": 1, "3-5-0": 0, "3-5-1": 3, "3-6-0": 0, "3-6-1": 0, "4-0-0": 2, "4-0-1": 1, "4-1-0": 1, "4-1-1": 2, "4-2-0": 1, "4-2-1": 0, "4-3-0": 0, "4-3-1": 2, "4-4-0": 0, "4-4-1": 0, "4-5-0": 2, "4-5-1": 1, "4-6-0": 1, "4-6-1": 3, "5-0-0": 0, "5-0-1": 3, "5-1-0": 1, "5-1-1": 1, "5-2-0": 0, "5-2-1": 0, "5-3-0": 3, "5-3-1": 3, "5-4-0": 1, "5-4-1": 1, "5-5-0": 3, "5-5-1": 2, "5-6-0": 3, "5-6-1": 2, "6-0-0": 0, "6-0-1": 3, "6-1-0": 3, "6-1-1": 3, "6-2-0": 0, "6-2-1": 2};

// Hosted authentication supplies the identity. The public quiz tokens have no admin role.
async function handleAdmin(req,env,path,origin){
 const db=env.DB, page=path==='/admin', method=req.method;
 const subject=req.headers.get('oai-authenticated-user-id');
 const email=req.headers.get('oai-authenticated-user-email');
 const deny=()=>page?portal(false,'Tài khoản này không có quyền quản trị.',403):error(req,'Không có quyền quản trị.',403);
 if(!subject||!email)return page?portal(false,'Đăng nhập bằng tài khoản ChatGPT của chủ trang.'):error(req,'Vui lòng đăng nhập.',401);
 if(!env.KTVM_OWNER_EMAIL||email.toLowerCase()!==env.KTVM_OWNER_EMAIL.toLowerCase())return deny();
 if(page&&method==='GET'){
   await db.prepare('INSERT OR IGNORE INTO admin_owner(slot,subject) VALUES(1,?)').bind(subject).run();
 }
 const owner=await db.prepare('SELECT subject FROM admin_owner WHERE slot=1').first();
 if(!owner||owner.subject!==subject)return deny();
 if(page)return portal(true);
 if(method==='GET'){
   const players=await db.prepare('SELECT p.id,p.nickname,p.hidden,p.locked,COUNT(s.question_id) score FROM players p LEFT JOIN solved s ON s.player_id=p.id GROUP BY p.id ORDER BY score DESC,p.nickname COLLATE NOCASE').all();
   const history=await db.prepare('SELECT p.nickname,m.action,m.changed_at FROM moderation_log m JOIN players p ON m.player_id=p.id ORDER BY m.id DESC LIMIT 50').all();
   return res(req,{players:players.results,history:history.results});
 }
 if(method!=='POST'||req.headers.get('origin')!==origin||req.headers.get('content-type')!=='application/json')return deny();
 const {action,id}=await body(req);
 const ops={hide:'hidden=1',restore:'hidden=0',lock:'locked=1',unlock:'locked=0'};
 if(!Object.hasOwn(ops,action)||typeof action!=='string'||typeof id!=='string')return error(req,'Thao tác không hợp lệ.');
 if(!await db.prepare('SELECT id FROM players WHERE id=?').bind(id).first())return error(req,'Không tìm thấy hồ sơ.',404);
 await db.batch([db.prepare('UPDATE players SET '+ops[action]+' WHERE id=?').bind(id),
 db.prepare('INSERT INTO moderation_log(player_id,action,changed_at) VALUES(?,?,?)').bind(id,action,Date.now())]);
 return res(req,{ok:true});
}
function portal(ok,message='',status=200){
 const nonce=makeToken();
 const html=`<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
 <title>Quản trị · Kinh tế học vĩ mô</title><style>
 *{box-sizing:border-box}body{font:16px/1.55 system-ui;color:#102340;background:#edf3fa;margin:0 auto;width:min(94%,880px);padding:30px 0}
 header,.entry,.buttons,nav{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
 h1{letter-spacing:-.05em;line-height:1.15;font-size:clamp(32px,6vw,52px)}a{color:#164ab3}
 section,.entry{background:white;padding:18px;border:1px solid #d5dfed;border-radius:18px;margin:10px 0}
 button,select,input,.signin{font:inherit;min-height:44px;padding:9px 14px;border:1px solid #ccd8e6;background:white;border-radius:12px;color:#102340}
 button,.signin{cursor:pointer;font-weight:650;font-size:14px}.signin{display:inline-block;text-decoration:none;background:#154cca;color:white}
 input{min-width:0;flex:1}button:hover{background:#e1edff}.danger{color:#a8203d}small{display:block;color:#48617e;font-size:14px}b{overflow-wrap:anywhere}p{margin:10px 0}
 details{margin-top:22px}summary{cursor:pointer}button:disabled{opacity:.55}.buttons{justify-content:flex-start}
 @media(max-width:550px){.buttons{width:100%}.buttons button{flex:1}input{flex-basis:100%}}
 </style><header><a href="https://ngtrung17.github.io/KTVM/">Kinh tế học vĩ mô</a>${ok||status===403?'<a href="/signout-with-chatgpt?return_to=%2Fadmin" target="_top">Đăng xuất</a>':''}</header>
 <h1>Quản trị bảng xếp hạng</h1>${!ok?`<section><p>${message}</p><a class="signin" href="/signin-with-chatgpt?return_to=%2Fadmin" target="_top">Đăng nhập với ChatGPT</a></section>`:`
 <section><b id="totals">Đang tải…</b><p>Gỡ khỏi bảng vẫn giữ hồ sơ và điểm. Khóa điểm sẽ ngừng cộng điểm mới cho đến khi mở lại.</p>
 <nav><input id="find" aria-label="Tìm biệt danh" type="search" placeholder="Tìm biệt danh"><select id="scope" aria-label="Lọc hồ sơ"><option value="">Tất cả</option><option value="hidden">Đã gỡ</option><option value="locked">Đã khóa</option></select><button id="refresh">Làm mới</button></nav></section>
 <div id="message" role="status"></div><main></main><details><summary>50 thao tác gần nhất</summary><section id="log"></section></details>
 <script nonce="${nonce}">
 const $=s=>document.querySelector(s),names={hide:'Gỡ khỏi bảng',restore:'Khôi phục',lock:'Khóa điểm',unlock:'Mở khóa'};
 let list=[],busy=false;
 function el(tag,text,cls=''){let x=document.createElement(tag);x.textContent=text;x.className=cls;return x}
 async function api(args){
  const r=await fetch('/api/admin',{cache:'no-store',...args}),d=await r.json();
  if(!r.ok)throw Error(d.error||'Hãy tải lại trang.');return d;
 }
 function draw(){
  const main=$('main');main.replaceChildren();
  for(const p of list){
   if(($('#scope').value&&!p[$('#scope').value])||!p.nickname.toLowerCase().includes($('#find').value.trim().toLowerCase()))continue;
   const row=el('div','','entry'),info=el('div',''),buttons=el('div','','buttons');
   info.append(el('b',p.nickname),el('small',p.score+' điểm · '+(p.hidden?'Đã gỡ':'Đang tham gia')+(p.locked?' · Đã khóa':'')));
   for(const action of [p.locked?'unlock':'lock',p.hidden?'restore':'hide']){
    const btn=el('button',names[action],action==='hide'?'danger':'');
    btn.onclick=async()=>{
     if(busy||!confirm(names[action]+' cho “'+p.nickname+'” ('+p.score+' điểm)?'))return;
     busy=true;btn.disabled=true;
     try{await api({method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,id:p.id})});await load(names[action]+' thành công · '+p.nickname)}
     catch(e){$('#message').textContent=e.message}finally{busy=false;btn.disabled=false}
    }; buttons.append(btn)
   }
   row.append(info,buttons);main.append(row);
  }
  if(!main.children.length)main.textContent='Không có hồ sơ phù hợp.';
 }
 async function load(note=''){
  try{const data=await api();list=data.players;draw();
   $('#message').textContent=note;
   $('#totals').textContent=list.length+' hồ sơ · '+list.filter(p=>p.hidden).length+' đã gỡ · '+list.filter(p=>p.locked).length+' đã khóa';
   $('#log').replaceChildren(...data.history.map(x=>el('p',new Date(x.changed_at).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'})+' · '+names[x.action]+' · '+x.nickname)));
   if(!data.history.length)$('#log').textContent='Chưa có thay đổi.';
  }catch(e){$('#message').textContent=e.message}
 }
 $('#find').oninput=draw;$('#scope').onchange=draw;$('#refresh').onclick=()=>load();load();
 </script>`}</html>`;
 return new Response(html,{status,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'private, no-store','X-Frame-Options':'DENY','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'none'; script-src 'nonce-"+nonce+"'; style-src 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'"}})
}
