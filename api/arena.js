import { createClient } from '@supabase/supabase-js';
import {randomInt} from 'node:crypto';
import {PRESET_FIELD,presetCampaign} from '../src/arenaPresetsV203.js';
import {lobbyFacilityLocked} from '../src/starterProgressionV157.js';
import { LAB_COMBAT_BOOST_IDS, labTechLevel } from '../src/games/star-breaker/core/labV50.js';
import { skillResearchLevels } from '../src/games/star-breaker/core/battleSkillsV88.js';
import { PVE_TEST_RULES, normalizePveActions, replayArenaPve } from '../src/arenaPveCombatV203.js';
import { normalizeCampaign, STAGE_COUNT } from '../src/games/star-breaker/core/campaignV30.js';
import { AREA_CHIPS, ASCEND_XP, FOLLOWER_BY_ID, PART_OPTIONS, equipmentOptions } from '../src/games/star-breaker/core/growthV31.js';
import { ringSlotLevel, slotCopyKey } from '../src/games/star-breaker/core/slotLayouts.js';

const ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ORIGINS = new Set(['https://minigameplaform.vercel.app', 'https://localhost', 'http://localhost', 'capacitor://localhost']);
const OPTION_KEYS = PART_OPTIONS.map(([key]) => key);
const BASE = Date.parse('2026-12-06T15:00:00Z');
const PERIOD = 14 * 24 * 60 * 60 * 1000;
const LEAGUE_KEYS = ['bronze','silver','gold','diamond','master'];
const LEAGUES = [[1600,'master'],[1400,'diamond'],[1200,'gold'],[1050,'silver'],[100,'bronze']];
export const leagueFor = rating => LEAGUES.find(([min]) => rating >= min)?.[1] ?? 'bronze';
export function seasonFor(now = Date.now()) {
  const id = Math.max(0, Math.floor((now - BASE) / PERIOD));
  return {id, endsAt:new Date(BASE + (id + 1) * PERIOD).toISOString()};
}

// PvE is a separate competition. Its calendar starts on the test launch day;
// 14 days is a temporary default copied from PvP rather than a shared season.
const PVE_BASE = Date.parse('2026-12-13T15:00:00Z');
const PVE_PERIOD = 14 * 24 * 60 * 60 * 1000;
export function pveSeasonFor(now = Date.now()) {
  const id = Math.max(0, Math.floor((now - PVE_BASE) / PVE_PERIOD));
  return {id, endsAt:new Date(PVE_BASE + (id + 1) * PVE_PERIOD).toISOString()};
}
const object = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
const arr = v => Array.isArray(v) ? v : [];
function boundedInt(value, min, max) {
  return typeof value === 'number' && Number.isFinite(value) ? Math.min(max, Math.max(min, Math.floor(value))) : min;
}
export function cleanNickname(raw) {
  if (typeof raw !== 'string') return null;
  const name = raw.normalize('NFKC').trim().replace(/ +/g, ' ');
  return /^\p{L}[\p{L}\p{M}\p{N} _-]*$|^\p{N}[\p{L}\p{M}\p{N} _-]*$/u.test(name)
    && [...name].length >= 2 && [...name].length <= 18 ? name : null;
}
export function stageCountFor(profile) {
  const campaign = object(object(profile).campaign);
  return new Set(arr(campaign.clear ?? campaign.cleared).filter(n => Number.isInteger(n) && n >= 1 && n <= STAGE_COUNT)).size;
}

// No raw cloud save or raw IDs are returned, even for the account owner.
// Normalize only whitelisted gameplay fields; replace all item identifiers.
export function snapshotFor(profile) {
  const source = object(object(profile).campaign);
  const g = object(source.growth);
  const normalized = normalizeCampaign({
    permanent: object(source.permanent),
    xp: boundedInt(source.xp, 0, 40_000_000),
    labV50: {levels: object(object(source.labV50).levels), upgradeCap: object(source.labV50).upgradeCap},
    growth: {
      version: g.version,
      slotGachaV65: g.slotGachaV65,
      slotPoolV96: g.slotPoolV96===true,
      ringLayouts: arr(g.ringLayouts).slice(0,2),
      ringRotationSteps: arr(g.ringRotationSteps).slice(0,2),
      ringCopies: arr(g.ringCopies).slice(0,2),
      slotOuterUnlocked: g.slotOuterUnlocked,
      slotLayout: g.slotLayout,
      slotInventory: object(g.slotInventory),
      outerSlotInventory: object(g.outerSlotInventory),
      slotLevels: object(g.slotLevels),
      outerSlotLevels: object(g.outerSlotLevels),
      followers: arr(g.followers).slice(0,2000).map(x=>object(x)),
      equipped: arr(g.equipped).slice(0,6),
      formation: arr(g.formation).slice(0,6),
      partInventory: Array.from({length:8}, (_,i)=>arr(g.partInventory?.[i]).slice(0,35)),
      partEquipped: arr(g.partEquipped).slice(0,8),
      partsV48: g.partsV48 === true,
      partsV47: g.partsV47 === true,
      areaSlots: arr(g.areaSlots).slice(0,6),
    },
  },0);
  const n = normalized.growth;
  const followers = [], formation = n.formation.map((id, index) => {
    const unit = n.followers.find(x => x.id === id);
    if (!unit || !Object.hasOwn(FOLLOWER_BY_ID, unit.type)) return null;
    const safeId = 'follower-' + (index + 1);
    followers.push({id:safeId,type:unit.type,stars:boundedInt(unit.stars,0,5),xp:boundedInt(unit.xp,0,ASCEND_XP)});
    return safeId;
  });
  const partInventory = n.partEquipped.map((id, idx) => {
    const item = n.partInventory[idx]?.find(x=>x.id===id);
    if (!item || !OPTION_KEYS.includes(item.key)) return [];
    const secondaryKey = equipmentOptions(item)[1]?.key;
    return [{id:'gear-'+(idx+1), key:item.key, quality:boundedInt(item.quality,1,100), stars:boundedInt(item.stars,0,3),
      ...(secondaryKey && OPTION_KEYS.includes(secondaryKey) ? {secondaryKey} : {})}];
  });
  const [inner, outer] = n.ringLayouts;
  const safeLevels = (id, layer) => {
    const level = boundedInt(ringSlotLevel(n,layer),0,10);
    return id && level ? {[slotCopyKey(id,0)]:level} : {};
  };
  return {
    xp: normalized.xp,
    permanent: normalized.permanent,
    labV50: {upgradeCap:normalized.labV50.upgradeCap},
    growth: {
      version:31, slotGachaV65:true, slotOuterUnlocked:!!outer,
      ringLayouts:[inner,outer], ringCopies:[0,0],ringRotationSteps:n.ringRotationSteps,
      ...(inner===null
        ? {slotPoolV96:true,slotInventory:outer?{[outer]:1}:{},slotLevels:safeLevels(outer,1)}
        : {slotInventory:{[inner]:1},outerSlotInventory:outer?{[outer]:1}:{},
          slotLevels:safeLevels(inner,0),outerSlotLevels:safeLevels(outer,1)}),
      formation, followers, equipped:formation.filter(Boolean),
      partsV48:true,equipmentGachaV65:true,partInventory,
      partEquipped:partInventory.map(items=>items[0]?.id ?? null),
      areaSlots:n.areaSlots.map(x=>AREA_CHIPS.includes(x)?x:null),
    },
  };
}

// Arena excludes unreleased equipment; legacy stage profiles stay unchanged.
const withoutEquipment = campaign => ({
  ...campaign, ...(Object.hasOwn(campaign,'gear')?{gear:[]}:{}), ...(Object.hasOwn(campaign,'equipped')?{equipped:[]}:{}),
  ...(campaign.growth?{growth:{...campaign.growth,partInventory:[],partEquipped:[]}}:{})
});
const replayAppearance = campaign => {
  if(!campaign)return null;
  const safe=snapshotFor({campaign}),g=safe.growth;
  const keys=['version','slotPoolV96','slotGachaV65','slotOuterUnlocked','ringLayouts','ringCopies','ringRotationSteps','slotInventory','outerSlotInventory','slotLevels','outerSlotLevels','formation','followers','equipped'];
  return {xp:safe.xp,growth:Object.fromEntries(keys.filter(k=>g[k]!==undefined).map(k=>[k,g[k]]))};
};
const arenaSnapshot = (profile,presetId,kind,ranked=false) => {
  const source=profile?.campaign;
  if(!source||source.betaV76)throw new ArenaError(409,'NO_SAVE','Save your game to your account first.');
  if(lobbyFacilityLocked(source.clear,'arena'))throw new ArenaError(403,'ARENA_LOCKED','Clear the required stages before entering the arena.');
  if(ranked&&(!Number.isInteger(source[PRESET_FIELD]?.tutorial)||source[PRESET_FIELD].tutorial<6))throw new ArenaError(403,'ARENA_TUTORIAL','Complete arena training first.');
  if(!Number.isInteger(presetId)||presetId<0||presetId>4
    ||(presetId!==0&&!arr(source[PRESET_FIELD]?.rows).slice(0,5).some(row=>row?.id===presetId)))throw bad('Unknown preset.','BAD_PRESET');
  const selected=presetCampaign(normalizeCampaign(source),presetId);
  const result=snapshotFor({...profile,campaign:selected});
  if(kind==='pve'){
    const skillLevels=skillResearchLevels(selected.labV50);
    result.labV50={...result.labV50,
      ...Object.fromEntries([...LAB_COMBAT_BOOST_IDS,'pierceChance','outerIntercept','startGold'].map(id=>[id,labTechLevel(selected,id)])),
      ...skillLevels,battleSpeed:selected.labV50.battleSpeed,legacyStageSpeedMask:selected.labV50.legacyStageSpeedMask,speedResearch:labTechLevel(selected,'battleSpeed')};
    result.startingBattleSpeed=selected.startingBattleSpeed;
    result.battleSkillLoadout=selected.battleSkillLoadout;
  }
  return withoutEquipment(result);
};

class ArenaError extends Error {
  constructor(status, code, message) { super(message); this.status=status; this.code=code; }
}
const bad = (message, code='BAD_REQUEST') => new ArenaError(400,code,message);
const unavailable = () => new ArenaError(503,'UNAVAILABLE','Online arena is unavailable.');
const dbErrors = {
  NOT_REGISTERED: [403,'Publish an arena profile first.'],
  NO_OPPONENT: [409,'No suitable opponent is available.'],
  MATCH_STALE: [409,'A lineup or season changed. Start a fresh match.'],
  COOLDOWN: [429,'Please wait before trying another ranked match.'],
  ALREADY_PLAYED: [429,'Choose a different opponent for now.'],
  DAILY_LIMIT: [429,'Today’s ranked match limit has been reached.'],
  NO_PROFILE: [404,'This public profile is unavailable.'],
  PVE_ACTIVE: [409,'A ranked PvE run is already active.'],
  PVE_EARLY: [409,'The ranked PvE run is still in progress.'],
};
function unwrap(response) {
  if (!response.error) return response.data;
  const code = response.error.message;
  if (dbErrors[code]) throw new ArenaError(dbErrors[code][0],code,dbErrors[code][1]);
  if (['42P01','42883','PGRST202','PGRST205','42501'].includes(response.error.code)) throw unavailable();
  throw new ArenaError(502,'DATABASE_ERROR','The arena service did not respond.');
}
function requestBody(req,max=4096) {
  const raw=req.body;
  if (!raw) return {};
  try {
    const size = typeof raw === 'string' ? Buffer.byteLength(raw) : Buffer.byteLength(JSON.stringify(raw));
    if (size > max) throw new ArenaError(413,'LARGE_REQUEST','Request body is too large.');
    return object(typeof raw === 'string' ? JSON.parse(raw) : raw);
  } catch (e) { if(e instanceof ArenaError) throw e; throw bad('Invalid JSON.'); }
}
const publicRow = (row,mode) => row ? {
  id: row.id, nickname: row.nickname,
  rating:row.rating, rank:row.rank, stageCount:row.stageCount,
  league:mode?LEAGUE_KEYS[row.leagueIndex]??'bronze':leagueFor(row.rating ?? 1000),
  ...(mode==='pve'?{cleared:row.cleared??0,damageRate:row.damageRate??0}:{}),
} : null;

function setupHeaders(req,res) {
  const origin=req.headers?.origin;
  const sameOrigin = typeof origin === 'string' && ['https','http'].some(s=>origin===s+'://'+req.headers?.host);
  if (origin && (ORIGINS.has(origin) || sameOrigin)) {
    res.setHeader('Access-Control-Allow-Origin',origin);
    res.setHeader('Vary','Origin');
    res.setHeader('Access-Control-Allow-Headers','Authorization, Content-Type');
    res.setHeader('Access-Control-Allow-Methods','GET, POST, OPTIONS');
    res.setHeader('Access-Control-Max-Age','600');
  }
  res.setHeader('Cache-Control','no-store');
}
const PVE_SECONDS = PVE_TEST_RULES.seconds;
const cleanReplay = raw => {
 try{return normalizePveActions(raw);}catch{throw bad('Invalid controls.','BAD_REPLAY');}
};
async function account(req,client,required) {
  const token=/^Bearer ([^\s]+)$/i.exec(req.headers?.authorization ?? '')?.[1];
  if(!token&&!required) return null;
  if(!token || token.length > 8192) throw new ArenaError(401,'LOGIN_REQUIRED','Sign in first.');
  const response=await client.auth.getUser(token);
  if (response.error || !ID.test(response.data?.user?.id ?? '')) throw new ArenaError(401,'LOGIN_REQUIRED','Sign in first.');
  return response.data.user.id;
}

export function createArenaHandler({env=process.env,makeClient=createClient,now=Date.now,runMatch,runPve}={}) {
  return async function handler(req,res) {
    setupHeaders(req,res);
    if(req.method==='OPTIONS') return res.status(204).end();
    try {
      const query = req.query ?? Object.fromEntries(new URL(req.url ?? '/', 'http://localhost').searchParams);
      const action = query.action ?? 'leaderboard';
      const method = ['register','match','withdraw','pveBegin','pveFinish','pveAbandon'].includes(action)?'POST':'GET';
      if(req.method!==method) throw new ArenaError(405,'METHOD','Method not allowed.');
      const url=env.SUPABASE_URL || env.VITE_SUPABASE_URL, key=env.SUPABASE_SERVICE_ROLE_KEY;
      if(!url || !key) throw unavailable();
      const client=makeClient(url,key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
      const user=await account(req,client,method==='POST');
      const time=now(),season=seasonFor(time),pveSeason=pveSeasonFor(time);
      const body=method==='POST'?requestBody(req,action==='pveFinish'?320000:4096):{};
      const call=async(name,params)=>unwrap(await client.rpc(name,params));
      const profileForUser=async()=>unwrap(await client.from('star_rush_saves').select('profile').eq('user_id',user).maybeSingle())?.profile;
      if(action==='leaderboard') {
        const board=query.board ?? 'arena';
        if(!['arena','stage','pve'].includes(board)) throw bad('Unknown ranking board.');
        const mode=board==='arena'?'pvp':board==='pve'?'pve':null;
        const league=query.league===undefined?null:LEAGUE_KEYS.indexOf(query.league);
        if(league===-1)throw bad('Unknown league.');
        const data=mode?await call('sr_arena_v203_board',{p_user:user,p_mode:mode,p_season:(mode==='pve'?pveSeason:season).id,p_league:league})
          :await call('sr_arena_v72_board',{p_user:user,p_board:board,p_season:season.id});
        const project=row=>publicRow(row,mode);
        const prior=data?.previousAward;
        return res.status(200).json({season:mode?{...(mode==='pve'?pveSeason:season),mode,placementTest:true,calendarTest:mode==='pve'}:season,
          rows:arr(data?.rows).map(project),nearby:arr(data?.nearby).map(project),me:project(data?.me),
          verified:!!mode,loadoutsVerified:false,
          ...(mode==='pvp'?{remaining:data?.remaining??5}:mode==='pve'&&Number.isInteger(data?.remaining)?{remaining:data.remaining}:{}),
          previousAward:mode&&prior?{...prior,league:LEAGUE_KEYS[prior.previousLeague]}:prior??null});
      }
      if(action==='profile') {
        if(typeof query.id!=='string'||!ID.test(query.id)) throw bad('Invalid profile ID.');
        const profileBoard=query.board==='stage'?'stage':'arena';
        const mode=profileBoard==='stage'?null:query.board==='pve'?'pve':'pvp';
        const data=mode?await call('sr_arena_v203_profile',{p_id:query.id,p_mode:mode,p_season:(mode==='pve'?pveSeason:season).id})
          :await call('sr_arena_v72_public_profile',{p_public_id:query.id,p_season:season.id,p_board:profileBoard});
        if(!data) throw new ArenaError(404,'NO_PROFILE','This public profile is unavailable.');
        return res.status(200).json({...publicRow(data,mode),campaign:profileBoard==='stage'?data.campaign:withoutEquipment(data.campaign??{})});
      }
      if(action==='register') {
        const nickname=cleanNickname(body.nickname);
        if(!nickname) throw bad('Use a nickname of 2–18 letters or numbers.','BAD_NICKNAME');
        const profile=await profileForUser();
        if(!profile?.campaign||profile.campaign.betaV76) throw new ArenaError(409,'NO_SAVE','Save your game to your account first.');
        const data=await call('sr_arena_v72_register',{p_user:user,p_nickname:nickname,p_campaign:body.presetId===undefined?snapshotFor(profile):arenaSnapshot(profile,body.presetId,'pvp'),
          p_stage_count:stageCountFor(profile),p_season:season.id});
        return res.status(200).json(publicRow(data));
      }
      if(action==='withdraw') {
        await call('sr_arena_v72_withdraw',{p_user:user});
        return res.status(200).json({ok:true});
      }
      if(action==='pveBegin'){
        const campaign=arenaSnapshot(await profileForUser(),body.presetId,'pve',true);
        return res.status(200).json(await call('sr_arena_v203_pve_begin',{
          p_user:user,p_season:pveSeason.id,p_campaign:campaign,p_seed:randomInt(0,4294967296),p_seconds:PVE_SECONDS
        }));
      }
      if(action==='pveAbandon'){
        if(typeof body.runId!=='string'||!ID.test(body.runId))throw bad('Invalid ranked run.');
        return res.status(200).json(await call('sr_arena_v205_pve_abandon',{p_user:user,p_run:body.runId}));
      }
      if(action==='pveFinish'){
        if(typeof body.runId!=='string'||!ID.test(body.runId))throw bad('Invalid ranked run.');
        const actions=cleanReplay(body.actions);
        const run=await call('sr_arena_v203_pve_get',{p_user:user,p_run:body.runId});
        if(run.result)return res.status(200).json(run.result);
        if(run.seconds!==PVE_SECONDS||!Number.isInteger(run.seed)||run.seed<0||run.seed>4294967295)throw unavailable();
        const replay=runPve??replayArenaPve;
        let result;
        try{result=await replay({campaign:run.campaign,seed:run.seed,actions,withTiming:true});}
        catch(e){if(e?.message==='PVE_INPUT_INVALID')throw bad('Invalid controls.','BAD_REPLAY');throw e;}
        const started=Date.parse(run.startedAt);
        if(!Number.isFinite(started)||!Number.isFinite(result.wallSeconds))throw unavailable();
        if(time-started+250<result.wallSeconds*1000)throw new ArenaError(409,'PVE_EARLY','The ranked PvE run is still in progress.');
        if(!Number.isInteger(result?.cleared)||result.cleared<0||result.cleared>1000||
          !Number.isFinite(result.damageRate)||result.damageRate<0||result.damageRate>1)throw unavailable();
        return res.status(200).json(await call('sr_arena_v203_pve_finish',{
          p_user:user,p_run:body.runId,p_cleared:result.cleared,p_damage_bp:Math.round(result.damageRate*10000)
        }));
      }
      if(action==='match') {
        if(typeof body.requestId!=='string'||!ID.test(body.requestId)||(body.opponentId!==undefined&&
          (typeof body.opponentId!=='string'||!ID.test(body.opponentId)))) throw bad('Invalid match request.');
        const p={p_user:user,p_request:body.requestId,p_opponent:body.opponentId??null,p_season:season.id};
        const own=arenaSnapshot(await profileForUser(),body.presetId,'pvp',true);
        const pair=await call('sr_arena_v203_pair',p);
        const simulate=runMatch??(await import('../src/arenaSimulationV72.js')).simulateArena;
        // SQL only accepts settlement from the service role; client outcome, frames and rating are ignored.
        const result=pair.settled ? pair.result : simulate({campaign:own},{campaign:withoutEquipment(pair.second.campaign)},{normalizeResearch:true});
        if (!['first','second','draw'].includes(result?.winner) || !Number.isFinite(result.elapsed) || result.elapsed<0 || result.elapsed>30.001)
          throw new ArenaError(502,'SIMULATION_ERROR','The arena match could not finish.');
        const settled=pair.settled ? pair : await call('sr_arena_v203_settle',{
          ...p,p_opponent:pair.second.id,p_first_rev:pair.first.rev,p_second_rev:pair.second.rev,p_result:{...result,replayAppearance:{first:replayAppearance(own),second:replayAppearance(pair.second.campaign)}},
        });
        const {replayAppearance:appearance,...played}=settled.result;
        return res.status(200).json({id:settled.id,playerCampaign:appearance?.first??replayAppearance(own),opponent:{id:settled.opponent.id,nickname:settled.opponent.nickname,...(appearance?.second?{campaign:appearance.second}:{})},
          rating:settled.rating,league:LEAGUE_KEYS[settled.leagueIndex]??'bronze',remaining:settled.remaining,result:played});
      }
      throw new ArenaError(404,'NOT_FOUND','Unknown arena action.');
    } catch(e) {
      if(e instanceof ArenaError) return res.status(e.status).json({error:e.message,code:e.code});
      return res.status(503).json({error:'Online arena is unavailable.',code:'UNAVAILABLE'});
    }
  };
}
export default createArenaHandler();
