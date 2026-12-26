import fs from 'node:fs';
import vm from 'node:vm';
const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
const js=html.match(/<script>([\s\S]*)<\/script>/)[1];
const el=()=>({innerHTML:'',textContent:'',classList:{add(){}},style:{},value:'',setAttribute(){},querySelector:()=>null});
const stage=el();
const sandbox={
 console, setInterval:()=>0, clearInterval:()=>{},
 document:{querySelector:s=>s==='#stage'?stage:el(),querySelectorAll:()=>[],addEventListener(){},activeElement:null,visibilityState:'visible'},
 localStorage:{_:{},getItem(k){return this._[k]||null},setItem(k,v){this._[k]=v}},
 navigator:{},
 window:{},
};
sandbox.globalThis=sandbox;
vm.createContext(sandbox);
vm.runInContext(js+';globalThis.__state=()=>({view,run,PALETTE});',sandbox);
const S=()=>sandbox.__state();
let pass=0,fail=0;
const t=(name,cond)=>{cond?pass++:fail++;console.log((cond?'PASS':'FAIL')+' '+name);};
t('starts at list',S().view==='list');
sandbox.startRun();
t('run view',S().view==='run');
t('first task',S().run.idx===0);
sandbox.done();
t('done advances',S().run.idx===1);
sandbox.undo();
t('undo returns',S().run.idx===0);
sandbox.done();sandbox.done();sandbox.done();sandbox.done();
t('complete view',S().view==='complete');
sandbox.undoComplete();
t('undo complete returns to run',S().view==='run'&&S().run.idx===3);
sandbox.stopRun();
t('stop clears run',S().run===null);
sandbox.chgPalette(0,1);
t('palette minutes +1',S().PALETTE[0][2]===6);
sandbox.setPaletteMin(0,200);
t('palette minutes clamp 120',S().PALETTE[0][2]===120);
console.log(`pass=${pass} fail=${fail}`);
process.exit(fail?1:0);
