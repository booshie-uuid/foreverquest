// The bake fails on an id that the lock file records and the content no
// longer has, unless this maps it to a replacement.
export const IDS =
{
    "world-texture":
    {
        timber: "oakStripped",
        timberWorn: "oakStrippedWorn",
        planks: "oakPlanks",
        oak: "oakPlanks",
        oldPlanks: "ironbarkPlanks",
        bark: "oakBark",
        leaves: "oakLeaves",
    },
    "block":
    {
        timber: "oakStrippedLog",
        planks: "oakPlanks",
        oak: "oakPlanks",
        oldPlanks: "ironbarkPlanks",
        bark: "oakLog",
        leaves: "oakLeaves",
    },
    "rig": {},
    "body": {},
    "body-variant": {},
    "part": {},
    "stamp": {},
    "clip": {},
    "action": {},
    "prefab": Object.fromEntries([0, 1, 2, 3, 4, 5, 6, 7].map((variant) => ["oak." + variant, "oakTree." + variant])),
    "object": {},
    "zone": {},
    "npc": {},
};
