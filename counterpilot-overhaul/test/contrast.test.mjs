import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8').toLowerCase();
function luminance(hex){let h=hex.replace('#','');if(h.length===3)h=[...h].map(c=>c+c).join('');
 const rgb=[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255).map(c=>c<=0.03928?c/12.92:((c+0.055)/1.055)**2.4);
 return 0.2126*rgb[0]+0.7152*rgb[1]+0.0722*rgb[2];}
function ratio(fg,bg){const[hi,lo]=[luminance(fg),luminance(bg)].sort((a,b)=>b-a);return(hi+0.05)/(lo+0.05);}
// Parse the actual CSS rule for a selector; fg/bg are bound to the element,
// not hard-coded pairs (Neto audit msg_20261216_10211: inherited fg was missed).
function rule(sel){const m=html.match(new RegExp('(?<![\\w,-])'+sel.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\{([^}]*)\\}'));
 assert.ok(m,`rule ${sel} present`);const d={};for(const part of m[1].split(';')){const[k,v]=part.split(':');if(k&&v)d[k.trim()]=v.trim();}return d;}
const rootVars={};{const m=html.match(/:root\{([^}]*)\}/);assert.ok(m,':root tokens present');
 for(const part of m[1].split(';')){const[k,v]=part.split(':');if(k&&v)rootVars[k.trim()]=v.trim();}}
function colorOf(v){let s=v;const varMatch=s&&s.match(/var\((--[\w-]+)\)/);
 if(varMatch){assert.ok(rootVars[varMatch[1]],`token ${varMatch[1]} defined`);s=rootVars[varMatch[1]];}
 const m=s&&s.match(/#[0-9a-f]{3,6}/);assert.ok(m,`color in "${v}"`);return m[0];}
const body=rule('body'), nav=rule('nav button'), on=rule('nav button.on'),
 act=rule('button.act'), card=rule('.card'), tag=rule('.tag');
const textPairs=[
 [colorOf(body.color),colorOf(body.background),'body text'],
 [colorOf(nav.color),colorOf(nav.background),'nav text'],
 // active tab: fg MUST come from its own rule, never inherited
 [colorOf(on.color),colorOf(on.background),'active tab'],
 [colorOf(act.color),colorOf(act.background),'action button'],
 [colorOf(tag.color),colorOf(card.background),'tag on card'],
];
const nonTextPairs=[
 [colorOf(nav.border),colorOf(body.background),'nav border vs body'],
 [colorOf(card.border),colorOf(body.background),'card border vs body'],
 [colorOf(nav.border),colorOf(nav.background),'nav border vs nav bg'],
 [colorOf(card.border),colorOf(card.background),'card border vs card bg'],
];
test('contrast gate: element-bound colors meet WCAG 2.2 AA',()=>{
 for(const[fg,bg,name]of textPairs)assert.ok(ratio(fg,bg)>=4.5,`${name}: ${fg} on ${bg} = ${ratio(fg,bg).toFixed(2)} >= 4.5`);
 for(const[fg,bg,name]of nonTextPairs)assert.ok(ratio(fg,bg)>=3,`${name}: ${fg} on ${bg} = ${ratio(fg,bg).toFixed(2)} >= 3`);
});
