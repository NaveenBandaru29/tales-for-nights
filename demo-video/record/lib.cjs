const fs=require('fs');const {chromium}=require(process.env.PLAYWRIGHT||'playwright-core');
const V=require('path').join(__dirname,'..');
exports.V=V;exports.BASE='http://localhost:3210';
exports.creds=Object.fromEntries(fs.readFileSync(V+'/sample-data/.env.demo','utf8').trim().split('\n').map(l=>{const i=l.indexOf('=');return[l.slice(0,i),l.slice(i+1)]}));
exports.open=async(o={})=>{const b=await chromium.launch({executablePath:'/usr/bin/brave-browser',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=vulkan','--enable-features=Vulkan','--hide-scrollbars','--autoplay-policy=no-user-gesture-required']});return b};
exports.login=async(ctx,who)=>{const r=await ctx.request.post(exports.BASE+'/api/auth/login',{data:{username:exports.creds[who+'_USER'],password:exports.creds[who+'_PASSWORD']}});if(!r.ok())throw new Error('login '+r.status()+await r.text());return r};
