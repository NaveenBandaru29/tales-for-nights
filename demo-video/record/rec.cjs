// Deterministic recorder: Chrome draws a frame only when told to, at exact 60 fps and 2.25x size.
const fs=require('fs'),{spawn}=require('child_process');
const V=require('path').join(__dirname,'..');const BASE='http://localhost:3210';const OUT=V+'/footage';fs.mkdirSync(OUT,{recursive:true});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const IO=`(()=>{const all=new Set();const px=(v,s)=>/%/.test(v)?parseFloat(v)/100*s:parseFloat(v)||0;
class IO{constructor(cb,o={}){this.cb=cb;this.th=[].concat(o.threshold??0);this.root=o.root||null;this.rootMargin=o.rootMargin||'0px';this.t=new Map();all.add(this)}observe(e){this.t.set(e,null)}unobserve(e){this.t.delete(e)}disconnect(){this.t.clear()}takeRecords(){return []}
check(){const W=innerWidth,H=innerHeight,m=this.rootMargin.trim().split(/\\s+/);const [a,b=a,c=a,d=b]=m;const R={l:-px(d,W),t:-px(a,H),r:W+px(b,W),b:H+px(c,H)};const out=[];for(const [e,was] of this.t){const r=e.getBoundingClientRect();const w=Math.min(r.right,R.r)-Math.max(r.left,R.l),h=Math.min(r.bottom,R.b)-Math.max(r.top,R.t);const hit=w>=0&&h>=0&&(r.width>0||r.height>0);const ratio=hit?(r.width*r.height?Math.max(0,w*h)/(r.width*r.height):1):0;const k=hit?1+this.th.filter(x=>ratio>=x).length:0;const on=hit&&(this.th.includes(0)||k>1);const key=k+'|'+on;if(key!==was){this.t.set(e,key);out.push({target:e,isIntersecting:on,intersectionRatio:ratio,boundingClientRect:r,intersectionRect:r,rootBounds:null,time:performance.now()})}}if(out.length)this.cb(out,this)}}
window.IntersectionObserver=IO;window.__io=()=>all.forEach(o=>{try{o.check()}catch(e){console.error(e)}})})();`;
const CLOCK=`Document.prototype.startViewTransition=undefined;(()=>{const real={st:window.setTimeout.bind(window),now:performance.now.bind(performance),date:Date.now};let v=0,id=1e6,on=false,off=0;const q=new Map();
window.__clock={start(){v=document.timeline.currentTime??real.now();off=real.date()-v;on=true},tick(ms){v+=ms;let n=0;while(n++<500){let b=null;for(const e of q)if(e[1].at<=v&&(!b||e[1].at<b[1].at))b=e;if(!b)break;const [k,t]=b;if(t.every!=null)t.at+=Math.max(4,t.every);else q.delete(k);try{t.fn(...t.a)}catch(e){console.error(e)}}}};
const add=(fn,ms,a,every)=>{const k=++id;q.set(k,{fn,a,at:v+(+ms||0),every:every?+ms||0:null});return k};
const ct=window.clearTimeout.bind(window),si=window.setInterval.bind(window),ci=window.clearInterval.bind(window);
window.setTimeout=(f,ms,...a)=>on&&ms>0&&typeof f==='function'?add(f,ms,a,false):real.st(f,ms,...a);window.setInterval=(f,ms,...a)=>on&&typeof f==='function'?add(f,ms,a,true):si(f,ms,...a);
window.clearTimeout=k=>{if(!q.delete(k))ct(k)};window.clearInterval=k=>{if(!q.delete(k))ci(k)};
performance.now=()=>on?v:Math.max(0,document.timeline.currentTime??real.now());const D=Date.now;Date.now=()=>on?off+v:D()})();`;
const ease={io:t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,out:t=>1-Math.pow(1-t,3),lin:t=>t,sine:t=>-(Math.cos(Math.PI*t)-1)/2};
exports.BASE=BASE;exports.OUT=OUT;
exports.rec=async(name,o,script)=>{
  const {user,url='/',width=1280,height=720,dsf=2.25,theme='dark',mobile=false,still=false,start=[width*.62,height*.7]}=o;const t0=Date.now();
  const port=9400+Math.floor(Math.random()*500);const ud=V+'/.cache/ud-'+name;fs.rmSync(ud,{recursive:true,force:true});
  const p=spawn(require('child_process').execSync('find '+V+'/node_modules/.remotion -type f -name chrome-headless-shell').toString().trim().split('\n')[0],['--remote-debugging-port='+port,'--enable-begin-frame-control','--run-all-compositor-stages-before-draw','--disable-threaded-animation','--disable-threaded-scrolling','--disable-checker-imaging','--disable-new-content-rendering-timeout','--hide-scrollbars','--no-sandbox','--mute-audio','--autoplay-policy=no-user-gesture-required','--force-color-profile=srgb','--force-device-scale-factor='+(o.dsf||2.25),'--font-render-hinting=none','--enable-font-subpixel-positioning','--user-data-dir='+ud,'about:blank'],{stdio:'ignore'});
  let v;for(let i=0;i<100;i++){try{v=await(await fetch(`http://127.0.0.1:${port}/json/version`)).json();break}catch{await sleep(100)}}
  const ws=new WebSocket(v.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let id=0;const w=new Map(),ev=[];
  ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){const x=w.get(m.id);w.delete(m.id);if(x)m.error?x[1](new Error(x[2]+': '+m.error.message)):x[0](m.result)}else ev.forEach(f=>f(m))};
  const send=(method,params={},sessionId)=>new Promise((r,j)=>{w.set(++id,[r,j,method]);ws.send(JSON.stringify({id,method,params,sessionId}))});
  const {targetId}=await send('Target.createTarget',{url:'about:blank',width,height,enableBeginFrameControl:true});const {sessionId}=await send('Target.attachToTarget',{targetId,flatten:true});const s=(m,a)=>send(m,a,sessionId);
  let T=parseFloat(fs.readFileSync('/proc/uptime','utf8'))*1000,frames=0,ff=null,busy=0;const log={name,width,height,cursor:[],marks:{},clicks:[]};const pend=new Set();
  ev.push(m=>{if(m.method==='Network.requestWillBeSent'&&!/_rsc|\.mp3/.test(m.params.request.url))pend.add(m.params.requestId);if(/Network\.loading(Finished|Failed)/.test(m.method))pend.delete(m.params.requestId);if(m.method==='Runtime.exceptionThrown')console.log(name,'PAGE ERR',m.params.exceptionDetails.exception?.description?.slice(0,200));
    if(m.method==='Page.javascriptDialogOpening')s('Page.handleJavaScriptDialog',{accept:true})});
  await Promise.all([s('Page.enable'),s('Network.enable'),s('Runtime.enable')]);
  await s('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:dsf,mobile});if(mobile)await s('Emulation.setTouchEmulationEnabled',{enabled:true});
  await s('Emulation.setTimezoneOverride',{timezoneId:'Asia/Kolkata'});await s('Browser.setDownloadBehavior',{behavior:'deny'}).catch(()=>{});
  let ls={theme};
  if(user){const st=JSON.parse(fs.readFileSync(`${V}/.cache/${user}.json`));for(const c of st.cookies)await s('Network.setCookie',{name:c.name,value:c.value,domain:'localhost',path:'/',httpOnly:c.httpOnly,secure:c.secure,sameSite:c.sameSite});for(const l of st.origins[0].localStorage)if(l.name!=='theme')ls[l.name]=l.value}
  await s('Page.addScriptToEvaluateOnNewDocument',{source:IO+CLOCK+`try{const o=${JSON.stringify(ls)};for(const k in o)if(!localStorage.getItem(k))localStorage.setItem(k,o[k])}catch{}`});
  const js=async e=>{const r=await s('Runtime.evaluate',{expression:e,awaitPromise:false,returnByValue:true});if(r.exceptionDetails)throw new Error(r.exceptionDetails.exception?.description||'js');return r.result.value};
  let cur=[...start],cap=false,on=false,down=false;
  const frame=async()=>{await js(on?'window.__clock&&window.__clock.tick(1000/60);window.__io&&__io()':'window.__io&&__io()').catch(()=>{});const shot=cap&&!still;
    const r=await s('HeadlessExperimental.beginFrame',{frameTimeTicks:T+=1000/60,interval:1000/60,...(shot&&{screenshot:{format:'jpeg',quality:97}})});
    if(shot){if(!r.screenshotData)throw new Error('no picture');const b=Buffer.from(r.screenshotData,'base64');if(!ff.stdin.write(b))await new Promise(r=>ff.stdin.once('drain',r));log.cursor.push([+cur[0].toFixed(1),+cur[1].toFixed(1),down?1:0]);frames++}
    if(cap&&still)frames++};
  const idle=async(ms=25000)=>{const t=Date.now();let q=0;while(Date.now()-t<ms){await frame();await sleep(12);if(pend.size===0){if(++q>25)return}else q=0}console.log(name,'not idle',pend.size)};
  const mouse=(type,x,y,extra={})=>{s('Input.dispatchMouseEvent',{type,x,y,...extra}).catch(()=>{})};
  const find=sel=>`(()=>{const vis=e=>{const r=e.getBoundingClientRect();return r.width>1&&r.height>1&&getComputedStyle(e).visibility!=='hidden'};const S=${JSON.stringify(sel)};let l;if(S.startsWith('text=')){const t=S.slice(5);l=[...document.querySelectorAll('button,a,label,[role=menuitem],[role=tab],[role=option],h1,h2,h3,p,span,li,td')].filter(e=>e.textContent.trim()===t);}else if(S.startsWith('has=')){const [a,t]=S.slice(4).split('>>');l=[...document.querySelectorAll(a)].filter(e=>e.textContent.includes(t))}else l=[...document.querySelectorAll(S)];return l.filter(vis)})()`;
  const r={js,frame,idle,log,get cur(){return cur},
    box:async(sel,n=0)=>{for(let i=0;i<240;i++){const b=await js(`(()=>{const e=${find(sel)}.at(${n});if(!e)return null;const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]})()`);if(b)return b;await frame();if(i>30)await sleep(20)}throw new Error(name+' not found '+sel)},
    hold:async sec=>{for(let i=0;i<Math.round(sec*60);i++)await frame()},
    mark:m=>{log.marks[m]=frames},
    start:async()=>{await idle();await js('window.__clock.start()');cap=on=true;if(!still)ff=spawn(V+'/.tools/ffmpeg',['-v','error','-y','-filter_threads','2','-f','image2pipe','-c:v','mjpeg','-framerate','60','-i','-','-vf','zscale=min=170m:rin=full:m=709:r=limited,format=yuv420p','-c:v','libx264','-preset','veryfast','-crf','12','-g','12','-color_range','tv','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-movflags','+faststart',`${OUT}/${name}.mp4`],{stdio:['pipe','inherit','inherit']});mouse('mouseMoved',...cur);await r.hold(.1)},
    moveTo:async(x,y,sec=.7)=>{const a=[...cur],n=Math.max(1,Math.round(sec*60)),dx=x-a[0],dy=y-a[1],len=Math.hypot(dx,dy)||1,bow=Math.min(40,len*.08);for(let i=1;i<=n;i++){const e=ease.io(i/n),k=Math.sin(Math.PI*e)*bow;cur=[a[0]+dx*e-dy/len*k,a[1]+dy*e+dx/len*k];mouse('mouseMoved',...cur);await frame()}},
    move:async(sel,sec=.7,n=0,fx=.5,fy=.5)=>{const b=await r.box(sel,n);await r.moveTo(b[0]+b[2]*fx,b[1]+b[3]*fy,sec)},
    press:async()=>{log.clicks.push(frames);down=true;mouse('mousePressed',...cur,{button:'left',clickCount:1});await r.hold(.08);down=false;mouse('mouseReleased',...cur,{button:'left',clickCount:1});await r.hold(.05)},
    click:async(sel,sec=.7,n=0,fx,fy)=>{await r.move(sel,sec,n,fx,fy);await r.hold(.08);await r.press()},
    type:async(text,cps=16)=>{let i=0;for(const c of text){s('Input.insertText',{text:c}).catch(()=>{});const f=60/cps*(.7+.6*((i*7919)%10)/10)*(c===' '?1.2:1);await r.hold(f/60);i++}},
    key:async(key,code,vk)=>{s('Input.dispatchKeyEvent',{type:'keyDown',key,code:code||key,windowsVirtualKeyCode:vk}).catch(()=>{});await frame();s('Input.dispatchKeyEvent',{type:'keyUp',key,code:code||key,windowsVirtualKeyCode:vk}).catch(()=>{});await frame()},
    scroll:async(to,sec=1.2,e='io')=>{const y0=await js('scrollY'),n=Math.round(sec*60);for(let i=1;i<=n;i++){await js(`window.scrollTo({top:${y0+(to-y0)*ease[e](i/n)},behavior:'instant'})`);await frame()}},
    wait:async(expr,max=20)=>{const t=Date.now();while(!(await js(expr))){if(Date.now()-t>max*1000)throw new Error(name+' wait '+expr);await frame()}},
    // Network time that the film does not need: page clock and picture stand still.
    skip:async(expr,max=20)=>{const t=Date.now();const c=cap;while(!(await js(expr))){if(Date.now()-t>max*1000)throw new Error(name+' skip '+expr);cap=false;await frame();cap=c;await sleep(10)}cap=c},
    goto:async u=>{cap=on=false;await s('Page.navigate',{url:BASE+u});for(let i=0;i<20;i++){await frame();await sleep(15)}},
    snap:async file=>{const q=await s('HeadlessExperimental.beginFrame',{frameTimeTicks:T+=1000/60,interval:1000/60,screenshot:{format:'png'}});if(q.screenshotData)fs.writeFileSync(file||`${OUT}/${name}.png`,Buffer.from(q.screenshotData,'base64'))}};
  let err;try{await r.goto(url);if(o.prep)await o.prep(r);await script(r)}catch(e){err=e;try{await r.snap(V+'/.cache/fail-'+name+'.png')}catch{}}
  if(ff){ff.stdin.end();await new Promise(r=>ff.on('close',r));fs.writeFileSync(`${OUT}/${name}.json`,JSON.stringify(log))}
  ws.close();p.kill('SIGKILL');fs.rmSync(ud,{recursive:true,force:true});console.log(name,err?'FAILED '+err.message:'ok',frames,'frames',((Date.now()-t0)/1000).toFixed(0)+'s',JSON.stringify(log.marks));if(err)process.exitCode=1;
};
