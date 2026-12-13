// Groups operate on eligible instance IDs, not just the visible page.
export function materialGroupSelected(ids, selected) {
 return ids.length > 0 && ids.every(id => selected.has(id));
}

export function toggleMaterialGroup(picked, ids) {
 if (!ids.length) return picked;
 const selected = new Set(picked);
 if (materialGroupSelected(ids, selected)) {
  const group = new Set(ids);
  return picked.filter(id => !group.has(id));
 }
 for (const id of ids) selected.add(id);
 return [...selected];
}
