export const STAGES_PER_PAGE = 50;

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

// Each ten-sector route keeps its stage IDs and its existing hard-mode finale.
const region = [
 ['황혼','Twilight'],['빙하','Frost'],['적색','Crimson'],['은하','Silver'],
 ['심연','Abyss'],['여명','Dawn'],['공허','Void'],['태양','Solar'],
 ['흑요','Obsidian'],['별빛','Starlight'],
];
const sector = [
 ['성운','Nebula'],['항로','Passage'],['외곽기지','Outpost'],['잔해지대','Debris Field'],['전선','Frontier'],
];
export function stageChapter(stage) {
 const id = Math.ceil(Math.max(1, stage) / 10);
 const r = region[Math.floor((id-1)/sector.length)%region.length];
 const theme = (id-1)%sector.length, s = sector[theme];
 return {id, theme, ko:`${r[0]} ${s[0]}`, en:`${r[1]} ${s[1]}`};
}
export function stageChapterRows(tiles) {
 const rows = [];
 for (const tile of tiles) {
  const chapter = stageChapter(tile.id);
  if (rows.at(-1)?.id !== chapter.id) rows.push({...chapter, tiles:[]});
  rows.at(-1).tiles.push(tile);
 }
 return rows;
}
