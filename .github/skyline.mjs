// 每栋楼对应连续 7 天。只依赖 Node 内置模块，离线可用保存的日历测试渲染。
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export function summarize(calendar) {
  const days = calendar.weeks.flatMap(w => w.contributionDays).slice(-52 * 7);
  if (days.length !== 364 || days.some((d,i) =>
    !Number.isSafeInteger(d.contributionCount) || d.contributionCount < 0 ||
    !/^\d{4}-\d{2}-\d{2}$/.test(d.date) ||
    Date.parse(d.date) !== Date.parse(days[0].date) + 86400000*i
  )) throw Error('Incomplete contribution calendar');

  const weeks = Array(52).fill(0);
  let total = 0, active = 0, streak = 0, longest = 0, peak = days[0];
  for (const [index, day] of days.entries()) {
    const count = day.contributionCount;
    weeks[Math.floor(index/7)] += count;
    total += count;
    active += Number(count > 0);
    streak = count ? streak+1 : 0;
    longest = Math.max(longest, streak);
    if (count >= peak.contributionCount) peak = day;
  }
  return {weeks,total,active,longest,peak,from:days[0].date,to:days.at(-1).date};
}

export function skyline(calendar) {
  const {weeks,total,active,longest,peak,from,to} = summarize(calendar);
  // 用固定种子，零贡献周和背景远景保持稳定，不会每天随机重画。
  let seed = 617;
  const rand = max => Math.floor(((seed = (Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)*max);
  const box = (x,y,w,h,c) => '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>';
  const svg = [`<svg xmlns="http://www.w3.org/2000/svg" width="936" height="264" viewBox="0 0 936 264" role="img" aria-labelledby="title desc">
<title id="title">Lilac · GitHub 贡献记录</title>
<desc id="desc">${from} 至 ${to}，贡献 ${total} 次，活跃 ${active} 天，最长连续 ${longest} 天。楼高按每周贡献次数的对数缩放。</desc>
<defs>
  <linearGradient id="sky" x2="0" y2="1">
    <stop stop-color="#171544"/><stop offset=".34" stop-color="#40347d"/>
    <stop offset=".68" stop-color="#9774ca"/><stop offset=".9" stop-color="#ffc1b0"/>
  </linearGradient>
  <clipPath id="frame"><rect width="936" height="264" rx="14"/></clipPath>
  <path id="spark" d="M-1-5h2v4h4v2H1v4h-2V1h-4v-2h4z"/>
  <g id="car">
    <path fill="#a79bea" d="M0 4h4V0h55v2h3v10H0Z"/>
    <path fill="#3e3979" d="M0 8h62v3H0Z"/>
    <path fill="#fff3b9" d="M3 4h7v3H3zm11 0h6v3h-6zm10 0h6v3h-6zm10 0h6v3h-6zm10 0h6v3h-6zm10 0h5v3h-5z"/>
  </g>
</defs>
<style>
@keyframes blink{0%,100%{opacity:.28}50%{opacity:1}}
@keyframes bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
@keyframes streak{0%,72%{opacity:0;transform:translate(0,0)}76%{opacity:1}90%,100%{opacity:0;transform:translate(-205px,70px)}}
@keyframes ride{from{transform:translateX(951px)}to{transform:translateX(-198px)}}
.star{animation:blink 3s ease-in-out infinite}
.ghost{animation:bob 3.2s steps(6) infinite}
.comet{opacity:0;animation:streak 7s linear infinite}
.train{animation:ride 19s linear -6s infinite;transform:translateX(470px)}
@media(prefers-reduced-motion:reduce){.star,.ghost,.comet,.train{animation:none}}
</style>
<g clip-path="url(#frame)">
<rect width="936" height="192" fill="url(#sky)"/>
<g shape-rendering="crispEdges">`];
  const add = s => svg.push(s);
  for (let i=0;i<115;i++) {
    const x=rand(936), y=rand(113);
    if(x<295 && y>15 && y<90) continue;
    const size=1+rand(2);
    add(box(x,y,size,size,['#f1dafa','#af9ce9','#7569b5'][rand(3)]));
  }
  for (const [i,[x,y]] of [[20,31],[301,31],[368,89],[446,45],[582,63],[683,16],[752,75],[881,28],[907,98]].entries()) {
    add(`<use href="#spark" x="${x}" y="${y}" fill="#fff5d6" class="star" style="animation-delay:-${i*.7}s"/>`);
  }
  add(`<g class="comet">${Array.from({length:10},(_,i)=>box(649+i*6,16-i*2,6,2,i<4?'#fff6d9':'#b1ade1')).join('')}<use href="#spark" x="648" y="16" fill="#fff"/></g>`);
  // 月牙、碎云和两层山脊。
  add('<circle cx="816" cy="58" r="43" fill="#e3c1ff" opacity=".09"/><circle cx="816" cy="58" r="34" fill="#f7ccff" opacity=".1"/>');
  for(let y=-24;y<24;y+=3) {
    const x=Math.round(Math.sqrt(24**2-y*y)/3)*3;
    const edge = Math.abs(y+8)>=24 ? x : Math.min(x,12-Math.round(Math.sqrt(24**2-(y+8)**2)/3)*3);
    if(x+edge>0) add(box(816-x,58+y,x+edge,3,'#fff2c9'));
  }
  for(const [x,y,s] of [[304,80,1],[548,61,.7],[690,95,1.4],[841,85,.9],[22,101,1.3]]) {
    add(`<path transform="translate(${x} ${y}) scale(${s})" d="M0 0h22v-4h10v-5h28v5h12v4h35v3H0Z" fill="#e4beed" opacity=".26"/>`);
  }
  for(const [h,color] of [[106,'#68589e'],[130,'#453c80']]) {
    let d='M0 192', y=h;
    for(let x=0;x<=936;x+=6) {
      y=Math.max(h-18,Math.min(h+28,y+3*(rand(3)-1)));
      d+='V'+y+'h6';
    }
    add('<path d="'+d+'V192Z" fill="'+color+'"/>');
  }
  for(let x=0;x<936;x+=12) {
    const h=18+rand(32);
    add(box(x,180-h,11,h,'#352d69'));
    for(let y=184-h;y<169;y+=7) if(rand(3)===1) add(box(x+2,y,6,2,'#9e84ce'));
  }
  const max=Math.max(1,...weeks);
  weeks.forEach((value,i)=>{
    const x=i*18, height=14+Math.round(24*Math.log1p(value)/Math.log1p(max))*3;
    const y=180-height, color=['#1a1946','#212052','#211b49'][i%3];
    add(box(x,y,17,height,color)+box(x+2,y-2,13,2,color));
    if(value===max) add(box(x+8,y-14,2,12,color)+'<g class="star">'+box(x+7,y-15,4,4,'#ff9d95')+'</g>');
    for(let row=y+4;row<174;row+=7) {
      for(let col=0;col<3;col++) {
        const lit=value>0 && rand(10)<6;
        add(box(x+2+col*5,row,3,3,lit?['#ffd397','#a597ec','#80e0df','#ffe5b1'][rand(4)]:'#39356c'));
      }
    }
  });
  add(`<g transform="translate(0 166)"><g class="train"><use href="#car"/><use href="#car" x="64"/><use href="#car" x="128"/></g></g>
  ${box(0,178,936,3,'#7965ad')}${box(0,181,936,84,'#12122f')}`);
  // 自绘点阵字和与个人站配套的小幽灵，不依赖浏览器加载字体。
  const letters=[['1000','1000','1000','1000','1000','1000','1111'],['1','0','1','1','1','1','1'],['11','01','01','01','01','01','011'],['0000','0000','1110','0001','1111','1001','1111'],['0000','0000','0111','1000','1000','1000','0111']];
  function pixels(rows,x,y,unit,palette) {
    for(const [j,row] of rows.entries()) for(const [i,p] of [...row].entries()){
      if(palette[p]) add(box(x+i*unit,y+j*unit,unit,unit,palette[p]));
    }
  }
  for (const [shift,ink] of [[5,'#362661'],[0,'#fff7e6']]) {
    let x=40;
    for(const rows of letters) {
      pixels(rows,x,31+shift,7,{1:ink});
      x+=Math.max(...rows.map(r=>r.length))*7+11;
    }
  }
  add('<g class="ghost">');
  pixels(['00011111000','00122222100','01222222210','12222222221','12232223221','12232223221','12422222421','12222222221','12222222221','12211211221','01100100110'],228,40,4,{1:'#a58cdc',2:'#e3c9ff',3:'#292147',4:'#fa94b6'});
  add('</g></g>');
  const records=[
    [total,'近 52 周贡献'],
    [active,'活跃天数'],
    [longest,'最长连续天数'],
    [peak.contributionCount,peak.contributionCount?'单日最高 · '+peak.date.slice(5).replace('-','/'):'单日最高']
  ];
  records.forEach(([value,label],i)=>{
    const x=117+i*234;
    if(i) add(box(x-117,200,1,46,'#393961'));
    add(`<g transform="translate(${x} 0)" text-anchor="middle" font-family="system-ui, sans-serif">
      <text y="220" fill="${['#f4eaff','#80e5d5','#ffcf9e','#d7baff'][i]}" font-size="32" font-weight="700">${value}</text>
      <text y="247" fill="#c9c6e9" font-size="17">${label}</text>
    </g>`);
  });
  add('</g></svg>');
  return svg.join('\n');
}

if (process.argv[1] && import.meta.url===pathToFileURL(resolve(process.argv[1])).href) {
  const login = process.env.GITHUB_REPOSITORY_OWNER;
  if (!login || !process.env.GH_TOKEN) throw Error('Requires GitHub Actions context');
  const res = await fetch('https://api.github.com/graphql', {
    method:'POST', headers:{'Content-Type':'application/json',Authorization:'Bearer '+process.env.GH_TOKEN},
    body:JSON.stringify({query:'query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{weeks{contributionDays{date contributionCount}}}}}}',variables:{login}}),
    signal:AbortSignal.timeout(30000)
  });
  if (!res.ok) throw Error('Cannot load calendar: '+res.status);
  const data=await res.json();
  if(data.errors) throw Error(data.errors.map(e=>e.message).join(', '));
  const artwork=skyline(data.data.user.contributionsCollection.contributionCalendar);
  await mkdir('art',{recursive:true});
  await writeFile('art/skyline.svg',artwork);
}
