// 票面按「有过贡献的日期」计数。同一天有多次贡献，也只点亮一次。
const days = ['周一','周二','周三','周四','周五','周六','周日'];
const short = date => date.slice(5).replace('-', '/');
const text = (x,y,size,body,color='#302555',weight=600,anchor='middle') =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${color}" font-weight="${weight}" font-size="${size}">${body}</text>`;

function train() {
  return `<g shape-rendering="crispEdges" transform="scale(3)">
    <path fill="#362755" d="M-9 0H9V1H11V3H13V19H12V21H10V23H-10V21H-12V19H-13V3H-11V1H-9Z"/>
    <path fill="#fcf0db" d="M-9 2H9V3H11V18H-11V3H-9Z"/>
    <path fill="#8d69d7" d="M-11 12H11V15H-11Z"/>
    <path fill="#493a77" d="M-9 5H9V12H-9ZM-6 17H6V20H-6Z"/>
    <path fill="#8bceeb" d="M-8 6H-1V11H-8ZM1 6H8V11H1Z"/>
    <path fill="#fff" d="M-5 6H-3V7H-4V8H-5V9H-6V10H-7V9H-6V8H-5Z"/>
    <path fill="#fa8565" d="M-4 3H4V4H-4Z"/>
    <path class="lamps" fill="#ffbe54" d="M-10 15H-7V17H-10ZM7 15H10V17H7Z"/>
    <path fill="#362755" d="M-7 23H-4V24H-7ZM4 23H7V24H4ZM-9 24H-6V25H-9ZM6 24H9V25H6ZM-11 25H-8V26H-11ZM8 25H11V26H8Z"/>
  </g>`;
}

export function ticket(summary,compact=false) {
  const {from,to,weekdays,longest,longestStart,longestEnd}=summary;
  const width=compact?624:936, height=compact?502:302;
  const max=Math.max(1,...weekdays);
  const streakDates=longest ? short(longestStart)+' – '+short(longestEnd) : '暂无记录';
  const perDay=weekdays.map((n,i)=>days[i]+' '+n+' 天').join('，');
  const out=[`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="title desc">
  <title id="title">Lilac · 近 52 周的贡献日历</title>
  <desc id="desc">${from} 至 ${to}。按活跃天数统计，${perDay}。连续贡献最长 ${longest} 天，${streakDates}。</desc>
  <style>
    text{font-family:system-ui,"Microsoft YaHei",sans-serif;font-variant-numeric:tabular-nums}
    @keyframes grow{from{transform:scaleY(0)}to{transform:scaleY(1)}}
    @keyframes drive{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}
    @keyframes lights{50%{fill:#fff9bd}}
    .bar{animation:grow .6s ease-out backwards}
    .engine{animation:drive 1.5s steps(2) infinite}
    .lamps{animation:lights 1.5s ease-in-out infinite}
    @media(prefers-reduced-motion:reduce){.bar,.engine,.lamps{animation:none}}
  </style>
  <defs>
    <clipPath id="paper"><rect width="${width}" height="${height}" rx="21"/></clipPath>
    <mask id="cuts">
      <rect width="100%" height="100%" fill="white"/>
      <circle cx="${compact?0:624}" cy="${compact?302:0}" r="15"/>
      <circle cx="624" cy="302" r="15"/>
    </mask>
    <pattern id="ridges" width="10" height="10" patternUnits="userSpaceOnUse">
      <rect width="10" height="2" fill="#fff4e4" y="8"/>
    </pattern>
  </defs>
  <g clip-path="url(#paper)" mask="url(#cuts)">
  <rect width="100%" height="100%" fill="#fff4e4"/>
  <rect x="${compact?0:624}" y="${compact?302:0}" width="100%" height="100%" fill="#d4c5fc"/>
  <path d="${compact?'M16 302h592':'M624 16v270'}" stroke="#674e91" opacity=".6" stroke-width="2" stroke-dasharray="7 6"/>
  <path d="M36 73H588" stroke="#362655" stroke-width="2"/>
  ${text(35,49,25,'活跃天数','#302555',750,'start')}
  ${text(588,48,20,from.replaceAll('-','.')+'  —  '+to.replaceAll('-','.'),'#685878',500,'end')}`];

  // 高度只比较星期之间的差异；标签是准确天数，允许多个星期并列第一。
  weekdays.forEach((n,i)=>{
    const x=78+i*78, h=n===0?0:Math.max(6,Math.round(110*n/max));
    const first=n===max, tint=first?'#d64e43':'#7055ad';
    out.push(`<g transform="translate(${x},230)">
      <g class="bar" style="animation-delay:${i*55}ms">
        <rect x="-21" y="${-h}" width="42" height="${h}" rx="4" fill="${tint}"/>
        <rect x="-21" y="${-h}" width="42" height="${h}" fill="url(#ridges)"/>
      </g>
      ${text(0,-h-10,24,n,first?'#ac3428':'#372657',750)}
      ${text(0,37,21,days[i],first?'#ac3428':'#514366')}
    </g>`);
  });
  const x=compact?400:780, y=compact?334:125;
  out.push(`<g transform="translate(${compact?140:780} ${compact?359:24})"><g class="engine">${train()}</g></g>
  ${text(x,y,compact?25:21,'最长连续贡献')}
  ${text(x,y+65,51,longest+' 天','#34245b',750)}
  ${text(x,y+106,24,streakDates,'#51416c',550)}
  <path d="M${x-103} ${y+130}h206" stroke="#66528e" stroke-width="2"/>
  ${text(x,y+155,17,'L I L A C　 /　 5 2 W','#58407f',680)}
  </g></svg>`);
  return out.join('\n');
}
