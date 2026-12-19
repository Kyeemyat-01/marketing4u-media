// Marketing 4U post image renderer
// Usage: node tools/render.js spec.json out.jpg   (or a JSON array of specs + out dir)
// spec: { template, theme, size: "portrait"|"square", ...fields }  — see tools/README.md
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const FONTS = path.join(__dirname, 'fonts');
const f = n => 'file://' + path.join(FONTS, n);

const THEMES = {
  navy:   { bg:'#0E1B3D', bg2:'#13254F', panel:'rgba(255,255,255,.07)', line:'rgba(255,255,255,.14)', text:'#FFFFFF', body:'#D6DBE8', muted:'#9AA6C4', accent:'#FF7A1A', onAccent:'#0E1B3D', bad:'#FF9C94', good:'#6EE7B7', badBg:'rgba(255,90,78,.12)', goodBg:'rgba(61,220,151,.11)' },
  orange: { bg:'#FF7A1A', bg2:'#FF8C3A', panel:'rgba(14,27,61,.10)', line:'rgba(14,27,61,.18)', text:'#0E1B3D', body:'#1B2647', muted:'#5B3A1E', accent:'#0E1B3D', onAccent:'#FFFFFF', bad:'#8E1B10', good:'#0B5B3E', badBg:'rgba(255,255,255,.35)', goodBg:'rgba(255,255,255,.55)' },
  cream:  { bg:'#FFF4E8', bg2:'#FFE9D3', panel:'#FFFFFF', line:'rgba(14,27,61,.10)', text:'#0E1B3D', body:'#2C3655', muted:'#7A8199', accent:'#FF7A1A', onAccent:'#FFFFFF', bad:'#C8321F', good:'#11845B', badBg:'#FFE4DF', goodBg:'#DDF5EA' },
  forest: { bg:'#0F3D2E', bg2:'#14503C', panel:'rgba(255,255,255,.08)', line:'rgba(255,255,255,.16)', text:'#FFFFFF', body:'#D5E6DD', muted:'#9CC2B0', accent:'#F2C14E', onAccent:'#0F3D2E', bad:'#FFA69B', good:'#9BE7C4', badBg:'rgba(255,120,100,.13)', goodBg:'rgba(120,230,180,.12)' },
  plum:   { bg:'#2B1740', bg2:'#3A1F56', panel:'rgba(255,255,255,.08)', line:'rgba(255,255,255,.16)', text:'#FFFFFF', body:'#E4D9F0', muted:'#B9A6CF', accent:'#FF8FAB', onAccent:'#2B1740', bad:'#FFA0A0', good:'#9EEBC8', badBg:'rgba(255,110,110,.13)', goodBg:'rgba(120,230,180,.12)' },
  charcoal:{ bg:'#17181C', bg2:'#22242A', panel:'rgba(255,255,255,.07)', line:'rgba(255,255,255,.14)', text:'#FFFFFF', body:'#D3D5DB', muted:'#9A9EA8', accent:'#C6F432', onAccent:'#17181C', bad:'#FF9C94', good:'#C6F432', badBg:'rgba(255,90,78,.12)', goodBg:'rgba(198,244,50,.10)' },
  sky:    { bg:'#E6F0FF', bg2:'#D6E6FF', panel:'#FFFFFF', line:'rgba(11,37,69,.12)', text:'#0B2545', body:'#25406A', muted:'#5D7396', accent:'#1F5FD6', onAccent:'#FFFFFF', bad:'#C8321F', good:'#11845B', badBg:'#FDE8E5', goodBg:'#E1F5EC' },
  mint:   { bg:'#E6F6EE', bg2:'#D3EFE1', panel:'#FFFFFF', line:'rgba(14,59,46,.12)', text:'#0E3B2E', body:'#235243', muted:'#5E8072', accent:'#0F8A5F', onAccent:'#FFFFFF', bad:'#C8321F', good:'#0F8A5F', badBg:'#FDE8E5', goodBg:'#D7F2E4' },
  sand:   { bg:'#F4EADC', bg2:'#EADBC6', panel:'#FFFBF4', line:'rgba(60,35,20,.14)', text:'#2A1A12', body:'#4A3426', muted:'#8A6F5C', accent:'#B5452B', onAccent:'#FFFFFF', bad:'#B5452B', good:'#2F7A4B', badBg:'#F8DCD3', goodBg:'#DCEFDF' },
  ocean:  { bg:'#0B3443', bg2:'#0F4C5C', panel:'rgba(255,255,255,.08)', line:'rgba(255,255,255,.16)', text:'#FFFFFF', body:'#D2E7EC', muted:'#93BCC6', accent:'#FFB703', onAccent:'#0B3443', bad:'#FFA69B', good:'#8FE3C9', badBg:'rgba(255,120,100,.13)', goodBg:'rgba(120,230,190,.12)' },
  lemon:  { bg:'#FFF6CC', bg2:'#FFEC99', panel:'#FFFFFF', line:'rgba(43,35,0,.14)', text:'#2B2300', body:'#4A3F10', muted:'#7D7140', accent:'#E4572E', onAccent:'#FFFFFF', bad:'#C8321F', good:'#2F7A4B', badBg:'#FDE3DA', goodBg:'#DFF1DF' },
  white:  { bg:'#F4F6FB', bg2:'#E8EDF7', panel:'#FFFFFF', line:'rgba(14,27,61,.10)', text:'#0E1B3D', body:'#2C3655', muted:'#7A8199', accent:'#0E1B3D', onAccent:'#FFFFFF', bad:'#C8321F', good:'#11845B', badBg:'#FDE8E5', goodBg:'#E1F5EC', hi:'#FF7A1A' },
  berry:  { bg:'#3D0C24', bg2:'#521335', panel:'rgba(255,255,255,.08)', line:'rgba(255,255,255,.16)', text:'#FFFFFF', body:'#F0D9E3', muted:'#C9A0B3', accent:'#5EE6C1', onAccent:'#3D0C24', bad:'#FFA69B', good:'#8FF0D2', badBg:'rgba(255,120,100,.14)', goodBg:'rgba(94,230,193,.12)' },
  peach:  { bg:'#FFE9DD', bg2:'#FFD9C4', panel:'#FFFFFF', line:'rgba(60,20,10,.12)', text:'#3A1610', body:'#5A2E24', muted:'#93695C', accent:'#0F766E', onAccent:'#FFFFFF', bad:'#C8321F', good:'#0F766E', badBg:'#FBE0DA', goodBg:'#D8F0EC' },
};
const SIZES = { portrait:[1080,1350], square:[1080,1080] };

const esc = s => String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
// *word* = highlight, \n = line break
// Burmese has no word spaces for the browser to break on safely, so break lines only at the spaces we write
const nob = h => h.replace(/(^|>)([^<]+)(?=<|$)/g,(m,a,t)=>a+t.split(/( +)/).map(x=>/^ +$/.test(x)||!x?x:'<span class="w">'+x+'</span>').join(''));
const md = s => nob(esc(s).replace(/\*([^*]+)\*/g,'<em>$1</em>').replace(/\n/g,'<br>'));

const T = {
  statement: d => `
    ${d.kicker?`<div class="chip">${md(d.kicker)}</div>`:''}
    <div class="h" style="font-size:2.7em;line-height:1.5">${md(d.text)}</div>
    ${d.sub?`<div class="p" style="font-size:1.25em">${md(d.sub)}</div>`:''}`,
  tip: d => `
    <div class="row">${d.number?`<div class="num">${esc(d.number)}</div>`:''}${d.kicker?`<div class="chip">${md(d.kicker)}</div>`:''}</div>
    <div class="h" style="font-size:2em">${md(d.title)}</div>
    ${d.body?`<div class="p">${md(d.body)}</div>`:''}
    ${d.example?`<div class="box"><div class="lab">${md(d.exampleLabel||'ဥပမာ')}</div><div class="p strong">${md(d.example)}</div></div>`:''}`,
  beforeafter: d => `
    ${d.title?`<div class="h" style="font-size:1.75em">${md(d.title)}</div>`:''}
    <div class="box bad"><div class="lab">${md(d.beforeLabel||'❌ အရင်')}</div><div class="p strong" style="font-size:1.3em">${md(d.before)}</div></div>
    <div class="arrow">↓</div>
    <div class="box good"><div class="lab">${md(d.afterLabel||'✅ အခု')}</div><div class="p strong" style="font-size:1.3em">${md(d.after)}</div></div>
    ${d.note?`<div class="p muted">${md(d.note)}</div>`:''}`,
  checklist: d => `
    ${d.kicker?`<div class="chip">${md(d.kicker)}</div>`:''}
    <div class="h" style="font-size:1.85em">${md(d.title)}</div>
    <div class="list">${(d.items||[]).map(i=>`<div class="ck"><span class="cb"></span><div class="p strong">${md(i)}</div></div>`).join('')}</div>
    ${d.footer?`<div class="p muted">${md(d.footer)}</div>`:''}`,
  mythfact: d => `
    ${d.title?`<div class="h" style="font-size:1.6em">${md(d.title)}</div>`:''}
    <div class="box bad"><div class="lab">${md(d.mythLabel||'လူအများ ထင်တာ')}</div><div class="h" style="font-size:1.55em">${md(d.myth)}</div></div>
    <div class="box good"><div class="lab">${md(d.factLabel||'တကယ်တမ်းက')}</div><div class="p strong" style="font-size:1.3em">${md(d.fact)}</div></div>`,
  quote: d => `
    <div class="qm">“</div>
    <div class="h" style="font-size:2.15em;line-height:1.6">${md(d.quote)}</div>
    ${d.attribution?`<div class="p muted">— ${md(d.attribution)}</div>`:''}`,
  versus: d => `
    ${d.kicker?`<div class="chip">${md(d.kicker)}</div>`:''}
    <div class="h" style="font-size:1.9em">${md(d.question)}</div>
    <div class="vs">
      <div class="opt"><div class="ab">A</div><div class="p strong" style="font-size:1.25em">${md(d.a)}</div></div>
      <div class="opt"><div class="ab">B</div><div class="p strong" style="font-size:1.25em">${md(d.b)}</div></div>
    </div>
    ${d.footer?`<div class="p muted">${md(d.footer)}</div>`:''}`,
  chat: d => `
    ${d.title?`<div class="h" style="font-size:1.6em">${md(d.title)}</div>`:''}
    <div class="chat">${(d.messages||[]).map(m=>`<div class="bub ${m.from==='shop'?'me':'them'}"><div class="who">${md(m.from==='shop'?(d.shopLabel||'ဆိုင်'):(d.customerLabel||'Customer'))}</div>${md(m.text)}</div>`).join('')}</div>
    ${d.footer?`<div class="p muted">${md(d.footer)}</div>`:''}`,
  steps: d => `
    ${d.kicker?`<div class="chip">${md(d.kicker)}</div>`:''}
    <div class="h" style="font-size:1.85em">${md(d.title)}</div>
    <div class="steps">${(d.steps||[]).map((s,i)=>`<div class="st"><div class="sn">${i+1}</div><div><div class="h" style="font-size:1.2em">${md(s.h)}</div>${s.t?`<div class="p" style="font-size:1em">${md(s.t)}</div>`:''}</div></div>`).join('')}</div>`,
  note: d => `
    <div class="paper"><div class="tape"></div>
      ${d.title?`<div class="h" style="font-size:1.7em;color:#0E1B3D">${md(d.title)}</div>`:''}
      <div class="p" style="color:#2C3655;font-size:1.2em;line-height:1.95">${md(d.body)}</div>
    </div>`,
};

function page(spec){
  const th = THEMES[spec.theme] || THEMES.navy; const [W,H] = SIZES[spec.size] || SIZES.portrait;
  const hi = th.hi || th.accent;
  const body = (T[spec.template]||T.statement)(spec);
  const st = spec.style || 'classic'; const sq = spec.size==='square';
  const light = ['cream','white','sky','mint','sand','lemon','peach'].includes(spec.theme);
  const LBL = {statement:'ONE TRUTH',tip:'TIP',beforeafter:'BEFORE → AFTER',checklist:'SELF-CHECK',mythfact:'MYTH vs FACT',quote:'BIG IDEA',versus:'A or B ?',chat:'REPLY SCRIPT',steps:'HOW-TO',note:'NOTE'};
  const label = spec.section || LBL[spec.template] || 'MARKETING';
  const ink='#1E1E1E';
  const board = light ? '#2E3D36' : th.bg, chalkHi = light ? '#FFE27A' : hi, chalk='#F4F1E6';
  const noise = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .07 0'/%3E%3C/filter%3E%3Crect width='300' height='300' filter='url(%23n)'/%3E%3C/svg%3E")`;
  const face = light ? '#FFFFFF' : th.bg2;
  const STY = {
    classic: '',
    // content sits on a raised card over a dotted accent background
    card: `#r{background:${th.accent};background-image:radial-gradient(${th.onAccent}22 3px,transparent 3.5px);background-size:44px 44px;padding:${sq?'64px 60px 118px':'78px 60px 128px'}}
      .c{background:${th.bg};border-radius:40px;padding:${sq?'56px 60px':'70px 64px'};box-shadow:0 26px 60px rgba(0,0,0,.28)}
      .brand{color:${th.onAccent}}.brand b{color:${th.onAccent}}.deco{display:none}`,
    // magazine page: serif type, rules, left aligned, small caps header
    editorial: `#r{background:${light?th.bg:th.bg};font-family:NSerM,DMS,NSM,serif;padding:${sq?'150px 90px 150px':'190px 96px 170px'}}
      .h{font-family:DMS,NSerM,serif;font-weight:900;letter-spacing:.005em}.h .w{font-family:NSerM,DMS,serif}
      .p{font-family:NSerM,NSM,serif}
      em{color:${hi};background:linear-gradient(transparent 82%,${hi}55 82%)}
      .chip{background:none;color:${hi};padding:0;border-radius:0;font-family:NSM;letter-spacing:.04em;border-bottom:3px solid ${hi}}
      .chip em{color:${hi}}
      .ck,.opt,.box{background:none;border-radius:0;border:0;border-top:2px solid ${th.line};padding-left:0;padding-right:0}
      .box.bad,.box.good{border:0;border-top:3px solid currentColor;background:none}.box.bad{color:${th.bad}}.box.good{color:${th.good}}
      .num,.ab,.sn{border-radius:0;background:none;color:${hi};font-family:DMS;font-size:1.6em;width:auto;height:auto;justify-content:flex-start}
      .mast{position:absolute;left:${sq?90:96}px;right:${sq?90:96}px;top:${sq?64:80}px;display:flex;justify-content:space-between;align-items:flex-end;border-bottom:3px solid ${th.text};padding-bottom:16px;font-family:DMS,NSerM,serif;font-size:40px;color:${th.text}}
      .mast span{font-family:NSM;font-size:24px;color:${th.muted};letter-spacing:.06em}
      .brand{border-top:2px solid ${th.line};right:${sq?90:96}px;padding-top:14px;font-family:DMS}.deco{display:none}`,
    // neo-brutal: graph paper, hard shadows, highlighter marks
    marker: `#r{background-color:${th.bg};background-image:linear-gradient(${th.line} 1.5px,transparent 1.5px),linear-gradient(90deg,${th.line} 1.5px,transparent 1.5px);background-size:54px 54px}
      em{color:${th.text};background:linear-gradient(104deg,transparent 2%,${hi}${light?'66':'AA'} 4%,${hi}${light?'55':'99'} 96%,transparent 98%);padding:0 .12em;border-radius:.2em}
      .chip{transform:rotate(-2.5deg);border:3px solid ${th.text};box-shadow:6px 6px 0 ${th.text};border-radius:.3em}
      .ck,.opt,.box,.them,.paper{border:3px solid ${th.text};box-shadow:8px 8px 0 ${th.text};border-radius:.45em;background:${light?'#FFFFFF':th.bg2}}
      .box.bad{background:${th.badBg};border-color:${th.text}}.box.good{background:${th.goodBg};border-color:${th.text}}
      .me{border:3px solid ${th.text};box-shadow:8px 8px 0 ${th.text}}
      .num,.ab,.sn{border:3px solid ${th.text};border-radius:.3em}
      .deco{display:none}`,
    // big ghost character behind, accent bar on the left, square corners
    bold: `#r{background:${th.bg};padding-left:${sq?110:116}px}
      #r:before{content:'';position:absolute;left:0;top:0;bottom:0;width:26px;background:${hi}}
      .ghost{position:absolute;right:-30px;bottom:-120px;font-family:AB;font-size:${sq?620:720}px;line-height:1;color:${hi};opacity:.09;pointer-events:none}
      .h{letter-spacing:-.005em}
      .chip,.ck,.opt,.box,.bub,.num,.ab,.sn,.cb{border-radius:0}
      .chip{background:${th.text};color:${th.bg}}.chip em{color:${th.bg}}
      .brand{left:${sq?110:116}px}.deco{display:none}`,
    // split layout: solid accent block across the top with a big label, content below
    split: `#r{background:${th.bg};padding-top:${sq?300:380}px}
      .band{position:absolute;left:0;right:0;top:0;height:${sq?220:280}px;background:${th.accent};color:${th.onAccent};padding:0 ${sq?84:90}px;display:flex;flex-direction:column;justify-content:flex-end;padding-bottom:${sq?34:44}px}
      .band:after{content:'';position:absolute;left:${sq?84:90}px;bottom:-22px;width:140px;height:22px;background:${th.accent}}
      .band .lb{font-family:AB,NSM;font-size:${sq?74:86}px;line-height:1.05;letter-spacing:-.01em}
      .band .tp{position:absolute;top:${sq?40:50}px;left:${sq?84:90}px;right:${sq?84:90}px;display:flex;justify-content:space-between;font-family:AB;font-size:26px;opacity:.85}
      .chip{background:none;color:${hi};padding:0;border-radius:0;border-left:8px solid ${hi};padding-left:.5em}.chip em{color:${hi}}
      .ck,.opt,.box{border-radius:0;border-left:8px solid ${th.line}}.box.bad{border-left-color:${th.bad}}.box.good{border-left-color:${th.good}}
      .num,.ab,.sn{border-radius:.2em}
      .brand{right:${sq?84:90}px;text-align:right}.deco{display:none}`,
    // till receipt: white paper with torn zigzag edges, mono header, dashed separators
    receipt: `#r{background-color:${th.bg};background-image:repeating-linear-gradient(135deg,${th.line} 0 3px,transparent 3px 26px);padding:${sq?'70px 120px 120px':'86px 110px 136px'}}
      .c{position:relative;background:#FFFEF8;color:${ink};padding:${sq?'62px 56px':'74px 60px'};gap:.8em;-webkit-mask:conic-gradient(from 135deg at 50% 0,#0000,#000 1deg 89deg,#0000 90deg) 0 0/44px 51% repeat-x,conic-gradient(from -45deg at 50% 100%,#0000,#000 1deg 89deg,#0000 90deg) 0 100%/44px 51% repeat-x}
      .h,.p.strong{color:${ink}}.p{color:#3A3A3A}.p.muted,.lab{color:#7A7A7A}
      em{color:${ink};background:linear-gradient(transparent 55%,#FFD54ACC 55%)}
      .rh,.rf{flex:none;font-family:SM,NSM;color:${ink};text-align:center;font-size:.62em;letter-spacing:.08em;line-height:1.5}
      .rh{border-bottom:3px dashed #BDBDBD;padding-bottom:.6em}.rh b{display:block;font-size:1.5em;letter-spacing:.04em}
      .rf{border-top:3px dashed #BDBDBD;padding-top:.6em}.rf i{display:block;height:1.6em;margin:.4em auto 0;width:70%;font-style:normal;background:repeating-linear-gradient(90deg,${ink} 0 3px,transparent 3px 6px,${ink} 6px 7px,transparent 7px 11px,${ink} 11px 15px,transparent 15px 17px)}
      .chip{background:${ink};color:#FFF;border-radius:0;font-family:NSM}.chip em{color:#FFF;background:none}
      .ck,.opt,.box{background:none;border-radius:0;border:0;border-top:3px dashed #D0D0D0;padding-left:0;padding-right:0}
      .box.bad{background:#FDECE8;border:0;padding:.7em .9em}.box.good{background:#E6F4EA;border:0;padding:.7em .9em}.bad .lab{color:#B3261E}.good .lab{color:#1B7A45}
      .cb{border-color:${ink}}.num,.ab,.sn{background:${ink};color:#FFF}.arrow{color:${ink}}.qm{color:${ink}}
      .them{background:#F0F0F0;color:${ink}}.me{background:${ink};color:#FFF}.me em{color:#FFF;background:none}
      .paper{box-shadow:none;transform:none;border:2px solid #E5E0D0}
      .brand{color:${th.muted};left:${sq?120:110}px}.brand b{color:${hi}}.deco{display:none}`,
    // soft gradient mesh with a frosted glass card
    glass: `#r{background:${th.bg};background-image:radial-gradient(circle at 12% 14%,${hi}${light?'99':'AA'} 0,transparent 42%),radial-gradient(circle at 92% 38%,${th.good}${light?'88':'66'} 0,transparent 40%),radial-gradient(circle at 30% 96%,${th.bg2} 0,transparent 50%),radial-gradient(circle at 86% 92%,${hi}77 0,transparent 36%);padding:${sq?'70px 70px 118px':'86px 70px 132px'}}
      .c{background:${light?'rgba(255,255,255,.62)':'rgba(255,255,255,.10)'};border:2px solid ${light?'rgba(255,255,255,.9)':'rgba(255,255,255,.22)'};border-radius:56px;padding:${sq?'52px 58px':'64px 62px'};backdrop-filter:blur(40px);box-shadow:0 30px 80px rgba(0,0,0,${light?'.10':'.30'})}
      .ck,.opt,.box,.them{background:${light?'rgba(255,255,255,.75)':'rgba(255,255,255,.09)'};border-radius:28px;border:1.5px solid ${light?'rgba(255,255,255,.95)':'rgba(255,255,255,.16)'}}
      .box.bad{background:${th.badBg}}.box.good{background:${th.goodBg}}
      .chip{background:${light?'rgba(255,255,255,.85)':'rgba(255,255,255,.14)'};color:${th.text};border:1.5px solid ${light?'#fff':'rgba(255,255,255,.3)'}}.chip em{color:${hi}}
      .brand{color:${th.text};opacity:.8;left:${sq?70:70}px}.deco{display:none}`,
    // chalkboard in a wooden frame: chalk-white text, dashed chalk boxes, chalk-yellow highlights
    chalk: `#r{background:${board};background-image:${noise},radial-gradient(ellipse at 25% 18%,rgba(255,255,255,.09),transparent 55%),radial-gradient(ellipse at 80% 88%,rgba(255,255,255,.06),transparent 50%);border:${sq?30:34}px solid #8B5A33;box-shadow:inset 0 0 0 6px #6A4024,inset 0 0 90px rgba(0,0,0,.45);color:${chalk};padding:${sq?'58px 64px 96px':'78px 66px 116px'}}
      #r:after{content:'';position:absolute;right:${sq?70:76}px;bottom:${sq?30:36}px;width:120px;height:20px;border-radius:6px;background:#F7F4EA;box-shadow:0 3px 0 rgba(0,0,0,.25);transform:rotate(-4deg)}
      .h,.p,.p.strong,.bub{color:${chalk};text-shadow:0 0 2px rgba(255,255,255,.28)}.p{color:#DCD9CD}.p.muted,.lab{color:rgba(244,241,230,.62)}
      em{color:${chalkHi};background:none}
      .chip{background:none;color:${chalk};border:3px solid ${chalk};transform:rotate(-1.5deg);border-radius:12px 20px 10px 18px}.chip em{color:${chalkHi}}
      .ck,.opt,.box{background:rgba(255,255,255,.035);border:3px dashed rgba(244,241,230,.55);border-radius:16px 26px 14px 24px}
      .box.bad,.box.good{border:3px dashed}.box.bad{border-color:#FFA69B;background:rgba(255,166,155,.07)}.box.good{border-color:#9BE7C4;background:rgba(155,231,196,.07)}.bad .lab{color:#FFA69B}.good .lab{color:#9BE7C4}
      .num,.ab,.sn{background:none;color:${chalkHi};border:3px solid ${chalkHi}}.cb{border-color:${chalk}}.arrow,.qm{color:${chalkHi}}
      .them{background:none;border:3px dashed rgba(244,241,230,.55)}.me{background:rgba(255,255,255,.13);color:${chalk}}.me em{color:${chalkHi};text-decoration:none}
      .brand{color:rgba(244,241,230,.7);left:${sq?64:66}px;bottom:${sq?30:36}px}.brand b{color:${chalkHi}}.deco{display:none}`,
    // tabbed file folder: folder face with a label tab and paper clip, an accent sheet peeking out behind
    folder: `#r{background:${light?th.bg2:th.bg};background-image:${light?'':'linear-gradient(rgba(0,0,0,.28),rgba(0,0,0,.28)),'}repeating-linear-gradient(45deg,${th.line} 0 2px,transparent 2px 22px);padding:${sq?'150px 74px 112px':'184px 68px 132px'}}
      .sheet{position:absolute;left:${sq?96:90}px;right:${sq?58:52}px;top:${sq?118:150}px;bottom:${sq?96:116}px;background:${th.accent};border-radius:26px;transform:rotate(2.4deg);box-shadow:0 10px 30px rgba(0,0,0,.15)}
      .tab{position:absolute;z-index:2;left:${sq?74:68}px;top:${sq?92:126}px;height:62px;padding:0 42px;background:${face};border-radius:26px 26px 0 0;font-family:AB,NSM;font-size:26px;letter-spacing:.07em;color:${hi};display:flex;align-items:center;max-width:70%;overflow:hidden;white-space:nowrap}
      .c{position:relative;background:${face};border-radius:0 30px 30px 30px;padding:${sq?'50px 56px':'62px 58px'};box-shadow:0 26px 56px rgba(0,0,0,${light?'.14':'.40'})}
      .c:before{content:'';position:absolute;right:54px;top:-26px;width:30px;height:104px;border:7px solid ${light?'#9AA3B0':'#C9CED8'};border-radius:18px}
      .ck,.opt,.box,.them{background:${light?th.bg:th.panel};border-radius:16px}
      .box.bad{background:${th.badBg}}.box.good{background:${th.goodBg}}
      .chip{border-radius:8px}.num,.ab,.sn{border-radius:12px}
      .paper{transform:rotate(.6deg)}
      .brand{color:${light?th.muted:th.body};left:${sq?74:68}px}.deco{display:none}`,
  };
  const extra = (STY[st]||'') ;
  const mast = st==='editorial' ? `<div class="mast">Marketing 4U<span>${esc(spec.section||'BUSINESS GROWTH NOTES')}</span></div>` : '';
  const band = st==='split' ? `<div class="band"><div class="tp"><span>${esc(spec.bandNote||'')}</span></div><div class="lb">${md(label)}</div></div>` : '';
  const rbody = st==='receipt' ? `<div class="rh"><b>MARKETING 4U</b>${esc(spec.section||'NOTES FOR SHOP OWNERS')} · ${esc(LBL[spec.template]||'')}</div>${body}<div class="rf">THANK YOU · COME AGAIN<i></i></div>` : body;
  const folder = st==='folder' ? `<div class="sheet"></div><div class="tab">${esc(label)}</div>` : '';
  const ghost = st==='bold' ? `<div class="ghost">${esc(spec.ghost || spec.number || (spec.template==='mythfact'||spec.template==='versus'?'?':spec.template==='quote'?'“':'!'))}</div>` : '';
  return `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:NSM;font-weight:400;src:url(${f('noto-sans-myanmar-myanmar-400-normal.woff2')})}
@font-face{font-family:NSM;font-weight:600;src:url(${f('noto-sans-myanmar-myanmar-600-normal.woff2')})}
@font-face{font-family:NSM;font-weight:800;src:url(${f('noto-sans-myanmar-myanmar-800-normal.woff2')})}
@font-face{font-family:AB;src:url(${f('archivo-black-latin-400-normal.woff2')})}
@font-face{font-family:NSerM;font-weight:400;src:url(${f('noto-serif-myanmar-myanmar-400-normal.woff2')})}
@font-face{font-family:NSerM;font-weight:600 700;src:url(${f('noto-serif-myanmar-myanmar-700-normal.woff2')})}
@font-face{font-family:NSerM;font-weight:800 900;src:url(${f('noto-serif-myanmar-myanmar-900-normal.woff2')})}
@font-face{font-family:SM;font-weight:400 700;src:url(${f('space-mono-latin-700-normal.woff2')})}
@font-face{font-family:DMS;src:url(${f('dm-serif-display-latin-400-normal.woff2')})}
*{box-sizing:border-box}body{margin:0}
#r{position:relative;width:${W}px;height:${H}px;overflow:hidden;background:${spec.template==='quote'||spec.template==='statement'?th.bg:`linear-gradient(160deg,${th.bg} 0%,${th.bg} 70%,${th.bg2} 100%)`};color:${th.text};font-family:NSM,AB,sans-serif;word-break:keep-all;overflow-wrap:break-word;padding:${spec.size==='square'?'80px 84px 120px':'100px 90px 140px'}}
.c{height:100%;display:flex;flex-direction:column;justify-content:${spec.align==='top'?'flex-start':'center'};gap:.95em;font-size:38px}
em{font-style:normal;color:${hi}}
.w{white-space:nowrap}
.h{font-weight:800;line-height:1.55;color:${th.text}}
.p{font-weight:400;font-size:1.15em;line-height:1.8;color:${th.body}}
.p.strong{font-weight:600;color:${th.text}}
.p.muted{color:${th.muted};font-size:1em}
.chip{align-self:flex-start;background:${th.accent};color:${th.onAccent};font-weight:800;font-size:.85em;padding:.25em .9em;border-radius:999px;line-height:1.7}
.chip em{color:${th.onAccent}}
.row{display:flex;align-items:center;gap:.7em}
.num{width:2.6em;height:2.6em;border-radius:50%;background:${th.accent};color:${th.onAccent};font-family:AB;font-size:1.5em;display:flex;align-items:center;justify-content:center}
.box{background:${th.panel};border-radius:.8em;padding:.9em 1.1em;display:flex;flex-direction:column;gap:.25em}
.box.bad{background:${th.badBg};border:2px solid ${th.bad}55}.box.good{background:${th.goodBg};border:2px solid ${th.good}55}
.lab{font-weight:800;font-size:.85em;color:${th.muted}}.bad .lab{color:${th.bad}}.good .lab{color:${th.good}}
.arrow{align-self:center;color:${hi};font-family:AB;font-size:1.6em;line-height:.6}
.list{display:flex;flex-direction:column;gap:.55em}
.ck{display:flex;gap:.7em;align-items:flex-start;background:${th.panel};border-radius:.6em;padding:.55em .8em}
.cb{flex:none;width:1.1em;height:1.1em;margin-top:.35em;border:3px solid ${hi};border-radius:.25em}
.qm{font-family:AB;font-size:6em;line-height:.8;color:${hi};height:.6em}
.vs{display:grid;grid-template-columns:${spec.size==='square'?'1fr 1fr':'1fr'};gap:.7em}
.opt{background:${th.panel};border-radius:.8em;padding:.9em 1em;display:flex;gap:.8em;align-items:center}
.ab{flex:none;width:2em;height:2em;border-radius:50%;background:${th.accent};color:${th.onAccent};font-family:AB;font-size:1.2em;display:flex;align-items:center;justify-content:center}
.chat{display:flex;flex-direction:column;gap:.6em}
.bub{max-width:82%;padding:.6em 1em;border-radius:1.1em;font-size:1.15em;line-height:1.65;font-weight:600}
.bub .who{font-size:.7em;font-weight:800;opacity:.75}
.them{align-self:flex-start;background:${th.panel};color:${th.text};border-bottom-left-radius:.3em}
.me{align-self:flex-end;background:${th.accent};color:${th.onAccent};border-bottom-right-radius:.3em}.me em{color:${th.onAccent};text-decoration:underline}
.steps{display:flex;flex-direction:column;gap:.75em}
.st{display:flex;gap:.8em;align-items:flex-start}
.sn{flex:none;width:1.8em;height:1.8em;border-radius:50%;background:${th.accent};color:${th.onAccent};font-family:AB;font-size:1.1em;display:flex;align-items:center;justify-content:center;margin-top:.2em}
.paper{position:relative;background:#FFFDF7;border-radius:.4em;padding:1.6em 1.4em 1.4em;box-shadow:0 .8em 2em rgba(0,0,0,.25);transform:rotate(-1.2deg);background-image:repeating-linear-gradient(#FFFDF7 0 2.2em,#E9E4D6 2.2em calc(2.2em + 2px))}
.paper em{color:#E8660F}
.tape{position:absolute;top:-.6em;left:50%;width:5em;height:1.3em;margin-left:-2.5em;background:rgba(255,122,26,.75);transform:rotate(2deg)}
.brand{position:absolute;left:${spec.size==='square'?84:90}px;bottom:${spec.size==='square'?48:56}px;font-family:AB;font-size:30px;color:${th.muted}}.brand b{color:${hi};font-weight:400}
.deco{position:absolute;right:-120px;top:-120px;width:420px;height:420px;border-radius:50%;border:60px solid ${hi};opacity:.08}
${extra}
</style></head><body><div id="r">${ghost}${mast}${folder}${spec.deco===false?'':'<div class="deco"></div>'}${band}<div class="c">${rbody}</div><div class="brand">Marketing <b>4U</b></div></div>
<script>
const c=document.querySelector('.c');let s=38;
function over(){const r=c.getBoundingClientRect(),cs=getComputedStyle(c),k=[...c.children];if(!k.length)return false;
  const top=r.top+parseFloat(cs.paddingTop),bot=r.bottom-parseFloat(cs.paddingBottom),right=r.right-parseFloat(cs.paddingRight);
  return c.scrollHeight>c.clientHeight+2||c.scrollWidth>c.clientWidth+2||k[0].getBoundingClientRect().top<top-2||k[k.length-1].getBoundingClientRect().bottom>bot+2
    ||[...c.querySelectorAll('.w')].some(e=>e.getBoundingClientRect().right>right+2)}
window.fit=()=>{s=38;c.style.fontSize=s+'px';while(over()&&s>16){s-=0.5;c.style.fontSize=s+'px'}return s};
</script></body></html>`;
}

async function render(specs, outFn){
  const b = await chromium.launch().catch(() => chromium.launch({executablePath: '/opt/pw-browsers/chromium'})); const results=[];  // fall back to the preinstalled browser if versions differ
  for (const [i,spec] of specs.entries()){
    const [W,H] = SIZES[spec.size]||SIZES.portrait;
    const p = await b.newPage({viewport:{width:W,height:H},deviceScaleFactor:Math.min(2,2048/Math.max(W,H))});  // Facebook max 2048px
    const tmp=path.join(require('os').tmpdir(),'m4u-render-'+process.pid+'-'+i+'.html');fs.writeFileSync(tmp,page(spec));await p.goto('file://'+tmp,{waitUntil:'load'});
    await p.evaluate(()=>document.fonts.ready); await p.waitForTimeout(150);
    const fs_ = await p.evaluate(()=>fit());
    const out = outFn(spec,i);
    await p.screenshot({path:out,type:'jpeg',quality:92});
    results.push({out,fontPx:fs_}); await p.close();
  }
  await b.close(); return results;
}
module.exports={render,page,THEMES,TEMPLATES:Object.keys(T)};
if (require.main===module){
  const [,,inp,out] = process.argv; const data=JSON.parse(fs.readFileSync(inp,'utf8'));
  const specs=Array.isArray(data)?data:[data];
  if(Array.isArray(data)) fs.mkdirSync(out,{recursive:true});
  render(specs,(s,i)=>Array.isArray(data)?path.join(out,(s.name||('post-'+(i+1)))+'.jpg'):out)
    .then(r=>{r.forEach(x=>console.log(x.out,'font',x.fontPx,x.fontPx<24?'(WARNING: text too long, shorten it)':''))})
    .catch(e=>{console.error(e);process.exit(1)});
}
