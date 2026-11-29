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
            "grass", "moss", "turf", "dryGrass", "troddenGrass", "earth", "tilledEarth", "packedEarth", "mud", "peat", "crackedClay", "sand", "wetSand", "redSand",
            "blackSand", "gravel", "riverPebbles", "scree", "leafLitter", "needleLitter", "snow", "packedSnow", "volcanicAsh", "cobble", "water",
        ],
    },
    stone: { label: "Stone", ids: ["rock", "cobblestone", "mossyCobblestone", "stoneSlab", "stoneBricks", "weatheredStone", "carvedStone", ...Object.values(Stones.VARIANTS).flat(), "slate", "plaster", "pottery", "glaze"] },
    wood: { label: "Wood", ids: ["thatch", "polishedWood", "wicker", ...Woods.SPECIES.flatMap((wood) => [wood + "Log", wood + "StrippedLog", wood + "Planks"])] },
    metal: { label: "Metal", ids: ["iron", "steel", "pewter", "brass", "plateSteel", "clockwork"] },
    glass: { label: "Glass", ids: ["window", "clearGlass", "leadedGlass", "stainedGlass", "grimyGlass", "glassGreen", "glassBrown"] },
    cloth: { label: "Cloth", ids: ["sacking", "banner", "linen", "leather", "parchment", "print", "fur"] },
    plants: { label: "Plants", ids: ["needles", "petalRed", "petalYellow", "petalWhite", "petalBlue", "apple", "berryLeaves", "fruitLeaves", "autumnLeaves", "ivy", "bramble", "reeds", "hay", ...Woods.SPECIES.map((wood) => wood + "Leaves")] },
    light: { label: "Light", ids: ["embers", "wax"] },
    food: { label: "Food", ids: ["bread", "cheese", "onion", "herbs", "pumpkin", "cabbage", "turnip", "turnipTop", "wheatEar"] },
};

export const PIECE_TYPES =
{
    furniture: { label: "Furniture", ids: ["bed", "bench", "pew", "stool", "table", "shelf", "lectern", "books", "banner", "runner"] },
    storage: { label: "Storage", ids: ["barrel", "chest", "crate", "crateLarge", "crateSmall", "crate70", "crate65", "crate55", "crate50", "sacks", "cart", "broom", "bucket", "woodpile", "hayBale", "washTub", "ladder", "wheelbarrow", "chickenCoop", "beehiveSkep", "pumpkinCart"] },
    kitchen: { label: "Kitchen", ids: ["bottles", "bowl", "jug", "mugs", "cookingPot", "breadBoard", "cheeseWheel", "onionString", "herbBundles", "wineRack", "kettle", "butterChurn", "pestleMortar"] },
    household: { label: "Household", ids: ["spinningWheel", "diceCup", "pipeAndTin", "woodenToy", "sleepingCat"] },
    lighting: { label: "Lighting", ids: ["candelabra", "candlestick", "chandelier", "lantern", "lampPost", "sconce", "candleBottle", "oilLamp", "graveLantern"] },
    faith: { label: "Faith", ids: ["altar", "cross", "sunburst", "cornDoll", "votiveStand", "witchBottle", "rowanCharm"] },
    mechanisms: { label: "Mechanisms", ids: ["leverBase", "leverHandle", "liftPlatform", "lockedDoor", "millWheel", "portcullis", "waterPump", "mantelClock", "ropeWinch", "bellows", "powderKeg"] },
    crops:
    {
        label: "Crops",
        ids:
        [
            "pumpkinSprouting", "pumpkinGrowing", "pumpkinRipe", "pumpkinHarvested", "cabbageSprouting", "cabbageGrowing", "cabbageRipe", "cabbageHarvested",
            "turnipSprouting", "turnipGrowing", "turnipRipe", "turnipHarvested", "wheatSprouting", "wheatGrowing", "wheatRipe", "wheatHarvested", "wheatStook",
            "pumpkinWhole", "cabbageHead", "turnipBunch", "wheatSheaf",
        ],
    },
    plants: { label: "Plants", ids: ["flowerBed", "flowerPot", "poppies", "wildflowers", "pine", "deadTree", "bush", "weeds", "rock", "appleTree", "autumnOak", "berryBush", "bramble", "reeds", "ivy", "haystack", ...Woods.SPECIES.map((wood) => wood + "Tree")] },
    structures:
    {
        label: "Structures",
        ids:
        [
            "well", "stocks", "signpost", "gibbet", "graveHeadstone", "graveCross", "graveTomb", "graveSunken", "graveMarker", "graveMound", "graveMoundFresh", "chapel", "archway", "bridge", "landing", "pedestal", "cottage", "house",
            "townhouse", "inn", "store", "smithy", "warehouse", "stable", "gatehouse", "watchtower", "mill", "barn", "noticeBoard", "marketStall",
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
            "bread", "cheese", "onion", "herbs", "clockwork", "pumpkin", "fur", "cabbage", "turnip", "turnipTop", "wheatEar",
        ],
        pieces: ["bottles", "jug", "bowl", "books", "candlestick", "chest", "cookingPot", "breadBoard", "cheeseWheel", "onionString", "herbBundles", "wineRack", "candleBottle", "broom", "bucket", "woodpile", "hayBale", "sunburst", "cornDoll", "noticeBoard", "waterPump", "mantelClock", "ropeWinch", "bellows", "oilLamp", "powderKeg", "appleTree", "autumnOak", "berryBush", "bramble", "reeds", "ivy", "haystack",
            "kettle", "butterChurn", "pestleMortar", "diceCup", "pipeAndTin", "spinningWheel", "washTub", "ladder", "wheelbarrow", "chickenCoop", "beehiveSkep",
            "votiveStand", "witchBottle", "rowanCharm", "marketStall", "pumpkinCart", "graveLantern", "sleepingCat", "woodenToy", "graveHeadstone", "graveCross",
            "graveTomb", "graveSunken", "graveMarker", "graveMound", "graveMoundFresh",
            "pumpkinSprouting", "pumpkinGrowing", "pumpkinRipe", "pumpkinHarvested", "cabbageSprouting", "cabbageGrowing", "cabbageRipe", "cabbageHarvested",
            "turnipSprouting", "turnipGrowing", "turnipRipe", "turnipHarvested", "wheatSprouting", "wheatGrowing", "wheatRipe", "wheatHarvested", "wheatStook",
            "pumpkinWhole", "cabbageHead", "turnipBunch", "wheatSheaf",
        ],
    },
};

// A family's first block stands for it. Every block of a family has the same
// type.
export const FAMILIES =
{
    grass: ["moss", "turf", "dryGrass", "troddenGrass"],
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
    pestleMortar: "Pestle and Mortar",
    pipeAndTin: "Pipe and Tobacco Tin",
    graveHeadstone: "Headstone",
    graveCross: "Wheel Cross",
    graveTomb: "Chest Tomb",
    graveSunken: "Sunken Headstone",
    graveMarker: "Wooden Grave Marker",
    graveMoundFresh: "Fresh Grave Mound",
    pumpkinWhole: "Pumpkin",
    cabbageHead: "Cabbage",
    turnipBunch: "Bunch of Turnips",
    pumpkinSprouting: "Pumpkin, Sprouting",
    pumpkinGrowing: "Pumpkin, Growing",
    pumpkinRipe: "Pumpkin, Ripe",
    pumpkinHarvested: "Pumpkin, Harvested",
    cabbageSprouting: "Cabbage, Sprouting",
    cabbageGrowing: "Cabbage, Growing",
    cabbageRipe: "Cabbage, Ripe",
    cabbageHarvested: "Cabbage, Harvested",
    turnipSprouting: "Turnip, Sprouting",
    turnipGrowing: "Turnip, Growing",
    turnipRipe: "Turnip, Ripe",
    turnipHarvested: "Turnip, Harvested",
    wheatSprouting: "Wheat, Sprouting",
    wheatGrowing: "Wheat, Growing",
    wheatRipe: "Wheat, Ripe",
    wheatHarvested: "Wheat, Harvested",
};
