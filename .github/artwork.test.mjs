import { test } from 'node:test';
import assert from 'node:assert/strict';
import { summarize, skyline } from './skyline.mjs';
import { ticket } from './ticket.mjs';
import { river } from './river.mjs';

// 2024 年的第一天恰好是周一。构造连续日期，不需要网络或令牌。
function calendar(events={},length=364) {
  const contributionDays=Array.from({length},(_,i)=>({
    date:new Date(Date.UTC(2024,0,1+i)).toISOString().slice(0,10),
    contributionCount:events[i]??0
  }));
  return {weeks:[{contributionDays:contributionDays.slice(0,7)},{contributionDays:contributionDays.slice(7)}]};
}

test('只取最近 364 天，活跃天数按日期去重，并列时取最近的一段',()=>{
  const s=summarize(calendar({0:99,1:8,2:1,6:2,7:8},365));
  assert.equal(s.from,'2024-01-02');
  assert.equal(s.total,19);
  assert.equal(s.weeks.length,52);
  assert.deepEqual(s.weekdays,[1,1,1,0,0,0,1]);
  assert.equal(s.active,4);
  assert.equal(s.longest,2);
  assert.equal(s.longestStart,'2024-01-07');
  assert.equal(s.longestEnd,'2024-01-08');
  assert.equal(s.peak.date,'2024-01-08');
});

test('拒绝少一天、重复日期或非法的贡献次数',()=>{
  const repeated=calendar();
  repeated.weeks[0].contributionDays[3].date='2024-01-03';
  for (const c of [repeated,calendar({},363),calendar({8:-1}),calendar({8:2.4})]) {
    assert.throws(()=>summarize(c),/Incomplete/);
  }
});

test('电脑和手机两种版式在全年活跃、没有贡献时都能显示',()=>{
  const all=summarize(calendar(Array(364).fill(1)));
  const zero=summarize(calendar());
  assert.equal(all.longest,364);
  assert.deepEqual(all.weekdays,Array(7).fill(52));
  assert.equal(zero.longestStart,null);
  assert.match(ticket(zero),/暂无记录/);
  for(const s of [all,zero]) for(const draw of [skyline,ticket]) {
    assert.notEqual(draw(s),draw(s,true));
    for(const compact of [false,true]) {
      const svg=draw(s,compact);
      assert.match(svg,/prefers-reduced-motion/);
      assert.doesNotMatch(svg,/NaN|undefined|null|Infinity/);
    }
  }
});

test('保留蛇的路线与贡献格，拒绝不符合预期的输入',()=>{
  assert.throws(()=>river('<svg/>'),/Unsupported/);
  const grid='<rect class="c" x="1" y="1"/><rect class="s s1" x="1" y="1"/>';
  const source='<svg viewBox="-16 -32 880 192"><desc>snk</desc><style>:root{--ce:red}</style>'+grid+'</svg>';
  assert.ok(river(source).includes(grid));
  assert.notEqual(river(source),river(source,true));
});
