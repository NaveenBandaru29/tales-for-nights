# Writes the four HyperFrames chapters (opening, reveal, trust, close). Run: python3 gen.py
FONT="""@font-face{font-family:'Instrument Serif';src:url(assets/fonts/d902bc2bfdd0a4cb-s.p.1g73gv09-xcb6.woff2)}
@font-face{font-family:'Outfit';font-weight:100 900;src:url(assets/fonts/c0680f1bdb3a2e90-s.p.1gsd1jahc5dg_.woff2)}"""
BASE="""#root{position:absolute;inset:0;overflow:hidden;background:#0E0D0B;color:#F3EEE3;font-family:'Instrument Serif',serif}
.w{display:inline-block;white-space:pre}.sans{font-family:Outfit,sans-serif}
.art{position:absolute;left:0;top:0;width:100%;height:100%}"""
def comp(id,dur,css,html,js):
    open(f'compositions/{id}.html','w').write(f"""<template>
<style>{FONT}
{BASE}
{css}</style>
<div id="root" data-composition-id="{id}" data-width="1920" data-height="1080">
<div id="{id}-scene" class="clip" data-start="0" data-duration="{dur}" style="position:absolute;inset:0">
{html}
</div></div>
<script src="assets/gsap.min.js"></script>
<script>
(()=>{{const q=s=>document.querySelectorAll('[data-composition-id="{id}"] '+s);const tl=gsap.timeline({{paused:true}});
const at=(s,from,to,t)=>tl.fromTo(q(s),from,to,t);
{js}
tl.set({{}},{{}},{dur});window.__timelines=window.__timelines||{{}};window.__timelines['{id}']=tl}})();
</script>
</template>
""")
def words(cls,items):  # one span per word, each with the second the voice says it
    return ''.join(f'<span class="w {cls}" data-t="{t}">{w} </span>' for w,t in items)
SAY="q('.say').forEach(e=>tl.fromTo(e,{opacity:0,y:26},{opacity:1,y:0,duration:.55,ease:'power3.out'},+e.dataset.t-.08));"

# ---------- opening ----------
L=[("NEW",90,40,190,5.35),("LIVE NOW",560,64,150,5.72),("TRENDING",1318,92,104,6.0),("DON’T MISS THIS",96,270,164,6.24),("SHARE",1420,290,132,6.46),("WATCH NEXT",90,480,140,6.64),("ONE MORE",1070,470,156,6.8),("BREAKING",96,650,210,6.95),("YOU MAY LIKE",1262,664,82,7.08),("SCROLL",1262,760,112,7.2),("LAST CHANCE",96,880,168,7.3),("SWIPE",1340,892,142,7.38)]
loud=''.join(f'<div class="loud sans" data-t="{t}" style="left:{x}px;top:{y}px;font-size:{s}px">{w}</div>' for w,x,y,s,t in L)
comp('opening',9,""".line{position:absolute;left:200px;top:404px;width:1500px;font-size:132px;line-height:1.08;letter-spacing:-.01em}
.loud{position:absolute;font-weight:800;line-height:1;letter-spacing:-.02em;white-space:nowrap;color:#E9E9EC}
#noise{position:absolute;inset:0;opacity:0;background:#1a1a1d}#cut{position:absolute;inset:0;background:#0E0D0B;opacity:0}
#lamp{position:absolute;left:206px;top:330px;width:14px;height:14px;border-radius:50%;background:#D9A45F}""",
f"""<div id="lamp"></div><div class="line" id="one">{words('say',[('Some',1.2),('things',1.68),('can',1.98),('only',2.16),('be',2.52),('said',2.7)])}<br>{words('say',[('after',2.96),('midnight.',3.34)])}</div>
<div id="noise" data-layout-allow-overlap>{loud}</div><div id="cut"></div>""",
SAY+"""
at('#lamp',{scale:0,opacity:0},{scale:1,opacity:1,duration:.9,ease:'power2.out'},.25);
tl.to(q('#one'),{opacity:0,duration:.3,ease:'power2.in'},4.95);tl.to(q('#lamp'),{opacity:.0,duration:.25},5.05);
tl.set(q('#noise'),{opacity:1},5.35);
q('.loud').forEach((e,i)=>tl.fromTo(e,{opacity:0,scale:1.25},{opacity:1,scale:1,duration:.12,ease:'power4.out'},+e.dataset.t));
tl.fromTo(q('#noise'),{scale:1},{scale:1.06,duration:2.9,ease:'power1.in'},5.35);
tl.set(q('#cut'),{opacity:1},8.25);""")

# ---------- reveal: the art lands exactly where the real home page draws it ----------
layers=''.join(f'<img class="art" id="r-{n}" src="assets/art/hero-{n}-dark.webp">' for n in('base','stars-b','stars-a','moon'))
comp('reveal',11,"""#stage{position:absolute;left:931.5px;top:273px;width:855px;height:532.5px;transform-origin:50% 50%}
#name{position:absolute;left:0;right:0;top:784px;text-align:center;font-size:190px;line-height:1;letter-spacing:-.015em;white-space:nowrap}
.verb{position:absolute;left:132px;font-size:176px;line-height:1;letter-spacing:-.015em}
.sub{position:absolute;left:140px;font-size:32px;color:#A49D8E;letter-spacing:.01em}#dim{position:absolute;inset:0;background:#0E0D0B}""",
f"""<div id="stage" data-layout-allow-overflow>{layers}</div><div id="dim"></div>
<div id="name">{words('nm',[('Tales',0),('for',0),('Nights',0)])}</div>
<div class="verb" id="v1" style="top:236px">Read.</div><div class="verb" id="v2" style="top:448px">Write.</div><div class="verb" id="v3" style="top:660px">Run it all.</div>""",
"""tl.fromTo(q('#dim'),{opacity:1},{opacity:0,duration:1.1,ease:'power2.out'},.02);
tl.fromTo(q('#stage'),{x:-399,y:-150,scale:1.72},{x:-399,y:-172,scale:1.42,duration:4.6,ease:'power2.out'},0);
tl.fromTo(q('#r-moon'),{y:190,rotation:-7},{y:0,rotation:0,duration:2.6,ease:'power3.out'},0);
tl.fromTo(q('#r-stars-a'),{y:-120},{y:0,duration:3.2,ease:'power3.out'},0);
tl.fromTo(q('#r-stars-b'),{y:-210},{y:0,duration:3.6,ease:'power3.out'},0);
q('.nm').forEach((e,i)=>tl.fromTo(e,{opacity:0,y:60},{opacity:1,y:0,duration:.8,ease:'power3.out'},1.0+i*.3));
tl.to(q('#name'),{opacity:0,y:-34,duration:.4,ease:'power2.in'},4.65);
tl.to(q('#stage'),{x:0,y:0,scale:1,duration:1.5,ease:'power3.inOut'},4.7);
[['#v1',6.12],['#v2',7.02],['#v3',8.24]].forEach(([s,t])=>tl.fromTo(q(s),{opacity:0,x:-40},{opacity:1,x:0,duration:.6,ease:'power3.out'},t));
[['#v1',9.95],['#v2',10.02],['#v3',10.09]].forEach(([s,t])=>tl.to(q(s),{opacity:0,x:-30,duration:.35,ease:'power2.in'},t));""")

# ---------- trust: one lamp for each promise ----------
box=[(52,28,112,170),(80,184,166,356),(488,12,542,136),(543,26,590,190)]
W,H=640,382
lamps=''.join(f'<img class="art lamp" src="assets/art/charm-lanterns-dark.webp" style="clip-path:inset({y0/H*100:.2f}% {100-x1/W*100:.2f}% {100-min(y1,H)/H*100:.2f}% {x0/W*100:.2f}%);transform-origin:{(x0+x1)/2/W*100:.1f}% {y0/H*100:.1f}%">' for x0,y0,x1,y1 in box)
rows=[("Hashed passwords",3.5),("Protected sessions",4.68),("Limited sign-in attempts",6.2),("Every permission checked on the server",7.95)]
rowh=''.join(f'<div class="row" data-t="{t}" style="top:{470+i*104}px"><i></i><span>{w}</span></div>' for i,(w,t) in enumerate(rows))
comp('trust',12.5,"""#art{position:absolute;left:0;top:-34px;width:1920px;height:1146px}
#head{position:absolute;left:560px;top:250px;width:1000px;font-size:138px;line-height:1;letter-spacing:-.015em}
.row{position:absolute;left:566px;width:830px;height:104px;font:400 42px/104px Outfit,sans-serif;color:#F3EEE3}
.row i{position:absolute;left:0;top:0;width:100%;height:2px;background:#3A342A;transform-origin:0 50%}""",
f"""<div id="art" data-layout-allow-overflow>{lamps}</div><div id="head">{words('hd',[('Built',1.8),('to',2.08),('be',2.24),('trusted.',2.34)])}</div>{rowh}""",
"""q('.lamp').forEach((e,i)=>{tl.fromTo(e,{opacity:0},{opacity:.2,duration:1,ease:'power1.out'},.15+i*.12)});
q('.hd').forEach(e=>tl.fromTo(e,{opacity:0,y:40},{opacity:1,y:0,duration:.6,ease:'power3.out'},+e.dataset.t-.1));
q('.row').forEach((r,i)=>{const t=+r.dataset.t,l=q('.lamp')[i];tl.fromTo(r.children[0],{scaleX:0},{scaleX:1,duration:.7,ease:'power3.out'},t-.1);tl.fromTo(r.children[1],{opacity:0,y:18},{opacity:1,y:0,duration:.5,ease:'power3.out'},t);
tl.to(l,{opacity:1,duration:.18,ease:'power2.out'},t);tl.fromTo(l,{rotation:0},{rotation:i%2?-3:3,duration:.7,ease:'power2.out'},t);tl.to(l,{rotation:i%2?1.6:-1.6,duration:1.1,ease:'sine.inOut'},t+.7);tl.to(l,{rotation:0,duration:1.2,ease:'sine.inOut'},t+1.8)});
tl.fromTo(q('#art'),{scale:1.05},{scale:1,duration:12,ease:'sine.out'},0);""")

# ---------- close ----------
layers=''.join(f'<img class="art" id="c-{n}" src="assets/art/hero-{n}-dark.webp">' for n in('base','stars-b','stars-a','moon'))
comp('close',13,"""#sky{position:absolute;left:310px;top:20px;width:1300px;height:809px;transform-origin:50% 40%}
.big{position:absolute;left:0;right:0;text-align:center;font-size:128px;line-height:1.06;letter-spacing:-.012em}
#end{position:absolute;left:0;right:0;top:404px;text-align:center;font-size:216px;line-height:1;letter-spacing:-.018em;white-space:nowrap}
#tag{position:absolute;left:0;right:0;top:648px;text-align:center;font:400 36px/1.3 Outfit,sans-serif;color:#A49D8E;letter-spacing:.02em}
#fade,#dim{position:absolute;inset:0;background:#0E0D0B}""",
f"""<div id="dim"></div><div class="big" id="l1" style="top:396px">{words('say',[('Every',.8),('night,',1.3),('someone',1.88)])}<br>{words('say',[('has',2.18),('something',2.36),('to',2.64),('say.',2.84)])}</div>
<div class="big" id="l2" style="top:446px;font-size:150px">{words('say',[('Give',4.44),('it',4.88),('a',4.98),('place',5.04),('to',5.26),('stay.',5.48)])}</div>
<div id="sky" data-layout-allow-overflow>{layers}</div>
<div id="end">Tales for Nights</div><div id="tag">I walk, I weep, I write.</div><div id="fade"></div>""",
SAY+"""tl.to(q('#l1'),{opacity:0,y:-24,duration:.4,ease:'power2.in'},4.0);
tl.to(q('#l2'),{opacity:0,duration:.4,ease:'power2.in'},6.85);
tl.fromTo(q('#sky'),{opacity:0,y:110,scale:.94},{opacity:1,y:-10,scale:.74,duration:2.4,ease:'power3.out'},6.95);
tl.to(q('#sky'),{scale:.72,duration:3.6,ease:'sine.out'},9.35);
tl.fromTo(q('#c-moon'),{y:120,rotation:-5},{y:0,rotation:0,duration:2.2,ease:'power3.out'},6.95);
tl.fromTo(q('#c-stars-a'),{y:-90},{y:0,duration:2.6,ease:'power3.out'},6.95);tl.fromTo(q('#c-stars-b'),{y:-150},{y:0,duration:2.8,ease:'power3.out'},6.95);
tl.set(q('#end'),{y:330},0);tl.set(q('#tag'),{y:330},0);
tl.fromTo(q('#end'),{opacity:0},{opacity:1,duration:.7,ease:'power2.out'},7.4);
tl.fromTo(q('#tag'),{opacity:0},{opacity:1,duration:.7,ease:'power2.out'},8.7);
tl.fromTo(q('#fade'),{opacity:0},{opacity:1,duration:.8,ease:'power1.in'},12.15);""")

D=[('opening',9),('reveal',11),('trust',12.5),('close',13)];t=0;h=''
for i,(n,d) in enumerate(D):
    h+=f'<div id="s-{n}" class="clip" data-composition-id="{n}" data-composition-src="compositions/{n}.html" data-start="{t}" data-duration="{d}" data-track-index="1" data-track-kind="graphics" data-width="1920" data-height="1080"></div>\n';t+=d
open('index.html','w').write(f"""<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Tales for Nights: motion chapters</title><script src="assets/gsap.min.js"></script><style>body{{margin:0;background:#0E0D0B}}</style></head><body>
<div id="root" data-composition-id="main" data-start="0" data-duration="{t}" data-width="1920" data-height="1080">
{h}</div>
<script>window.__timelines=window.__timelines||{{}};window.__timelines["main"]=gsap.timeline({{paused:true}});</script></body></html>""")
