import fs from'node:fs';
const{MAKEFUN_INPUT_DIR:I='/input',MAKEFUN_OUTPUT_DIR:O='/output'}=process.env,at=s=>[s.charCodeAt(0)-64,+s.slice(1)],[V,D,R,A,U,C,M]=['#VALUE!','#DIV/0!','#REF!','#N/A','#NUM!','#CIRC!','#NAME?'].map(c=>({e:c})),E=v=>typeof v?.e==='string',fin=x=>isFinite(x)?x:U;
function P(src){
const TK=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?\d+(?::\$?[A-Z]\$?\d+)?)|(\w[\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y,ts=[];let m;
while(m=TK.exec(src))ts.push(m);
let i=0;
const op=v=>ts[i]?.[5]==v,bin=(nx,ops)=>()=>{let a=nx();while(ops.includes(ts[i]?.[5]))a=['b',ts[i++][5],a,nx()];return a},pr=()=>{
const t=ts[i++];
if(t[1])return['l',+t[1]];
if(t[2])return['l',t[2].slice(1,-1).replace(/""/g,'"')];
if(t[3]){
const p=t[3].replace(/\$/g,'').split(':'),a=at(p[0]),b=at(p[1]||p[0]);
return['g',[a[0]<b[0]?a[0]:b[0],a[1]<b[1]?a[1]:b[1],a[0]>b[0]?a[0]:b[0],a[1]>b[1]?a[1]:b[1]],p.length<2];
}
if(t[4]){
const w=t[4].toUpperCase();
if(op('(')){
const a=[];
for(i++;!op(')');op(',')&&i++)a.push(cm());
i++;
return['f',w,a];
}
return w=='TRUE'?['l',true]:w=='FALSE'?['l',false]:['m',w];
}
const e=cm();i++;return e;
},un=()=>op('-')||op('+')?['n',ts[i++][5],un()]:pr(),pc=()=>{let a=un();while(op('%'))i++,a=['p',a];return a},cm=bin(bin(bin(bin(bin(pc,'^'),'*/'),'+-'),'&'),'<=><>=');
return cm();
}
function wb(text){
const cs=new Map(),od=[],F=[];
for(const line of text.split('\n')){
if(!line)continue;
const[ref,s]=line.split('\t');
const[c,r]=at(ref),x={c,r};
if(s[0]=='='){x.ast=P(s.slice(1));od.push(ref);F.push(x)}
else x.v=s[0]=="'"?s.slice(1):s=='TRUE'||s=='FALSE'?s=='TRUE':/^-?\d+(\.\d+)?$/.test(s)?+s:s;
cs.set(r*32+c,x);
}
const dp=new Map();
for(const f of F){
const out=new Set();
(function w(n){
if(n[0]=='g'){
const q=n[1];
if(n[2]){const g=cs.get(q[1]*32+q[0]);if(g&&g.ast)out.add(g)}
else for(const g of F)if(g.c>=q[0]&&g.c<=q[2]&&g.r>=q[1]&&g.r<=q[3])out.add(g);
}
else for(const a of[n[1],n[2],n[3]])if(a&&typeof a==='object')typeof a[0]==='object'?a.forEach(w):w(a);
})(f.ast);
dp.set(f,out);
}
const cc=new Set();
for(const f of F){
const st=[...dp.get(f)];
while(st.length){
const w=st.pop();
if(w==f){cc.add(f);break}
if(w._!=f){w._=f;st.push(...dp.get(w))}
}
}
const NT=/^\s*([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)\s*(%?)\s*$/i,N=v=>typeof v==='number'?v:v==null?0:E(v)?v:typeof v==='boolean'?+v:(m=>m?m[2]?+m[1]/100:+m[1]:V)(NT.exec(v)),T=v=>typeof v==='string'?v:v==null?'':E(v)?v:typeof v==='boolean'?v?'TRUE':'FALSE':''+ +v.toPrecision(15),B=v=>typeof v==='boolean'?v:E(v)?v:v==null?false:typeof v==='number'?v!==0:({TRUE:true,FALSE:false})[v.toUpperCase()]??V,rk=v=>typeof v==='number'?0:typeof v==='string'?1:2,bl=v=>typeof v==='number'?0:typeof v==='string'?'':false;
const ord=(a,b)=>{if(a==null){if(b==null)return 0;a=bl(b)}else if(b==null)b=bl(a);const x=rk(a),y=rk(b);if(x!=y)return x<y?-1:1;if(x==1)return(a=a.toLowerCase())<(b=b.toLowerCase())?-1:a>b?1:0;return(a>b)-(a<b)},G=(c,r)=>{const x=cs.get(r*32+c);if(!x||!x.ast)return x?x.v:null;if(cc.has(x))return C;return x.v??(x.v=Y(x.ast)??0)},rc=n=>n[0]=='g'?n[1]:null,all=q=>{const o=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)o.push(G(c,r));return o};
const nums=a=>{const o=[];for(const n of a){const q=rc(n);for(const v of q?all(q):[N(Y(n))]){if(E(v))return v;if(typeof v==='number')o.push(v)}}return o},look=(v,l,t)=>{let f=-1;for(const k in l){const x=l[k];if(x==null||E(x)||rk(x)!=rk(v))continue;const o=ord(x,v);if(t==0){if(o==0)return+k}else if(t==1?o<=0:o>=0)f=+k;else break}return f},num=a=>(v=>E(v)?v:Math.trunc(v))(N(Y(a))),ct=(a,l,h)=>a.length>=l&&a.length<=h,rd=x=>x.reduce((s,y)=>s+y,0),ag=(a,f)=>{const x=nums(a);return E(x)?x:f(x)};
const FN={
SUM:a=>ag(a,x=>fin(rd(x))),
AVERAGE:a=>ag(a,x=>x.length?fin(rd(x)/x.length):D),
MIN:a=>ag(a,x=>x.length?Math.min(...x):0),
MAX:a=>ag(a,x=>x.length?Math.max(...x):0),
COUNT:a=>{let n=0;for(const x of a){const q=rc(x);if(q){for(const v of all(q))if(typeof v==='number')n++}else{const v=Y(x);n+=typeof v==='number'||typeof v==='boolean'?1:typeof v==='string'&&!E(N(v))?1:0}}return n},
IF:a=>ct(a,2,3)?(c=>E(c)?c:c?Y(a[1]):a.length==3?Y(a[2]):false)(B(Y(a[0]))):V,
VLOOKUP:a=>{if(!ct(a,3,4))return V;const v=Y(a[0]);if(E(v))return v;if(v==null)return A;const q=rc(a[1]);if(!q)return V;const c=num(a[2]);if(E(c))return c;const ap=a.length==4?B(Y(a[3])):true;if(E(ap))return ap;if(c<1)return V;if(c>q[2]-q[0]+1)return R;const k=look(v,all([q[0],q[1],q[0],q[3]]),ap?1:0);return k<0?A:G(q[0]+c-1,q[1]+k)},
INDEX:a=>{if(!ct(a,2,3))return V;const q=rc(a[0]);if(!q)return V;let r=num(a[1]),c=1;if(E(r))return r;if(a.length==3){c=num(a[2]);if(E(c))return c}else if(q[1]==q[3]&&q[2]>q[0]){c=r;r=1}if(r<1||c<1)return V;if(r>q[3]-q[1]+1||c>q[2]-q[0]+1)return R;return G(q[0]+c-1,q[1]+r-1)},
MATCH:a=>{if(!ct(a,2,3))return V;const v=Y(a[0]);if(E(v))return v;if(v==null)return A;const q=rc(a[1]);if(!q)return V;let t=1;if(a.length==3){t=num(a[2]);if(E(t))return t;t=(t>0)-(t<0)}if(q[1]!=q[3]&&q[0]!=q[2])return A;const k=look(v,all(q),t);return k<0?A:k+1},
CONCAT:a=>{let s='';for(const n of a){const q=rc(n);for(const v of q?all(q):[Y(n)]){const t=T(v);if(E(t))return t;s+=t}}return s},
LEFT:a=>sd(a,1),
RIGHT:a=>sd(a,0),
LEN:a=>a.length-1?V:(t=>E(t)?t:t.length)(T(Y(a[0]))),
DATE:a=>{if(a.length!=3)return V;const[y,m,d]=a.map(num);for(const x of[y,m,d])if(E(x))return x;if(y<1900||y>9999)return U;const mo=y*12+m-1,yy=Math.floor(mo/12),s=Date.UTC(yy,mo-yy*12,1)/864e5+25568+d;return s<61||s>2958465||s!=s?U:s},
YEAR:a=>pt(a,0),
MONTH:a=>pt(a,1),
DAY:a=>pt(a,2),
};
function sd(a,l){if(!ct(a,1,2))return V;const t=T(Y(a[0]));if(E(t))return t;const n=a.length==2?num(a[1]):1;if(E(n))return n;if(n<0)return V;return l?t.slice(0,n):n===0?'':t.slice(-n)}
function pt(a,k){if(a.length!=1)return V;let n=N(Y(a[0]));if(E(n))return n;n=Math.floor(n);if(n<61||n>2958465)return U;return new Date((n-25569)*864e5).toISOString().slice(0,10).split('-').map(Number)[k]}
function Y(n){const k=n[0];if(k=='l')return n[1];if(k=='g')return n[2]?G(n[1][0],n[1][1]):V;if(k=='m')return M;if(k=='n'){const v=Y(n[2]);return n[1]=='+'?v:(x=>E(x)?x:-x)(N(v))}if(k=='p'){const x=N(Y(n[1]));return E(x)?x:x/100}if(k=='f'){const f=FN[n[1]];return f?f(n[2]):M}return bn(n[1],Y(n[2]),Y(n[3]))}
function bn(op,a,b){if(op=='&'){const s=T(a);if(E(s))return s;const t=T(b);return E(t)?t:s+t}if('=<><><=>='.includes(op)){if(E(a))return a;if(E(b))return b;const o=ord(a,b);return{'=':o==0,'<>':o!=0,'<':o<0,'>':o>0,'<=':o<=0}[op]??o>=0}const x=N(a);if(E(x))return x;const y=N(b);if(E(y))return y;if(op=='/')return y==0?D:fin(x/y);if(op=='^'){if(x==0&&y==0)return U;if(x==0&&y<0)return D;const p=x**y;return p!=p?U:fin(p)}return fin({'+':x+y,'-':x-y,'*':x*y}[op])}
const fmt=v=>E(v)?v.e:typeof v==='boolean'?v?'TRUE':'FALSE':typeof v==='string'?JSON.stringify(v):v==null?'0':''+v;
return od.map(f=>f+'\t'+fmt(G(...at(f)))+'\n').join('');
}
for(const id of fs.readdirSync(I)){const p=O+'/'+id;fs.mkdirSync(p,{recursive:true});fs.writeFileSync(p+'/values.txt',wb(fs.readFileSync(I+'/'+id+'/workbook.txt','utf8')));}
