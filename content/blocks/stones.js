export const STONES = ["bluestone", "ironstone", "limestone", "sandstone", "serpentine", "kimberlite", "ignimbrite"];

export const WEATHERING = Object.fromEntries(STONES.map((stone) => [stone, ["bluestone", "limestone"].includes(stone) ? "Mossy" : "Weathered"]));

// Each stone's blocks: raw stone, cobblestone, weathered cobblestone, slab
// and bricks. A block's id is also the name of its texture.
export const VARIANTS = Object.fromEntries(STONES.map((stone) =>
[
    stone,
    [stone, stone + "Cobblestone", stone + WEATHERING[stone] + "Cobblestone", stone + "Slab", stone + "Bricks"],
]));

export const BLOCKS = Object.fromEntries(Object.values(VARIANTS).flat().map((id) => [id, { faces: { all: id }, weathers: ["moss", "grime", "cracks", "chips"] }]));
