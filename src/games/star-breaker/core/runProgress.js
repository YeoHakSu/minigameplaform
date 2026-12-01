export const FREE_SPEEDS=Object.freeze([1,2,3]);
export function allowedSpeed(value){return FREE_SPEEDS.includes(value)?value:1;}
export function advanceFrame(engine,dt){const count=allowedSpeed(engine.speed);for(let i=0;i<count;i++){if(engine.state.paused||engine.state.gameOver||!engine.running)break;engine.update(dt);}}
export const lifeGoal=earned=>Math.ceil(100*Math.pow(1.6,Math.max(0,earned||0))-1e-9);
export const lifePower=used=>Math.pow(2,Math.max(0,used||0));
export const lifeChargeFor=type=>({normal:1,fast:2,tank:3,boss:25}[type]??1);
export function addLifeCharge(state,amount){state.lifeCharge+=Math.max(0,amount);while(state.lifeCharge>=lifeGoal(state.livesEarned)){state.lifeCharge-=lifeGoal(state.livesEarned);state.livesEarned++;state.lives++;}}
export function spendLife(state){if(state.lives<1)return false;state.lives--;state.livesUsed++;return true;}

export const REVIVE_INVULNERABILITY=10;
export const SET_COLORS=['red','orange','yellow','green','blue','purple'];
export const SET_SHAPES=['triangle','square','pentagon','hexagon'];
export const LIFE_SETS=[...SET_SHAPES.map(shape=>({id:'shape:'+shape,shape,keys:SET_COLORS.map(c=>c+':'+shape),reward:shape==='hexagon'?2:1})),...SET_COLORS.map(color=>({id:'color:'+color,color,keys:SET_SHAPES.map(s=>color+':'+s),reward:1}))];
export function collectionProgress(collection){return LIFE_SETS.map(s=>({...s,count:s.keys.filter(k=>collection.has(k)).length}));}
export function awardLifeSets(state){for(const s of collectionProgress(state.collection)){if(s.count===s.keys.length&&!state.lifeClaims.has(s.id)){state.lifeClaims.add(s.id);state.lives+=s.reward;state.livesEarned+=s.reward;}}}
export function clearRevivalEnemies(engine){for(const e of [...engine.enemies])if(e.alive&&!e.isBoss&&e.type!=='boss'&&!e.isComet){e.hp=0;engine.defeatEnemy(e);}engine.enemies=engine.enemies.filter(e=>e.alive);}
