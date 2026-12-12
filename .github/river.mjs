// snk 以 16px 为一周，四周预留蛇转弯的空间。保留原坐标系和全部关键帧。
export function river(input, dark = false) {
  const match = typeof input === 'string' && input.trim().match(
    /^<svg\b[^>]*viewBox="-16 -32 (\d+) 192"[^>]*>\s*(<desc>[^<]*<\/desc>)\s*<style>([^<]+)<\/style>\s*((?:<rect class="c[ "][^>]*\/>\s*)+)((?:<rect class="u [^>]*\/>\s*)*)((?:<rect class="s [^>]*\/>\s*)+)<\/svg>$/
  );
  if (!match || ![864, 880, 896].includes(Number(match[1])) || !match[3].includes('--ce:')) {
    throw new Error('Unsupported Platane/snk SVG format or grid size');
  }
  const [, width, credit, css, cells, progress, snake] = match;
  const w = Number(width), sun = Math.round(w * .715);
  const [sky, mist, glow, far, hill, pine, shore, lake, light, stars] = dark
    ? ['#171541','#352f74','#d49ac2','#8165aa','#514484','#312c62','#1a1b46','#28275e','#fff7ce','#a7fbec']
    : ['#d5e9ff','#f9edff','#ffcf9f','#cf9bb7','#9786bc','#655e99','#393664','#7668a2','#fffada','#ffffff'];
  const palette = dark
    ? '--ce:#817ad137;--cb:#c4bcff1f;--c1:#7966bf;--c2:#a28aee;--c3:#cbb1ff;--c4:#f2ddff'
    : '--ce:#fffcffc4;--cb:#704d8e17;--c1:#c5aff0;--c2:#a184dc;--c3:#825ac9;--c4:#5334ab;--cs:#006963';

  // 固定种子，让相邻两天的山形和水面保持一致。
  let seed = 237;
  const rand = n => Math.floor(((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296) * n);
  const repeat = (n, draw) => Array.from({length: n}, (_, i) => draw(i)).join('');
  const dash = (x, y, length, h = 2) => `M${x} ${y}h${length}v${h}h-${length}Z`;
  function ridge(heights, color) {
    let path = 'M0 195';
    for (let x = 0; x < w; x += 4) {
      const p = x * (heights.length - 1) / w, i = Math.floor(p);
      const y = heights[i] + (heights[i + 1] - heights[i]) * (p - i);
      path += `V${Math.round(y / 2) * 2 + rand(3) - 1}h4`;
    }
    return `<path fill="${color}" d="${path}V195Z"/>`;
  }
  const forest = repeat(88, i => {
    const x = rand(185), size = .3 + (185 - x) / 230 + rand(7) / 10;
    return `<use href="#fir" transform="translate(${i % 2 ? x : w - x} 195) scale(${size.toFixed(2)})"/>`;
  });
  const wave = (i) => dash(sun - rand(24 + i * 3) + rand(8 + i * 3), 196 + 3 * i, 9 + rand(24));
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="242" viewBox="0 0 ${w} 242" role="img" aria-labelledby="river-title">
<title id="river-title">Lilac · 湖畔贡献日历</title>${credit}
<defs>
  <clipPath id="edge"><rect width="${w}" height="242" rx="14"/></clipPath>
  <linearGradient id="sky" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset=".71" stop-color="${mist}"/><stop offset="1" stop-color="${glow}"/></linearGradient>
  <linearGradient id="water" x2="0" y2="1"><stop stop-color="${glow}"/><stop offset=".84" stop-color="${lake}"/></linearGradient>
  <radialGradient id="halo"><stop stop-color="${light}" stop-opacity=".65"/><stop offset="1" stop-color="${light}" stop-opacity="0"/></radialGradient>
  <path id="fir" d="M-1 0v-4h-6v-2h2v-3h2v-2h-2v-2h2v-3h1v-3h1v-5h2v5h1v3h1v3h2v2H3v2h2v3h2v2H1v4Z"/>
  <g id="bank">
    ${ridge([168,150,171,166,181,162,154,173,182,192,175,165,152,168], far)}
    ${ridge([162,176,185,182,172,179,188,190,194,184,172,160], hill)}
    <g fill="${pine}">${forest}</g>
    ${ridge([178,185,191,194,195,195,195,195,195,195,195,195,194,188,181], shore)}
  </g>
</defs>
<style>
${css}
:root{${palette}}
@keyframes glint{to{opacity:.4;transform:translateX(6px)}}
@keyframes float{to{transform:translate(5px,-2px)}}
.glint{animation:glint 2.4s ease-in-out infinite alternate}
.float{animation:float 4s ease-in-out infinite alternate}
@media(prefers-reduced-motion:reduce){.s,.u,.c,.glint,.float{animation:none!important}}
</style>
<g clip-path="url(#edge)" shape-rendering="crispEdges">
  <path fill="url(#sky)" d="M0 0H${w}V195H0Z"/>
  <path class="glint" fill="${stars}" d="${repeat(43, () => dash(rand(w), 3 + rand(25), 2, 1 + rand(2)))}"/>
  <ellipse fill="url(#halo)" cx="${sun}" cy="173" rx="85" ry="32"/>
  <path fill="${light}" transform="translate(${sun} 170)" d="M-6-18h12v2h4v2h4v4h2v4h2V6h-2v4h-2v4h-4v2H6v2H-6v-2h-4v-2h-4v-4h-2V6h-2V-6h2v-4h2v-4h4v-2h4Z"/>
  <path fill="${light}" opacity=".55" d="${repeat(15, () => dash(rand(w), 150 + rand(30), 12 + rand(68)))}"/>
  <path fill="url(#water)" d="M0 195H${w}V242H0Z"/>
  <use href="#bank"/>
  <use href="#bank" transform="translate(0 312) scale(1 -.6)" opacity=".56"/>
  <path fill="${light}" opacity=".4" d="${repeat(86, () => dash(rand(w), 196 + rand(32), 3 + rand(31), 1))}"/>
  <path fill="${light}" d="${repeat(10, wave)}"/>
  <path class="glint" fill="${light}" d="${repeat(10, wave)}"/>
  <g transform="translate(284 209)">
    <g class="float">
      <path fill="${shore}" d="M-20-5h40v2h-4v3h-4v2h-24V0h-4v-3h-4ZM-3-5v-31h2v31Z"/>
      <path fill="${light}" d="M0-33h2v5h3v5h3v4h3v4h3v4h3v3H0ZM-6-26v18h-12v-3h3v-4h3v-4h3v-4h2v-3Z"/>
      <path fill="${light}" opacity=".66" d="M-9 5h24v2H-9ZM-15 9H2v2h-17ZM3 12h8v2H3Z"/>
    </g>
  </g>
  <path class="float" fill="${stars}" d="${repeat(25, i => dash(i % 2 ? rand(150) : w - rand(150), 167 + rand(37), 2))}"/>
  <g transform="translate(16 32)">${cells}${snake}</g>
  <!-- 将原有收集进度移至湖面下沿，避免遮挡倒影。 -->
  <g transform="translate(16 159) scale(1 .5)">${progress}</g>
</g>
</svg>`;
}
