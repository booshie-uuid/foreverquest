import * as Stones from "./blocks/stones.js";
import * as Surfaces from "./art/surfaces.js";
import * as Weathering from "./art/weathering.js";

export const SIZE = 64;
export const TEXELS_PER_METRE = 48;

// Each stone has the shape the comment on Surfaces.rawStone gives.
const STONES =
{
    bluestone:
    {
        colour: "#3d4044",
        cut: "#3d4044",
        chip: 2,
        marks:
        [
            { kind: "pits", colour: "#1c1e21", density: 0.05, on: "raw" },
            { kind: "pits", colour: "#2a2d31", density: 0.02, on: "cut" },
            { kind: "flecks", colours: ["#45484c", "#2c2f32"], density: 0.03 },
        ],
        weather:
        {
            details:
            [
                { kind: "mortar", colours: ["#2e3320", "#383e26", "#24261c"], amount: 0.9 },
                { kind: "creep", colours: ["#3a4126", "#434a2c"], amount: 0.3 },
                { kind: "streaks", colour: "#1a1a1a", count: 12, shortest: 4, longest: 12, amount: 0.4 },
                { kind: "lichen", colours: ["#555a38", "#4a5032"], count: 10, smallest: 0.8, largest: 2 },
            ],
        },
    },
    ironstone:
    {
        colour: "#4e3a30",
        cut: "#64483a",
        chip: 1,
        marks:
        [
            { kind: "nodules", colours: ["#62402a", "#6e5032", "#4a3a3e"], count: 14, smallest: 1.5, largest: 3.5, on: "raw" },
            { kind: "patches", colours: ["#6e4a2e", "#4a3c40", "#5a3026"], count: 10, smallest: 2, largest: 5, amount: 0.4 },
            { kind: "flecks", colours: ["#2a2624", "#36302e"], density: 0.035 },
            { kind: "veins", colour: "#a29480", count: 5, shortest: 4, longest: 10, wander: 0.5, amount: 0.22, on: "cut" },
        ],
        weather:
        {
            details:
            [
                { kind: "mortar", colours: ["#7e6650", "#8a7058", "#6e5844"], amount: 0.8 },
                { kind: "flakes", colours: ["#2a1c16", "#3a2218", "#6a3a22"], count: 40 },
                { kind: "patches", colours: ["#2e2018"], count: 8, smallest: 1.5, largest: 3, amount: 0.5 },
            ],
        },
    },
    limestone:
    {
        colour: "#948e80",
        cut: "#9e9888",
        chip: 1,
        marks:
        [
            { kind: "pits", colour: "#7e786c", density: 0.03 },
            { kind: "flecks", colours: ["#a09a8c", "#8c8678"], density: 0.05 },
            { kind: "patches", colours: ["#a8a292"], count: 8, smallest: 2, largest: 5, amount: 0.4, on: "raw" },
        ],
        weather:
        {
            details:
            [
                { kind: "patches", colours: ["#727a68", "#68705e", "#828676"], count: 16, smallest: 3, largest: 7, amount: 0.55 },
                { kind: "mortar", colours: ["#4a5240", "#545c48"], amount: 0.7 },
                { kind: "creep", colours: ["#5c6650", "#646c56"], amount: 0.2 },
                { kind: "streaks", colour: "#6a685e", count: 10, shortest: 5, longest: 14, amount: 0.35 },
            ],
        },
    },
    sandstone:
    {
        colour: "#7e6e54",
        cut: "#847458",
        chip: 1,
        marks:
        [
            { kind: "bands", colours: ["#86704e", "#6a6660", "#908468", "#74624a"], thinnest: 2, thickest: 5, wave: 1.5, amount: 0.4 },
            { kind: "flecks", colours: ["#6a5034", "#867860"], density: 0.04 },
            { kind: "bands", colours: ["#7a5a38", "#8e7858"], thinnest: 3, thickest: 6, wave: 3, amount: 0.25, on: "cut" },
        ],
        weather:
        {
            details:
            [
                { kind: "pits", colour: "#4a3e2e", density: 0.05 },
                { kind: "streaks", colour: "#3a3026", count: 16, shortest: 6, longest: 16, amount: 0.45 },
                { kind: "lichen", colours: ["#a8a48a", "#b2ae98"], count: 12, smallest: 0.8, largest: 2 },
            ],
        },
    },
    serpentine:
    {
        colour: "#2c3227",
        cut: "#27342a",
        chip: 2,
        marks:
        [
            { kind: "veins", colour: "#4e6448", count: 10, shortest: 6, longest: 16, wander: 0.6, amount: 0.7 },
            { kind: "veins", colour: "#7e8476", count: 4, shortest: 3, longest: 8, wander: 0.4, amount: 0.3, on: "raw" },
            { kind: "flecks", colours: ["#384031", "#22281f"], density: 0.04 },
        ],
        weather:
        {
            heights: [5, 8],
            widths: [5, 12],
            details:
            [
                { kind: "mortar", colours: ["#161a14", "#1c2019"], amount: 1 },
                { kind: "mortar", colours: ["#4e6448", "#56685a"], amount: 0.25 },
                { kind: "dust", colour: "#8e9284", amount: 0.3 },
            ],
        },
    },
    kimberlite:
    {
        colour: "#43453f",
        cut: "#43453f",
        chip: 1,
        marks:
        [
            { kind: "fragments", colours: ["#5c5e56", "#33372f", "#545a49", "#666254"], count: 16, smallest: 1.2, largest: 3 },
            { kind: "flecks", colours: ["#2c2e2a"], density: 0.03 },
        ],
        weather:
        {
            details:
            [
                { kind: "mortar", colours: ["#262622", "#34342e", "#20201c"], amount: 1 },
                { kind: "creep", colours: ["#2a2a26", "#383832"], amount: 0.35 },
                { kind: "lichen", colours: ["#6a4026", "#7a4a2a"], count: 9, smallest: 0.8, largest: 1.8 },
            ],
        },
    },
    ignimbrite:
    {
        colour: "#68635d",
        cut: "#68635d",
        chip: 1,
        marks:
        [
            { kind: "lenses", colour: "#2a2624", count: 14, shortest: 3, longest: 7 },
            { kind: "patches", colours: ["#9a948a"], count: 9, smallest: 1, largest: 2.2, amount: 0.3 },
            { kind: "flecks", colours: ["#5e574e", "#847c72"], density: 0.04 },
        ],
        weather:
        {
            chip: 2,
            details:
            [
                { kind: "streaks", colour: "#2a2624", count: 12, shortest: 4, longest: 10, amount: 0.4 },
                { kind: "mortar", colours: ["#3a3632", "#2e2a28"], amount: 0.8 },
                { kind: "dust", colour: "#9e9a92", amount: 0.35 },
            ],
        },
    },
};

// Matches the `cobblestone` texture, which the `rubble` painter paints.
const MOSSY_COBBLESTONE =
{
    colour: "#5e5a52",
    chip: 0,
    marks: [],
    weather:
    {
        details:
        [
            { kind: "mortar", colours: ["#3e4a2a", "#46522e", "#34402a"], amount: 0.9 },
            { kind: "creep", colours: ["#4a562e", "#3e4a2a"], amount: 0.35 },
            { kind: "lichen", colours: ["#9a9a62", "#62704a"], count: 8, smallest: 0.8, largest: 1.8 },
        ],
    },
};

// In the order of each stone's variants in Stones.VARIANTS.
const STONE_PAINTERS = [Surfaces.rawStone, Surfaces.cobblestone, Surfaces.weatheredCobblestone, Surfaces.stoneSlab, Surfaces.stoneBricks];

// The layer order is the order in the baked atlas. An overlay's alpha is the
// weathering level at which each texel appears, and a glass texel's how much
// it hides; every other texture is opaque.
export const TEXTURES =
[
    { name: "grass", seed: 400, paint: (r, a, random) => Surfaces.grass(r, a, random) },
    { name: "moss", seed: 413, paint: (r, a, random) => Surfaces.grass(r, a, random, "#33381f") },
    { name: "mud", seed: 426, paint: (r, a, random) => Surfaces.mud(r, a, random) },
    { name: "cobble", seed: 439, paint: (r, a, random) => Surfaces.cobble(r, a, random) },
    { name: "earth", seed: 452, paint: (r, a, random) => Surfaces.earth(r, a, random) },
    { name: "sand", seed: 465, paint: (r, a, random) => Surfaces.sand(r, a, random) },
    { name: "stoneBricks", seed: 478, paint: (r, a, random) => Surfaces.stone(r, a, random, "#6a655c") },
    { name: "darkStone", seed: 491, paint: (r, a, random) => Surfaces.rubble(r, a, random, "#4e4a44") },
    { name: "stoneSlab", seed: 504, paint: (r, a, random) => Surfaces.slab(r, a, random, "#7a776e") },
    { name: "plaster", seed: 517, paint: (r, a, random) => Surfaces.plaster(r, a, random) },
    { name: "oakStripped", seed: 530, paint: (r, a, random) => Surfaces.strippedLog(r, a, random, "#3a2a1d") },
    { name: "oakPlanks", seed: 543, paint: (r, a, random) => Surfaces.speciesPlanks(r, a, random, "#4a3826", "even") },
    { name: "ironbarkPlanks", seed: 556, paint: (r, a, random) => Surfaces.speciesPlanks(r, a, random, "#4a4640", "rugged") },
    { name: "slate", seed: 569, paint: (r, a, random) => Surfaces.slate(r, a, random) },
    { name: "thatch", seed: 582, paint: (r, a, random) => Surfaces.thatch(r, a, random) },
    { name: "oakBark", seed: 595, paint: (r, a, random) => Surfaces.furrowedBark(r, a, random, "#3a3029", { furrows: 7, depth: 0.5, plates: 8, fibres: 0.04 }) },
    { name: "needles", seed: 608, paint: (r, a, random) => Surfaces.needles(r, a, random) },
    { name: "oakLeaves", seed: 621, paint: (r, a, random) => Surfaces.leaves(r, a, random) },
    { name: "iron", seed: 634, paint: (r, a, random) => Surfaces.iron(r, a, random) },
    { name: "sacking", seed: 647, paint: (r, a, random) => Surfaces.weave(r, a, random, "#5e5446") },
    { name: "banner", seed: 660, paint: (r, a, random) => Surfaces.banner(r, a, random, "#4a1a18") },
    { name: "glow", seed: 673, glow: true, paint: (r, a, random) => Surfaces.glow(r, a, random) },
    { name: "embers", seed: 959, glow: true, paint: (r, a, random) => Surfaces.embers(r, a, random) },
    { name: "grassSide", seed: 686, paint: (r, a, random) => Surfaces.edged(r, a, random, Surfaces.earth, "#3f4428") },
    { name: "mossSide", seed: 699, paint: (r, a, random) => Surfaces.edged(r, a, random, Surfaces.earth, "#33381f") },
    { name: "cobblestone", seed: 712, paint: (r, a, random) => Surfaces.rubble(r, a, random, "#5e5a52") },
    { name: "water", seed: 725, paint: (r, a, random) => Surfaces.water(r, a, random) },
    { name: "plasterWorn", seed: 738, paint: (r, a, random) => Weathering.plasterWorn(r, a, random) },
    { name: "oakStrippedWorn", seed: 751, paint: (r, a, random) => Surfaces.strippedLog(r, a, random, "#4a4238") },
    { name: "thatchWorn", seed: 764, paint: (r, a, random) => Surfaces.thatch(r, a, random, "#4e4a30") },
    { name: "petalRed", seed: 842, paint: (r, a, random) => Surfaces.plaster(r, a, random, "#a83238") },
    { name: "petalYellow", seed: 855, paint: (r, a, random) => Surfaces.plaster(r, a, random, "#d4aa3c") },
    { name: "petalWhite", seed: 868, paint: (r, a, random) => Surfaces.plaster(r, a, random, "#d6d2c6") },
    { name: "petalBlue", seed: 881, paint: (r, a, random) => Surfaces.plaster(r, a, random, "#4c5aa4") },
    { name: "glassGreen", seed: 894, paint: (r, a, random) => Surfaces.bottleGlass(r, a, random, "#2c5236") },
    { name: "glassBrown", seed: 907, paint: (r, a, random) => Surfaces.bottleGlass(r, a, random, "#5e3618") },
    { name: "pottery", seed: 920, paint: (r, a, random) => Surfaces.plaster(r, a, random, "#8c4a2c") },
    { name: "linen", seed: 933, paint: (r, a, random) => Surfaces.plaster(r, a, random, "#c4bca6") },
    { name: "apple", seed: 946, paint: (r, a, random) => Surfaces.plaster(r, a, random, "#9a2c22") },
    { name: "clearGlass", seed: 972, glass: true, paint: (r, a, random) => Surfaces.glass(r, a, random, "clear") },
    { name: "leadedGlass", seed: 985, glass: true, paint: (r, a, random) => Surfaces.glass(r, a, random, "leaded") },
    { name: "stainedGlass", seed: 998, glass: true, paint: (r, a, random) => Surfaces.glass(r, a, random, "stained") },
    { name: "grimyGlass", seed: 1011, glass: true, paint: (r, a, random) => Surfaces.glass(r, a, random, "grimy") },
    { name: "mossTop", seed: 777, overlay: true, paint: (r, a, random) => Weathering.mossTop(r, a, random) },
    { name: "mossEdge", seed: 790, overlay: true, paint: (r, a, random) => Weathering.mossEdge(r, a, random, true) },
    { name: "mossFoot", seed: 803, overlay: true, paint: (r, a, random) => Weathering.mossEdge(r, a, random, false) },
    { name: "grime", seed: 816, overlay: true, paint: (r, a, random) => Weathering.grime(r, a, random) },
    { name: "cracks", seed: 829, overlay: true, paint: (r, a, random) => Weathering.cracks(r, a, random) },
    { name: "rock", seed: 1050, paint: (r, a, random) => Surfaces.crag(r, a, random) },
    { name: "steel", seed: 1063, paint: (r, a, random) => Surfaces.steel(r, a, random) },
    { name: "glaze", seed: 1076, paint: (r, a, random) => Surfaces.glaze(r, a, random, "#5a2e18") },
    { name: "pewter", seed: 1089, paint: (r, a, random) => Surfaces.polishedMetal(r, a, random, "#62666c", "#3e4246") },
    { name: "brass", seed: 1102, paint: (r, a, random) => Surfaces.polishedMetal(r, a, random, "#9a7a34", "#5a5028") },
    { name: "polishedWood", seed: 1115, paint: (r, a, random) => Surfaces.polishedWood(r, a, random, "#5a3a22") },
    { name: "leather", seed: 1128, paint: (r, a, random) => Surfaces.leather(r, a, random, "#4a3020") },
    { name: "parchment", seed: 1141, paint: (r, a, random) => Surfaces.parchment(r, a, random, "#cdbf98") },
    { name: "print", seed: 1154, paint: (r, a, random) => Surfaces.print(r, a, random, "#cdbf98") },
    { name: "wax", seed: 1167, paint: (r, a, random) => Surfaces.wax(r, a, random, "#d8ccae") },
    { name: "wicker", seed: 1180, paint: (r, a, random) => Surfaces.wicker(r, a, random, "#8a6e3e") },
    { name: "berryLeaves", seed: 1193, paint: (r, a, random) => Surfaces.berryLeaves(r, a, random) },
    { name: "fruitLeaves", seed: 1206, paint: (r, a, random) => Surfaces.fruitLeaves(r, a, random) },
    { name: "autumnLeaves", seed: 1219, paint: (r, a, random) => Surfaces.leaves(r, a, random, "#7e4218") },
    { name: "ivy", seed: 1232, paint: (r, a, random) => Surfaces.ivy(r, a, random) },
    { name: "bramble", seed: 1245, paint: (r, a, random) => Surfaces.bramble(r, a, random) },
    { name: "reeds", seed: 1258, paint: (r, a, random) => Surfaces.reeds(r, a, random) },
    { name: "hay", seed: 1271, paint: (r, a, random) => Surfaces.hay(r, a, random) },
    { name: "plateSteel", seed: 1284, paint: (r, a, random) => Surfaces.plateSteel(r, a, random) },
    { name: "weatheredStone", seed: 1297, paint: (r, a, random) => Surfaces.weatheredStone(r, a, random) },
    { name: "carvedStone", seed: 1310, paint: (r, a, random) => Surfaces.carvedStone(r, a, random) },
    { name: "bread", seed: 1336, paint: (r, a, random) => Surfaces.bread(r, a, random) },
    { name: "cheese", seed: 1349, paint: (r, a, random) => Surfaces.cheese(r, a, random) },
    { name: "onion", seed: 1362, paint: (r, a, random) => Surfaces.onion(r, a, random) },
    { name: "herbs", seed: 1375, paint: (r, a, random) => Surfaces.leaves(r, a, random, "#56603a") },
    { name: "clockwork", seed: 1388, paint: (r, a, random) => Surfaces.clockwork(r, a, random) },
    { name: "gumBark", seed: 1401, paint: (r, a, random) => Surfaces.peelingBark(r, a, random, "#8a867b", "#968a6f") },
    { name: "gumStripped", seed: 1414, paint: (r, a, random) => Surfaces.strippedLog(r, a, random, "#95886b") },
    { name: "gumEnd", seed: 1427, paint: (r, a, random) => Surfaces.endGrain(r, a, random, "#95886b", "#8a867b") },
    { name: "gumStrippedEnd", seed: 1440, paint: (r, a, random) => Surfaces.endGrain(r, a, random, "#95886b", "#6b624d") },
    { name: "gumPlanks", seed: 1453, paint: (r, a, random) => Surfaces.speciesPlanks(r, a, random, "#8c7656", "even") },
    { name: "gumLeaves", seed: 1466, paint: (r, a, random) => Surfaces.sprays(r, a, random, "#50635b", { density: 0.05, length: 4, droop: 0.7, light: 0.04 }) },
    { name: "jarrahBark", seed: 1479, paint: (r, a, random) => Surfaces.furrowedBark(r, a, random, "#46281e", { furrows: 8, depth: 0.55, plates: 6, fibres: 0.06 }) },
    { name: "jarrahStripped", seed: 1492, paint: (r, a, random) => Surfaces.strippedLog(r, a, random, "#5a261c") },
    { name: "jarrahEnd", seed: 1505, paint: (r, a, random) => Surfaces.endGrain(r, a, random, "#5a261c", "#46281e") },
    { name: "jarrahStrippedEnd", seed: 1518, paint: (r, a, random) => Surfaces.endGrain(r, a, random, "#5a261c", "#411b14") },
    { name: "jarrahPlanks", seed: 1531, paint: (r, a, random) => Surfaces.speciesPlanks(r, a, random, "#52261e", "silky") },
    { name: "jarrahLeaves", seed: 1544, paint: (r, a, random) => Surfaces.sprays(r, a, random, "#2a3a24", { density: 0.12, length: 2, droop: 0.2, light: 0.01, bloom: { colours: ["#9b957e", "#918a6f"], shape: "cluster", density: 0.006 } }) },
    { name: "blackwoodBark", seed: 1557, paint: (r, a, random) => Surfaces.furrowedBark(r, a, random, "#3b332d", { furrows: 6, depth: 0.45, plates: 10, fibres: 0.02 }) },
    { name: "blackwoodStripped", seed: 1570, paint: (r, a, random) => Surfaces.strippedLog(r, a, random, "#643a24") },
    { name: "blackwoodEnd", seed: 1583, paint: (r, a, random) => Surfaces.endGrain(r, a, random, "#643a24", "#3b332d") },
    { name: "blackwoodStrippedEnd", seed: 1596, paint: (r, a, random) => Surfaces.endGrain(r, a, random, "#643a24", "#482a1a") },
    { name: "blackwoodPlanks", seed: 1609, paint: (r, a, random) => Surfaces.speciesPlanks(r, a, random, "#5a4426", "wavy") },
    { name: "blackwoodLeaves", seed: 1622, paint: (r, a, random) => Surfaces.sprays(r, a, random, "#505942", { density: 0.08, length: 3, droop: 0.3, light: 0.02, bloom: { colours: ["#968a51"], shape: "puff", density: 0.005 } }) },
    { name: "spottedGumBark", seed: 1635, paint: (r, a, random) => Surfaces.mottledBark(r, a, random, ["#64635e", "#8c8675", "#7d6356", "#72716a"]) },
    { name: "spottedGumStripped", seed: 1648, paint: (r, a, random) => Surfaces.strippedLog(r, a, random, "#866d42") },
    { name: "spottedGumEnd", seed: 1661, paint: (r, a, random) => Surfaces.endGrain(r, a, random, "#866d42", "#64635e") },
    { name: "spottedGumStrippedEnd", seed: 1674, paint: (r, a, random) => Surfaces.endGrain(r, a, random, "#866d42", "#604e30") },
    { name: "spottedGumPlanks", seed: 1687, paint: (r, a, random) => Surfaces.speciesPlanks(r, a, random, "#826332", "even") },
    { name: "spottedGumLeaves", seed: 1700, paint: (r, a, random) => Surfaces.sprays(r, a, random, "#3e4e2d", { density: 0.05, length: 3, droop: 0.4, light: 0.04 }) },
    { name: "desertOakBark", seed: 1713, paint: (r, a, random) => Surfaces.furrowedBark(r, a, random, "#33261e", { furrows: 5, depth: 0.65, plates: 18, fibres: 0.02 }) },
    { name: "desertOakStripped", seed: 1726, paint: (r, a, random) => Surfaces.strippedLog(r, a, random, "#503a28") },
    { name: "desertOakEnd", seed: 1739, paint: (r, a, random) => Surfaces.endGrain(r, a, random, "#503a28", "#33261e") },
    { name: "desertOakStrippedEnd", seed: 1752, paint: (r, a, random) => Surfaces.endGrain(r, a, random, "#503a28", "#3a2a1d") },
    { name: "desertOakPlanks", seed: 1765, paint: (r, a, random) => Surfaces.speciesPlanks(r, a, random, "#3e2c20", "rugged") },
    { name: "desertOakLeaves", seed: 1778, paint: (r, a, random) => Surfaces.weeping(r, a, random, "#5a6353") },
    { name: "banksiaBark", seed: 1791, paint: (r, a, random) => Surfaces.knobbyBark(r, a, random, "#50463c") },
    { name: "banksiaStripped", seed: 1804, paint: (r, a, random) => Surfaces.strippedLog(r, a, random, "#7d5d51") },
    { name: "banksiaEnd", seed: 1817, paint: (r, a, random) => Surfaces.endGrain(r, a, random, "#7d5d51", "#50463c") },
    { name: "banksiaStrippedEnd", seed: 1830, paint: (r, a, random) => Surfaces.endGrain(r, a, random, "#7d5d51", "#5a433a") },
    { name: "banksiaPlanks", seed: 1843, paint: (r, a, random) => Surfaces.speciesPlanks(r, a, random, "#7d5948", "flecked") },
    { name: "banksiaLeaves", seed: 1856, paint: (r, a, random) => Surfaces.sprays(r, a, random, "#2a3722", { density: 0.08, length: 3, droop: 0, light: 0.01, bloom: { colours: ["#8c6d28", "#753020", "#968d76"], shape: "spike", density: 0.004 } }) },
    { name: "huonPineBark", seed: 1869, paint: (r, a, random) => Surfaces.furrowedBark(r, a, random, "#645b51", { furrows: 10, depth: 0.25, plates: 2, fibres: 0.04 }) },
    { name: "huonPineStripped", seed: 1882, paint: (r, a, random) => Surfaces.strippedLog(r, a, random, "#937e4d") },
    { name: "huonPineEnd", seed: 1895, paint: (r, a, random) => Surfaces.endGrain(r, a, random, "#937e4d", "#645b51") },
    { name: "huonPineStrippedEnd", seed: 1908, paint: (r, a, random) => Surfaces.endGrain(r, a, random, "#937e4d", "#6a5b37") },
    { name: "huonPinePlanks", seed: 1921, paint: (r, a, random) => Surfaces.speciesPlanks(r, a, random, "#917b46", "silky") },
    { name: "huonPineLeaves", seed: 1934, paint: (r, a, random) => Surfaces.whipcord(r, a, random, "#3b4e49") },
    { name: "oakEnd", seed: 1947, paint: (r, a, random) => Surfaces.endGrain(r, a, random, "#46321f", "#3a3029") },
    { name: "oakStrippedEnd", seed: 1960, paint: (r, a, random) => Surfaces.endGrain(r, a, random, "#46321f", "#322416") },
    { name: "ironbarkBark", seed: 1973, paint: (r, a, random) => Surfaces.furrowedBark(r, a, random, "#252321", { furrows: 6, depth: 0.6, plates: 14, fibres: 0.03 }) },
    { name: "ironbarkStripped", seed: 1986, paint: (r, a, random) => Surfaces.strippedLog(r, a, random, "#5a534a") },
    { name: "ironbarkEnd", seed: 1999, paint: (r, a, random) => Surfaces.endGrain(r, a, random, "#5a534a", "#252321") },
    { name: "ironbarkStrippedEnd", seed: 2012, paint: (r, a, random) => Surfaces.endGrain(r, a, random, "#5a534a", "#413c35") },
    { name: "ironbarkLeaves", seed: 2025, paint: (r, a, random) => Surfaces.sprays(r, a, random, "#3e4a44", { density: 0.07, length: 3, droop: 0.6, light: 0.03, bloom: { colours: ["#8a7070", "#9a9080"], shape: "cluster", density: 0.004 } }) },
    { name: "mossyCobblestone", seed: 2038, paint: (r, a, random) => Surfaces.weatheredCobblestone(r, a, random, MOSSY_COBBLESTONE) },
    { name: "dryGrass", seed: 3000, paint: (r, a, random) => Surfaces.grass(r, a, random, "#4e4a30") },
    { name: "dryGrassSide", seed: 3013, paint: (r, a, random) => Surfaces.edged(r, a, random, Surfaces.earth, "#4e4a30") },
    { name: "troddenGrass", seed: 3026, paint: (r, a, random) => Surfaces.trodden(r, a, random) },
    { name: "tilledEarth", seed: 3039, paint: (r, a, random) => Surfaces.tilled(r, a, random) },
    { name: "packedEarth", seed: 3052, paint: (r, a, random) => Surfaces.packedEarth(r, a, random) },
    { name: "peat", seed: 3065, paint: (r, a, random) => Surfaces.peat(r, a, random) },
    { name: "clay", seed: 3078, paint: (r, a, random) => Surfaces.clay(r, a, random) },
    { name: "crackedClay", seed: 3091, paint: (r, a, random) => Surfaces.crackedClay(r, a, random) },
    { name: "wetSand", seed: 3104, paint: (r, a, random) => Surfaces.sand(r, a, random, "#40392e") },
    { name: "redSand", seed: 3117, paint: (r, a, random) => Surfaces.sand(r, a, random, "#5c4434") },
    { name: "blackSand", seed: 3130, paint: (r, a, random) => Surfaces.sand(r, a, random, "#2e2c2a") },
    { name: "gravel", seed: 3143, paint: (r, a, random) => Surfaces.gravel(r, a, random, ["#5e5a54", "#6a645c", "#4e4a46", "#5a5048"]) },
    { name: "riverPebbles", seed: 3156, paint: (r, a, random) => Surfaces.gravel(r, a, random, ["#5c5a56", "#6e6860", "#545250", "#625446"], [3, 6]) },
    { name: "scree", seed: 3169, paint: (r, a, random) => Surfaces.scree(r, a, random) },
    { name: "leafLitter", seed: 3182, paint: (r, a, random) => Surfaces.litter(r, a, random, [["#6a5a3a", 5], ["#5a4e3a", 5], ["#6a3a26", 5], ["#4e5440", 6], ["#7a6a48", 4]]) },
    { name: "leafLitterSide", seed: 3195, paint: (r, a, random) => Surfaces.edged(r, a, random, Surfaces.earth, "#5a4a32") },
    { name: "needleLitter", seed: 3208, paint: (r, a, random) => Surfaces.litter(r, a, random, [["#5e3c24", 4], ["#6a4428", 3], ["#4a3220", 4], ["#7a5434", 3]], "#2e241b") },
    { name: "needleLitterSide", seed: 3221, paint: (r, a, random) => Surfaces.edged(r, a, random, Surfaces.earth, "#5a3c26") },
    { name: "snow", seed: 3234, paint: (r, a, random) => Surfaces.snow(r, a, random) },
    { name: "packedSnow", seed: 3247, paint: (r, a, random) => Surfaces.packedSnow(r, a, random) },
    { name: "volcanicAsh", seed: 3260, paint: (r, a, random) => Surfaces.ash(r, a, random) },
    { name: "pumpkin", seed: 3273, paint: (r, a, random) => Surfaces.onion(r, a, random, "#9a5420") },
    { name: "fur", seed: 3286, paint: (r, a, random) => Surfaces.onion(r, a, random, "#4a423a") },
    { name: "cabbage", seed: 3299, paint: (r, a, random) => Surfaces.onion(r, a, random, "#62765a") },
    { name: "turnip", seed: 3312, paint: (r, a, random) => Surfaces.onion(r, a, random, "#c4b89a") },
    { name: "turnipTop", seed: 3325, paint: (r, a, random) => Surfaces.onion(r, a, random, "#6e3e5e") },
    { name: "wheatEar", seed: 3338, paint: (r, a, random) => Surfaces.onion(r, a, random, "#a8843c") },
    ...Stones.STONES.flatMap((stone, i) => Stones.VARIANTS[stone].map((name, k) => ({ name, seed: 2051 + (i * 5 + k) * 13, paint: (r, a, random) => STONE_PAINTERS[k](r, a, random, STONES[stone]) }))),
];
