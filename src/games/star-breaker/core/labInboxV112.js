const sequence = value => Number.isSafeInteger(value) && value >= 0 ? value : 0;

export function labCompletionUnread(campaign) {
  return sequence(campaign?.labCompletionV112) > sequence(campaign?.labSeenV112);
}

export function markLabCompletionSeen(campaign) {
  return labCompletionUnread(campaign)
    ? { ...campaign, labSeenV112: sequence(campaign.labCompletionV112) }
    : campaign;
}

export function recordLabCompletion(campaign) {
  const last = Math.max(sequence(campaign.labCompletionV112), sequence(campaign.labSeenV112));
  if (last < Number.MAX_SAFE_INTEGER) campaign.labCompletionV112 = last + 1;
}
