import * as Stones from "../blocks/stones.js";
import * as Woods from "../blocks/woods.js";

// The block of the steps the bake adds below a door.
export const STEP = "stoneBricks";

export const BLOCK_FOR_TEXTURE =
{
    grass: "grass",
    moss: "moss",
    mud: "mud",
    cobble: "cobble",
    earth: "earth",
    sand: "sand",
    rock: "rock",
    darkStone: "rock",
    cobblestone: "cobblestone",
    mossyCobblestone: "mossyCobblestone",
    stoneSlab: "stoneSlab",
    stoneBricks: "stoneBricks",
    plaster: "plaster",
    slate: "slate",
    thatch: "thatch",
    needles: "needles",
    berryLeaves: "berryLeaves",
    fruitLeaves: "fruitLeaves",
    autumnLeaves: "autumnLeaves",
    ivy: "ivy",
    bramble: "bramble",
    reeds: "reeds",
    hay: "hay",
    iron: "iron",
    sacking: "sacking",
    banner: "banner",
    glow: "window",
    embers: "embers",
    clearGlass: "clearGlass",
    leadedGlass: "leadedGlass",
    stainedGlass: "stainedGlass",
    grimyGlass: "grimyGlass",
    ...Object.fromEntries(Object.values(Stones.VARIANTS).flat().map((id) => [id, id])),
    ...Object.fromEntries(Woods.SPECIES.flatMap((wood) =>
    [
        [wood + "Bark", wood + "Log"],
        [wood + "Stripped", wood + "StrippedLog"],
        [wood + "Planks", wood + "Planks"],
        [wood + "Leaves", wood + "Leaves"],
    ])),
};
