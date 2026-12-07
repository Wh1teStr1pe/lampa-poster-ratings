// Architecture thresholds. Each is the largest value when its check was added: lower it when
// the code allows, never raise it. A hook rejects a raised or removed threshold.
export const maxPortMembers = 7;
export const maxProductionLines = 150;
export const maxFanOut = 14;
export const maxComplexity = 18;
