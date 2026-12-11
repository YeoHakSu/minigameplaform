// Guest fleets are a local sandbox. Do not reuse cloud account identifiers or share
// this storage with signed-in fleet state.
export const GUEST_FLEET_KEY='star-rush-guest-fleet-v1';

const samples=Object.freeze([
 Object.freeze({id:'demo-1',name:'오로라 시험 함대',code:'A0A0A0A0A001',leader:'오로라 교관'}),
 Object.freeze({id:'demo-2',name:'성운 시험 함대',code:'B0B0B0B0B002',leader:'성운 교관'}),
 Object.freeze({id:'demo-3',name:'개척 시험 함대',code:'C0C0C0C0C003',leader:'개척 교관'}),
]);
const validText=value=>typeof value==='string'&&/^[가-힣A-Za-z0-9][가-힣A-Za-z0-9 _-]{1,17}$/.test(value);
const text=value=>typeof value==='string'?value.trim():'';
const ok=data=>({data,error:null});
const fail=message=>({data:null,error:{message}});
const empty=()=>({fleet:null,members:[],weekly:null});

export function createGuestFleetClient(getStorage=()=>globalThis.localStorage){
 const sample=id=>samples.find(f=>f.id===id);
 const read=storage=>{
  const raw=storage.getItem(GUEST_FLEET_KEY);
  if(!raw)return null;
  let value;
  try{value=JSON.parse(raw);}catch{return null;}
  if(!validText(value?.callsign))return null;
  if(value.role==='leader'&&validText(value.name))return value;
  if(value.role==='member'&&sample(value.fleetId))return value;
  return null;
 };
 const data=membership=>{
  if(!membership)return empty();
  const demo=sample(membership.fleetId);
  return {
   fleet:{name:demo?.name??membership.name,inviteCode:demo?.code??null},
   members:[
    ...(demo?[{callsign:demo.leader,role:'leader',self:false}]:[]),
    {callsign:membership.callsign,role:membership.role,self:true},
   ],
   weekly:null,
  };
 };
 return {
  async rpc(route,{p_action,p_callsign,p_name,p_invite,p_fleet_id,p_query}={}){
   try{
    const storage=getStorage();
    const membership=read(storage);
    if(route==='sr_fleet_recruitment_v117'){
     if(p_action==='list'){
      const query=text(p_query).toLowerCase();
      return ok(samples.filter(f=>f.name.toLowerCase().includes(query))
       .map(f=>({id:f.id,name:f.name,memberCount:1})));
     }
     if(p_action!=='join')return fail('FLEET_BAD_ACTION');
    }else if(route==='sr_fleet_v115'){
     if(p_action==='read')return ok(data(membership));
     if(p_action==='leave'){
      if(!membership)return fail('FLEET_NO_MEMBER');
      storage.removeItem(GUEST_FLEET_KEY);
      return ok(empty());
     }
     if(p_action!=='create'&&p_action!=='join')return fail('FLEET_BAD_ACTION');
    }else return fail('FLEET_BAD_ACTION');
    if(membership)return fail('FLEET_MEMBER_EXISTS');
    const callsign=text(p_callsign);
    const name=text(p_name);
    if(!validText(callsign)||(p_action==='create'&&!validText(name)))return fail('FLEET_TEXT_INVALID');
    const demo=route==='sr_fleet_recruitment_v117'
     ?sample(p_fleet_id):samples.find(f=>f.code===text(p_invite).toUpperCase());
    if(p_action==='join'&&!demo)return fail('FLEET_CODE_INVALID');
    if(demo?.leader.toLowerCase()===callsign.toLowerCase())return fail('FLEET_CALLSIGN_TAKEN');
    const next=p_action==='create'?{name,callsign,role:'leader'}:{fleetId:demo.id,callsign,role:'member'};
    storage.setItem(GUEST_FLEET_KEY,JSON.stringify(next));
    return ok(data(next));
   }catch{return fail('FLEET_GUEST_STORAGE');}
  },
 };
}
export const guestFleetClient=createGuestFleetClient();
