// Fixed campaign stages, not per-player view counters. Each new attempt
// showcases the opening wave again; continuing a suspended battle does not.
const introductions=Object.freeze({
 20:Object.freeze(['fast']),25:Object.freeze(['fast']),30:Object.freeze(['tank']),
 35:Object.freeze(['tank','cluster']),40:Object.freeze(['cluster']),
 45:Object.freeze(['rush']),50:Object.freeze(['rush']),55:Object.freeze(['armor']),60:Object.freeze(['armor']),
});
const none=Object.freeze([]);
export const campaignEnemyIntroductions=stage=>introductions[stage]??none;
