export const SPECIES = ["oak", "gum", "jarrah", "blackwood", "spottedGum", "desertOak", "banksia", "huonPine", "ironbark"];

const WORN = { oak: "oakStrippedWorn" };

export const BLOCKS = Object.fromEntries(SPECIES.flatMap((wood) =>
[
    [wood + "Log", { faces: { top: wood + "End", side: wood + "Bark", bottom: wood + "End" } }],
    [wood + "StrippedLog", { faces: { top: wood + "StrippedEnd", side: wood + "Stripped", bottom: wood + "StrippedEnd" }, weathers: ["grime"], ...(WORN[wood] ? { worn: WORN[wood] } : {}) }],
    [wood + "Planks", { faces: { all: wood + "Planks" }, weathers: ["grime"] }],
    [wood + "Leaves", { faces: { all: wood + "Leaves" }, kind: "clear" }],
]));
