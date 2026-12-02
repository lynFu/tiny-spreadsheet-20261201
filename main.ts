import{mkdirSync as mk,readdirSync as rd2,readFileSync as rf,writeFileSync as wf}from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
const TK=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)|(\w[\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const at=s=>[s.charCodeAt(0)-64,+s.slice(1)];
const[V,D,R,A,U,C,M]=['#VALUE!','#DIV/0!','#REF!','#N/A','#NUM!','#CIRC!','#NAME?'].map(c=>({e:c}));
const isE=v=>typeof v?.e==='string';
const fin=x=>isFinite(x)?x:U;
function P(src){
const ts=[];let m;TK.lastIndex=0;
while(m=TK.exec(src))ts.push(m);
let i=0;
const op=v=>ts[i]?.[5]===v;
const bin=(nx,ops)=>()=>{let a=nx();while(ops.includes(ts[i]?.[5]))a=['b',ts[i++][5],a,nx()];return a};
const pr=()=>{
const t=ts[i++];
if(t[1])return['l',+t[1]];
if(t[2])return['l',t[2].slice(1,-1).replaceAll('""','"')];
if(t[3]){
const p=t[3].replaceAll('$','').split(':'),a=at(p[0]),b=at(p[1]||p[0]);
return['g',[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])],p.length<2];
}
if(t[4]){
const w=t[4].toUpperCase();
if(op('(')){
const a=[];
for(i++;!op(')');op(',')&&i++)a.push(cm());
i++;
return['f',w,a];
}
return w==='TRUE'?['l',true]:w==='FALSE'?['l',false]:['m',w];
}
const e=cm();i++;return e;
};
const un=()=>op('-')||op('+')?['n',ts[i++][5],un()]:pr();
const pc=()=>{let a=un();while(op('%'))i++,a=['p',a];return a};
const cm=bin(bin(bin(bin(bin(pc,'^'),'*/'),'+-'),'&'),'=<><><=>=');
return cm();
}
function wb(text){
const cs=new Map(),od=[];
for(const line of text.split('\n')){
if(!line)continue;
const[ref,s]=line.split('\t');
const c=ref.charCodeAt(0)-64,r=+ref.slice(1),x={c,r};
if(s[0]==='='){x.ast=P(s.slice(1));od.push([c,r,ref])}
else x.v=s[0]==="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
cs.set(r*32+c,x);
}
const F=[...cs.values()].filter(x=>x.ast);
const dp=new Map();
for(const f of F){
const out=new Set();
(function w(n){
if(n[0]==='g'){
const q=n[1];
if(n[2]){const g=cs.get(q[1]*32+q[0]);if(g&&g.ast)out.add(g)}
else for(const g of F)if(g.c>=q[0]&&g.c<=q[2]&&g.r>=q[1]&&g.r<=q[3])out.add(g);
}
else if(n[0]==='f')for(const a of n[2])w(a);
else if(n[0]==='b'){w(n[2]);w(n[3])}
else if(n[0]==='n')w(n[2]);
else if(n[0]==='p')w(n[1]);
})(f.ast);
dp.set(f,[...out]);
}
const cc=new Set();
for(const f of F){
const seen=new Set(),st=[...dp.get(f)];
while(st.length){
const w=st.pop();
if(w===f){cc.add(f);break}
if(!seen.has(w)){seen.add(w);st.push(...dp.get(w))}
}
}
const NT=/^\s*([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)\s*(%?)\s*$/i;
const toN=v=>typeof v==='number'?v:v===null?0:isE(v)?v:typeof v==='boolean'?+v:(m=>m?m[2]?+m[1]/100:+m[1]:V)(NT.exec(v));
const toT=v=>typeof v==='string'?v:v===null?'':isE(v)?v:typeof v==='boolean'?v?'TRUE':'FALSE':v===0?'0':''+ +v.toPrecision(15);
const toB=v=>typeof v==='boolean'?v:isE(v)?v:v===null?false:typeof v==='number'?v!==0:({TRUE:true,FALSE:false})[v.toUpperCase()]??V;
const rk=v=>typeof v==='number'?0:typeof v==='string'?1:2;
const bl=v=>typeof v==='number'?0:typeof v==='string'?'':false;
const ord=(a,b)=>{
if(a==null)a=b==null?null:bl(b);else if(b==null)b=bl(a);
if(a==null)return 0;
const x=rk(a),y=rk(b);
if(x!==y)return x<y?-1:1;
if(x===1)return(a=a.toLowerCase())<(b=b.toLowerCase())?-1:a>b?1:0;
return(a>b)-(a<b);
};
const get=(c,r)=>{
const x=cs.get(r*32+c);
if(!x)return null;
if(!x.ast)return x.v;
if(cc.has(x))return C;
return x.v===undefined?x.v=ev(x.ast)??0:x.v;
};
const rc=n=>n[0]==='g'?n[1]:null;
const all=q=>{const o=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)o.push(get(c,r));return o};
const nums=a=>{
const o=[];
for(const n of a){
const q=rc(n);
if(q){for(const v of all(q)){if(isE(v))return v;if(typeof v==='number')o.push(v)}}
else{const v=toN(ev(n));if(isE(v))return v;o.push(v)}
}
return o;
};
const look=(v,l,t)=>{
let f=-1;
for(let k=0;k<l.length;k++){
const x=l[k];
if(x==null||isE(x)||rk(x)!==rk(v))continue;
const o=ord(x,v);
if(t===0){if(o===0)return k}
else if(t===1?o<=0:o>=0)f=k;
else break;
}
return f;
};
const wh=v=>isE(v)?v:Math.trunc(v);
const num=a=>wh(toN(ev(a)));
const ct=(a,l,h)=>a.length>=l&&a.length<=h;
const rd=x=>x.reduce((s,y)=>s+y,0);
const ag=(a,f)=>{const x=nums(a);return isE(x)?x:f(x)};
const FN={
SUM:a=>ag(a,x=>fin(rd(x))),
AVERAGE:a=>ag(a,x=>x.length?fin(rd(x)/x.length):D),
MIN:a=>ag(a,x=>x.reduce((m,y)=>y<m?y:m,x.length?x[0]:0)),
MAX:a=>ag(a,x=>x.reduce((m,y)=>y>m?y:m,x.length?x[0]:0)),
COUNT:a=>{let n=0;for(const x of a){const q=rc(x);if(q){for(const v of all(q))if(typeof v==='number')n++}else{const v=ev(x);n+=typeof v==='number'||typeof v==='boolean'?1:typeof v==='string'&&!isE(toN(v))?1:0}}return n},
IF:a=>{
if(!ct(a,2,3))return V;
const c=toB(ev(a[0]));if(isE(c))return c;
return c?ev(a[1]):a.length===3?ev(a[2]):false;
},
VLOOKUP:a=>{
if(!ct(a,3,4))return V;
const v=ev(a[0]);if(isE(v))return v;if(v===null)return A;
const q=rc(a[1]);if(!q)return V;
const c=num(a[2]);if(isE(c))return c;
const ap=a.length===4?toB(ev(a[3])):true;if(isE(ap))return ap;
if(c<1)return V;
if(c>q[2]-q[0]+1)return R;
const k=look(v,all([q[0],q[1],q[0],q[3]]),ap?1:0);
return k<0?A:get(q[0]+c-1,q[1]+k);
},
INDEX:a=>{
if(!ct(a,2,3))return V;
const q=rc(a[0]);if(!q)return V;
let r=num(a[1]);if(isE(r))return r;
let c=1;
if(a.length===3){c=num(a[2]);if(isE(c))return c}
else if(q[1]===q[3]&&q[2]>q[0]){c=r;r=1}
if(r<1||c<1)return V;
if(r>q[3]-q[1]+1||c>q[2]-q[0]+1)return R;
return get(q[0]+c-1,q[1]+r-1);
},
MATCH:a=>{
if(!ct(a,2,3))return V;
const v=ev(a[0]);if(isE(v))return v;if(v===null)return A;
const q=rc(a[1]);if(!q)return V;
let t=1;
if(a.length===3){t=num(a[2]);if(isE(t))return t;t=Math.sign(t)}
if(q[1]!==q[3]&&q[0]!==q[2])return A;
const k=look(v,all(q),t);
return k<0?A:k+1;
},
CONCAT:a=>{let s='';for(const n of a){const q=rc(n);for(const v of q?all(q):[ev(n)]){const t=toT(v);if(isE(t))return t;s+=t}}return s},
LEFT:a=>sd(a,1),
RIGHT:a=>sd(a,0),
LEN:a=>{if(a.length!==1)return V;const t=toT(ev(a[0]));return isE(t)?t:t.length},
DATE:a=>{
if(a.length!==3)return V;
const[y,m,d]=a.map(num);
for(const x of[y,m,d])if(isE(x))return x;
if(y<1900||y>9999)return U;
const mo=y*12+m-1,yy=Math.floor(mo/12);
const s=Date.UTC(yy,mo-yy*12,1)/864e5+25569+d-1;
return s<61||s>2958465||s!==s?U:s;
},
YEAR:a=>pt(a,0),
MONTH:a=>pt(a,1),
DAY:a=>pt(a,2),
};
function sd(a,l){
if(!ct(a,1,2))return V;
const t=toT(ev(a[0]));if(isE(t))return t;
const n=a.length===2?num(a[1]):1;if(isE(n))return n;
if(n<0)return V;
return l?t.slice(0,n):n===0?'':t.slice(-n);
}
function pt(a,k){
if(a.length!==1)return V;
let n=toN(ev(a[0]));if(isE(n))return n;
n=Math.floor(n);
if(n<61||n>2958465)return U;
const d=new Date((n-25569)*864e5);
return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k];
}
function ev(n){
const k=n[0];
if(k==='l')return n[1];
if(k==='g')return n[2]?get(n[1][0],n[1][1]):V;
if(k==='m')return M;
if(k==='n'){const v=ev(n[2]);return n[1]==='+'?v:(x=>isE(x)?x:-x||0)(toN(v))}
if(k==='p'){const x=toN(ev(n[1]));return isE(x)?x:x/100}
if(k==='f'){const f=FN[n[1]];return f?f(n[2]):M}
return bn(n[1],ev(n[2]),ev(n[3]));
}
function bn(op,a,b){
if(op==='&'){const s=toT(a);if(isE(s))return s;const t=toT(b);return isE(t)?t:s+t}
if('=<><><=>='.includes(op)){
if(isE(a))return a;if(isE(b))return b;
const o=ord(a,b);
return op==='='?o===0:op==='<>'?o!==0:op==='<'?o<0:op==='>'?o>0:op==='<='?o<=0:o>=0;
}
const x=toN(a);if(isE(x))return x;
const y=toN(b);if(isE(y))return y;
if(op==='/')return y===0?D:fin(x/y);
if(op==='^'){
if(x===0&&y===0)return U;
if(x===0&&y<0)return D;
const p=Math.pow(x,y);
return Number.isNaN(p)?U:fin(p);
}
return fin({'+':x+y,'-':x-y,'*':x*y}[op]);
}
const fmt=v=>isE(v)?v.e:typeof v==='boolean'?v?'TRUE':'FALSE':typeof v==='string'?JSON.stringify(v):v===null?'0':''+(v||0);
return od.map(([c,r,f])=>f+'\t'+fmt(get(c,r))+'\n').join('');
}
for(const id of rd2(I).sort()){
mk(O+'/'+id,{recursive:true});
wf(O+'/'+id+'/values.txt',wb(rf(I+'/'+id+'/workbook.txt','utf8')));
}
