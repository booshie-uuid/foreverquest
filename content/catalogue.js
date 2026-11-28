import * as Names from "../js/editor/names.js";
import * as Stones from "./blocks/stones.js";
import * as Woods from "./blocks/woods.js";

// A piece is a prefab or an object; a prefab variant such as `pine.3` takes
// the entry of `pine`. A block of kind "object" needs no type, as the palette
// never lists it.
export const BLOCK_TYPES =
{
    ground:
    {
        label: "Ground",
        ids:
        [
            "grass", "moss", "dryGrass", "troddenGrass", "earth", "tilledEarth", "packedEarth", "mud", "peat", "crackedClay", "sand", "wetSand", "redSand",
            "blackSand", "gravel", "riverPebbles", "scree", "leafLitter", "needleLitter", "snow", "packedSnow", "volcanicAsh", "cobble", "water",
        ],
    },
    stone: { label: "Stone", ids: ["rock", "cobblestone", "mossyCobblestone", "stoneSlab", "stoneBricks", "weatheredStone", "carvedStone", ...Object.values(Stones.VARIANTS).flat(), "slate", "plaster", "pottery", "glaze"] },
    wood: { label: "Wood", ids: ["thatch", "polishedWood", "wicker", ...Woods.SPECIES.flatMap((wood) => [wood + "Log", wood + "StrippedLog", wood + "Planks"])] },
    metal: { label: "Metal", ids: ["iron", "steel", "pewter", "brass", "plateSteel", "clockwork"] },
    glass: { label: "Glass", ids: ["window", "clearGlass", "leadedGlass", "stainedGlass", "grimyGlass", "glassGreen", "glassBrown"] },
    cloth: { label: "Cloth", ids: ["sacking", "banner", "linen", "leather", "parchment", "print"] },
    plants: { label: "Plants", ids: ["needles", "petalRed", "petalYellow", "petalWhite", "petalBlue", "apple", "berryLeaves", "fruitLeaves", "autumnLeaves", "ivy", "bramble", "reeds", "hay", ...Woods.SPECIES.map((wood) => wood + "Leaves")] },
    light: { label: "Light", ids: ["embers", "wax"] },
    food: { label: "Food", ids: ["bread", "cheese", "onion", "herbs"] },
};

export const PIECE_TYPES =
{
    furniture: { label: "Furniture", ids: ["bed", "bench", "pew", "stool", "table", "shelf", "lectern", "books", "banner", "runner"] },
    storage: { label: "Storage", ids: ["barrel", "chest", "crate", "crateLarge", "crateSmall", "crate70", "crate65", "crate55", "crate50", "sacks", "cart", "broom", "bucket", "woodpile", "hayBale"] },
    kitchen: { label: "Kitchen", ids: ["bottles", "bowl", "jug", "mugs", "cookingPot", "breadBoard", "cheeseWheel", "onionString", "herbBundles", "wineRack"] },
    lighting: { label: "Lighting", ids: ["candelabra", "candlestick", "chandelier", "lantern", "lampPost", "sconce", "candleBottle", "oilLamp"] },
    faith: { label: "Faith", ids: ["altar", "cross", "sunburst", "cornDoll"] },
    mechanisms: { label: "Mechanisms", ids: ["leverBase", "leverHandle", "liftPlatform", "lockedDoor", "millWheel", "portcullis", "waterPump", "mantelClock", "ropeWinch", "bellows", "powderKeg"] },
    plants: { label: "Plants", ids: ["flowerBed", "flowerPot", "poppies", "wildflowers", "pine", "deadTree", "bush", "weeds", "rock", "appleTree", "autumnOak", "berryBush", "bramble", "reeds", "ivy", "haystack", ...Woods.SPECIES.map((wood) => wood + "Tree")] },
    structures:
    {
        label: "Structures",
        ids:
        [
            "well", "stocks", "signpost", "gibbet", "grave", "chapel", "archway", "bridge", "landing", "pedestal", "cottage", "house",
            "townhouse", "inn", "store", "smithy", "warehouse", "stable", "gatehouse", "watchtower", "mill", "barn", "noticeBoard",
        ],
    },
};

// Every block and piece not listed under another pack is in the core pack.
export const PACKS =
{
    core: { label: "Core" },
    hearthmere:
    {
        label: "Hearthmere",
        blocks:
        [
            "glassGreen", "glassBrown", "glaze", "pewter", "brass", "polishedWood", "leather", "parchment", "print", "wax", "wicker",
            "berryLeaves", "fruitLeaves", "autumnLeaves", "ivy", "bramble", "reeds", "hay", "plateSteel", "weatheredStone", "carvedStone",
            "bread", "cheese", "onion", "herbs", "clockwork",
        ],
        pieces: ["bottles", "jug", "bowl", "books", "candlestick", "chest", "cookingPot", "breadBoard", "cheeseWheel", "onionString", "herbBundles", "wineRack", "candleBottle", "broom", "bucket", "woodpile", "hayBale", "sunburst", "cornDoll", "noticeBoard", "waterPump", "mantelClock", "ropeWinch", "bellows", "oilLamp", "powderKeg", "appleTree", "autumnOak", "berryBush", "bramble", "reeds", "ivy", "haystack"],
    },
};

// A family's first block stands for it. Every block of a family has the same
// type.
export const FAMILIES =
{
    grass: ["moss", "dryGrass", "troddenGrass"],
    earth: ["tilledEarth", "packedEarth"],
    mud: ["peat", "crackedClay"],
    sand: ["wetSand", "redSand", "blackSand"],
    gravel: ["riverPebbles", "scree"],
    leafLitter: ["needleLitter"],
    snow: ["packedSnow"],
    rock: ["cobblestone", "mossyCobblestone", "stoneSlab", "stoneBricks", "weatheredStone", "carvedStone"],
    ...Object.fromEntries(Object.values(Stones.VARIANTS).map(([stone, ...variants]) => [stone, variants])),
    clearGlass: ["leadedGlass", "stainedGlass", "grimyGlass"],
    petalRed: ["petalYellow", "petalWhite", "petalBlue"],
    ...Object.fromEntries(Woods.SPECIES.map((wood) => [wood + "Log", [wood + "StrippedLog", wood + "Planks"]])),
};

// The editor names a block or piece from its id, such as Lamp Post for
// `lampPost`, unless it is named here.
export const BLOCK_NAMES =
{
    window: "Lit Window",
    glassGreen: "Green Bottle Glass",
    glassBrown: "Brown Bottle Glass",
    petalRed: "Red Petals",
    petalYellow: "Yellow Petals",
    petalWhite: "White Petals",
    petalBlue: "Blue Petals",
    print: "Printed Parchment",
    rock: "Stone",
    ...Object.fromEntries(Stones.STONES.map((stone) => [Stones.VARIANTS[stone][2], Stones.WEATHERING[stone] + " " + Names.friendly(stone) + " Cobblestone"])),
    ...Object.fromEntries(Woods.SPECIES.map((wood) => [wood + "StrippedLog", "Stripped " + Names.friendly(wood) + " Log"])),
};

export const PIECE_NAMES =
{
    crateLarge: "Large Crate",
    crateSmall: "Small Crate",
    crate70: "Crate, 70 cm",
    crate65: "Crate, 65 cm",
    crate55: "Crate, 55 cm",
    crate50: "Crate, 50 cm",
};
