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
