import { titrPH, cell, config, written, unpaired, equilRun, pascal } from '../scenes-orbit.js';
const eq=(n,a,b,t=1e-3)=>{ if(Math.abs(a-b)>t) { console.log('FAIL',n,a,b); process.exitCode=1; } };
eq('strong eq',titrPH([],25),7); eq('start strong',titrPH([],0),1);
eq('acetic start',titrPH([4.76],0),2.88,.02); eq('half',titrPH([4.76],12.5),4.76,.01); eq('acetic eq',titrPH([4.76],25),8.73,.03);
eq('nh3 start',titrPH([9.25],0,true),11.12,.03); eq('nh3 eq',titrPH([9.25],25,true),5.27,.03);
for (const [k,per,pf,cn] of [['sc',1,.5236,6],['bcc',2,.6802,8],['fcc',4,.7405,12],['hcp',6,.7405,12],['diamond',8,.3401,4],['nacl',4,0,6],['cscl',1,0,8]]) { const c=cell(k); c.per.forEach(p=>eq(k+' per',p,per)); eq(k+' cn',c.cn,cn); if(pf) eq(k+' pf',c.pf,pf); else console.log(k,'pf',c.pf.toFixed(3)); }
for (const [z,q,s,u] of [[24,0,'3d5 4s1',6],[29,0,'3d10 4s1',1],[26,3,'3d5',5],[26,0,'3d6 4s2',4],[8,0,'2p4',2],[17,-1,'3p6',0],[46,0,'4d10',0]]) { const c=config(z,q), w=written(c).map(x=>x+c[x]).join(' '); if(!w.endsWith(s)||unpaired(c)!==u) { console.log('FAIL',z,q,w,unpaired(c)); process.exitCode=1; } }
for (const p of ['add','feed','squeeze','heat']) { const D=equilRun(p); eq(p+' Q before',D[449][3],D[449][4],1e-4); eq(p+' Q after',D[900][3],D[900][4],2e-4); console.log(p,'NO2',D[450][2].toFixed(4),'->',D[900][2].toFixed(4)); }
eq('pascal',pascal(3).join()==='1,3,3,1'?1:0,1);
console.log('done');
