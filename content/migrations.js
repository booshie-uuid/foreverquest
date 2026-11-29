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
        stone: "stoneBricks",
        rubble: "cobblestone",
        grave: "stoneSlab",
        crag: "rock",
    },
    "block":
    {
        timber: "oakStrippedLog",
        planks: "oakPlanks",
        oak: "oakPlanks",
        oldPlanks: "ironbarkPlanks",
        bark: "oakLog",
        leaves: "oakLeaves",
        stone: "stoneBricks",
        rubble: "cobblestone",
        slab: "stoneSlab",
    },
    "rig": {},
    "body": {},
    "body-variant": {},
    "part": {},
    "stamp": {},
    "clip": {},
    "action": {},
    "prefab": Object.fromEntries([0, 1, 2, 3, 4, 5, 6, 7].flatMap((variant) => [["oak." + variant, "oakTree." + variant], ["grave." + variant, "rock." + variant]])),
    "object": {},
    "zone": {},
    "npc": {},
};
