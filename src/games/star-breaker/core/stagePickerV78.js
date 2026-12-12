export const STAGES_PER_PAGE = 10;
export const chapterPageForStage = stage => Math.floor((Math.max(1,stage)-1)/STAGES_PER_PAGE);
export const chapterStageLabel = stage => `${chapterPageForStage(stage)+1}-${(Math.max(1,stage)-1)%STAGES_PER_PAGE+1}`;

export function stageJumpId(value,total){
 const input=String(value).trim();
 if(input.length>16)return null;
 const match=/^(\d+)[-–](\d+)$/.exec(input);
 const local=match?Number(match[2]):null;
 const n=match&&local>=1&&local<=STAGES_PER_PAGE?(Number(match[1])-1)*STAGES_PER_PAGE+local:
  /^\d+$/.test(input)?Number(input):0;
 return Number.isSafeInteger(n)&&n>=1&&n<=total?n:null;
}

export function chapterJumpPage(value,maxPage){
 const input=String(value).trim();
 if(!/^\d{1,2}$/.test(input))return null;
 const page=Number(input)-1;
 return page>=0&&page<=maxPage?page:null;
}

export function stagePickerPage(firstPage, total, limit, savedClears, selected) {
 const maxPage = Math.max(0, Math.ceil(total / STAGES_PER_PAGE) - 1);
 const page = Math.min(maxPage, Math.max(0, firstPage));
 const start = page * STAGES_PER_PAGE + 1;
 const end = Math.min(total, (page + 1) * STAGES_PER_PAGE);
 const clears = new Set(savedClears);
 return {page, start, end, maxPage, tiles: Array.from({length:end-start+1}, (_, offset) => {
  const id = start + offset;
  return {id, cleared:clears.has(id), locked:id > limit, selected:id === selected};
 })};
}

// Route names are presentation only: ten stages per chapter, stable save IDs.
const route = [
 // Earth: terrain first, then the climb to the edge of the atmosphere.
 [0,'지구 전초기지','Earth Outpost'],
 [3,'붉은 사막','Red Dunes'],
 [1,'푸른 빙하','Blue Glacier'],
 [4,'폭풍 해안','Storm Coast'],
 [2,'화산 분화구','Volcanic Caldera'],
 [0,'안개 우림','Mist Rainforest'],
 [3,'소금 평원','Salt Flats'],
 [4,'심해 해구','Abyssal Trench'],
 [1,'백운 산맥','Cloudcrest Mountains'],
 [3,'지평선의 황혼','Twilight Horizon'],
 // From Earth's sky to the Moon.
 [0,'폭풍 구름','Storm Clouds'],
 [1,'구름 위','Above the Clouds'],
 [2,'별똥별','Shooting Stars'],
 [3,'우주의 문턱','Edge of Space'],
 [4,'오로라','Aurora'],
 [0,'지구 궤도','Earth Orbit'],
 [2,'궤도 잔해','Orbital Debris Field'],
 [3,'달의 궤도','Lunar Transfer Orbit'],
 [1,'달의 고요 바다','Sea of Tranquility'],
 [4,'달의 뒷면','Lunar Far Side'],
 // The Solar System and the dark between stars.
 [2,'화성 먼지 평원','Martian Dust Plains'],
 [3,'소행성 벨트','Asteroid Belt'],
 [4,'목성의 대적점','Jupiter’s Great Red Spot'],
 [1,'유로파 빙각','Europa’s Ice Shell'],
 [3,'토성의 고리','Rings of Saturn'],
 [0,'해왕성 폭풍','Neptune’s Storm Belt'],
 [1,'카이퍼 얼음띠','Kuiper Ice Belt'],
 [2,'태양권의 끝','Edge of the Heliosphere'],
 [4,'오르트 구름','Oort Cloud'],
 [0,'별 사이의 공허','Interstellar Darkway'],
 [0,'별의 요람','Stellar Nursery'],
 [2,'붉은 성운','Crimson Nebula'],
 [3,'쌍성의 틈','Twin-Star Divide'],
 [4,'펄서의 등대','Pulsar Beacon'],
 [1,'초신성 잔해','Supernova Remnant'],
 [3,'중력 렌즈','Gravity Lens Passage'],
 [4,'강착원반','Accretion Disk'],
 [2,'사건의 지평선','Event Horizon'],
 [0,'암흑물질의 바다','Dark Matter Sea'],
 [4,'우주적 황혼','Cosmic Twilight'],
 // Speculative frontier: increasingly strange science.
 [1,'양자 관측소','Quantum Observatory'],
 [2,'중첩의 회랑','Superposition Corridor'],
 [0,'얽힘 네트워크','Entanglement Network'],
 [3,'시공간 균열','Spacetime Rift'],
 [4,'역행하는 시간','Time Reversal'],
 [0,'평행 우주','Parallel Universe Gate'],
 [2,'진공의 맥동','Vacuum Pulse'],
 [1,'차원의 경계','Dimensional Boundary'],
 [4,'특이점의 심장','Heart of the Singularity'],
 [3,'우주 너머의 여명','Dawn Beyond the Cosmos'],
];
export function stageChapter(stage) {
 const id = chapterPageForStage(stage)+1;
 const [theme,ko,en] = route[id-1] || [(id-1)%5,`미지 구역 ${id}`,`Uncharted Sector ${id}`];
 return {id, theme, ko, en};
}
