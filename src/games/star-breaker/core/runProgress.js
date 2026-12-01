export const FREE_SPEEDS=Object.freeze([1,2,3]);
export function allowedSpeed(value){return FREE_SPEEDS.includes(value)?value:1;}
export function advanceFrame(engine,dt){const count=allowedSpeed(engine.speed);for(let i=0;i<count;i++){if(engine.state.paused||engine.state.gameOver||!engine.running)break;engine.update(dt);}}
export const lifeGoal=earned=>Math.ceil(100*Math.pow(1.6,Math.max(0,earned||0))-1e-9);
export const lifePower=used=>Math.pow(2,Math.max(0,used||0));
export const lifeChargeFor=type=>({normal:1,fast:2,tank:3,boss:25}[type]??1);
export function addLifeCharge(state,amount){state.lifeCharge+=Math.max(0,amount);while(state.lifeCharge>=lifeGoal(state.livesEarned)){state.lifeCharge-=lifeGoal(state.livesEarned);state.livesEarned++;state.lives++;}}
export function spendLife(state){if(state.lives<1)return false;state.lives--;state.livesUsed++;return true;}
