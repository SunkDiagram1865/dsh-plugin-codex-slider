// Loaded only by check.py. Actual DSH 0.3.0-rc.2 bundles are read from the local
// installation at test time. No runtime files are included in the distribution.
const cache = {};
function mockStore(value) {
  const subs = new Set();
  return {
    subscribe(fn) {subs.add(fn);return ()=>subs.delete(fn)},
    getSnapshot:()=>value,
    set(next) {value=next;for (const fn of subs) fn()},
    update(fn) {const next={...value};fn(next);this.set(next)}
  };
}
function req(key) {
  if (key in cache) return cache[key];
  if (!(key in modules)) throw Error('Missing '+key);
  return cache[key]=modules[key].factory(req);
}
cache.react=req('./client.react.js');
cache['react/jsx-runtime']=req('./client.react-jsx-runtime.js');
cache['@deepseek-ai/dsh-client-ui-primitives/client']={};
cache['@deepseek-ai/dsh-client-store']={createSnapshotStore:mockStore};
cache['@deepseek-ai/cordis']={Service:class {}};
const React=cache.react, dom=req('./client.react-dom-client.js');
const {SlotCore}=req('@deepseek-ai/dsh-client-ui-slots');
const {ModelDirectory}=req('@deepseek-ai/dsh-client-ui-model-selection');
const projection=mockStore({next:state.current});
const controller=new ModelDirectory(async choice=>{
  window.selected=choice;
  projection.set({next:choice});
  return {ok:true};
},'session-1',()=>undefined,{
  store:mockStore({status:'ready',value:{groups,failures:[],default:state.current}}),
  reasoningFor:sel=>groups.find(g=>g.id===sel.provider)?.models.find(m=>m.id===sel.model)?.reasoning,
  load:async()=>{}
},projection,()=>true);
const slot='conversation.input.model';
const core=new SlotCore();
core.register({name:'root',children:{[slot]:{kind:'single',scope:'session'}}},'composer');
core.register({name:slot,children:{[slot+'.options']:{kind:'list',scope:'session'}}},'stock');
const removeOld=core.register({name:slot,priority:-1},'legacy');
let remove;
req('dsh-plugin-codex-slider').apply({
  slots:{inject(name,fn){if(name!==slot)throw Error('wrong slot');remove=fn()},register:core.register.bind(core)},
  sessions:{subagentAddress:s=>s==='blocked'?{mode:'joined'}:undefined},
  modelDirectories:{directoryFor:()=>controller}
});
const winner=()=>core.entriesOfSlot(slot)[0];
if(winner().options.priority!==-2 || winner().inject('blocked').available)throw Error('incorrect slot or scope');
const host=React.createElement;
const reactRoot=dom.createRoot(document.getElementById('anchor'));
window.renderHarness=locked=>reactRoot.render(host(winner().component,{...winner().inject('session-1'),locked}));
window.stopHarness=()=>{
  reactRoot.unmount();
  controller.dispose();
  remove();
  if(winner().component!=='legacy')throw Error('legacy did not return');
  removeOld();
  if(winner().component!=='stock')throw Error('default did not return');
};
renderHarness(false);
