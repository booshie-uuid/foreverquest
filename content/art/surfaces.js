import * as Colour from "../../js/art/colour.js";
import * as Pixels from "./pixels.js";

// A world cube face is 16 by 16 texels. Every pattern wraps, so a painted
// area tiles.

const CUBE = 16;
const HALF = CUBE / 2;
const LEAD = "#2a2622";
const STAINED = ["#1a2860", "#1a2860", "#1a2860", "#22306e", "#6a1a1c", "#6a1a1c", "#8a6a26", "#2a4430"];


/******************************************************************************/
/* HELPERS                                                                    */
/******************************************************************************/

// The pieces add up to the total exactly, so a row of them wraps without a
// seam.
function lengths(total, shortest, longest, random)
{
    const pieces = [];
    let left = total;

    while(left > longest)
    {
        const piece = shortest + Math.floor(random.next() * (longest - shortest + 1));

        pieces.push(Math.min(piece, left - shortest));
        left -= pieces.at(-1);
    }

    pieces.push(left);

    return pieces;
}

function pick(list, random)
{
    return list[Math.floor(random.next() * list.length)];
}

function tone(colour, random, spread)
{
    return Colour.shade(colour, 1 - spread / 2 + random.next() * spread);
}

function block(raster, target, x, y, w, h, colour, random, rounded = false)
{
    for(let row = 0; row < h; row++)
    {
        for(let column = 0; column < w; column++)
        {
            const isJoint = row === h - 1 || column === w - 1;
            const isCorner = rounded && (row === 0 || row === h - 2) && (column === 0 || column === w - 2);
            let factor = 1;

            if(isJoint || isCorner)
            {
                Pixels.dot(raster, target, x + column, y + row, Colour.shade(colour, 0.42));
                continue;
            }

            if(row === 0 || column === 0) { factor = 1.16; }
            if(row === h - 2 || column === w - 2) { factor = 0.8; }

            Pixels.dot(raster, target, x + column, y + row, tone(Colour.shade(colour, factor), random, 0.1));
        }
    }
}

function courses(raster, target, random, colour, heights, widths, spread)
{
    let y = 0;

    for(const height of heights)
    {
        let x = Math.floor(random.next() * target.w);

        for(const width of widths(random))
        {
            block(raster, target, x, y, width, height, Colour.shade(colour, 1 - spread / 2 + random.next() * spread), random);
            x += width;
        }

        y += height;
    }
}

function strokes(raster, target, random, colours, count, shortest, longest, dx, dy)
{
    for(let i = 0; i < count; i++)
    {
        const x = Math.floor(random.next() * target.w);
        const y = Math.floor(random.next() * target.h);
        const length = shortest + Math.floor(random.next() * (longest - shortest + 1));
        const colour = pick(colours, random);

        for(let step = 0; step < length; step++) { Pixels.dot(raster, target, x + step * dx, y + step * dy, colour); }
    }
}

function blots(raster, target, random, colour, count, smallest, largest)
{
    for(let i = 0; i < count; i++)
    {
        const cx = random.next() * target.w;
        const cy = random.next() * target.h;
        const rx = smallest + random.next() * (largest - smallest);
        const ry = rx * (0.5 + random.next() * 0.5);

        for(let y = Math.floor(-ry); y <= ry; y++)
        {
            for(let x = Math.floor(-rx); x <= rx; x++)
            {
                if((x / rx) ** 2 + (y / ry) ** 2 <= 1) { Pixels.dot(raster, target, cx + x, cy + y, tone(colour, random, 0.08)); }
            }
        }
    }
}


/******************************************************************************/
/* GROUND                                                                     */
/******************************************************************************/

export function grass(raster, target, random, colour = "#3f4428")
{
    Pixels.grit(raster, target, colour, random, 0.2);
    blots(raster, target, random, Colour.shade(colour, 0.88), 6, 4, 9);
    strokes(raster, target, random, [Colour.shade(colour, 1.35), "#5d5a33", "#4c4a2a"], target.w * target.h * 0.07, 2, 3, 0, -1);
    strokes(raster, target, random, [Colour.shade(colour, 0.62), "#2f3420"], target.w * target.h * 0.04, 1, 2, 0, -1);
}

export function mud(raster, target, random, colour = "#3c3024")
{
    Pixels.grit(raster, target, colour, random, 0.2);
    blots(raster, target, random, Colour.shade(colour, 0.7), 5, 4, 10);
    strokes(raster, target, random, [Colour.shade(colour, 0.6)], target.w * 0.25, 3, 7, 1, 0);
    Pixels.speckle(raster, target, ["#5a5246", "#4a443a"], 0.012, random);
}

export function sand(raster, target, random, colour = "#5e5644")
{
    Pixels.grit(raster, target, colour, random, 0.16);
    strokes(raster, target, random, [Colour.shade(colour, 0.86)], target.h * 0.5, 4, 10, 1, 0);
    Pixels.speckle(raster, target, [Colour.shade(colour, 0.7), Colour.shade(colour, 1.2)], 0.03, random);
}

export function earth(raster, target, random, colour = "#3a2e23")
{
    Pixels.grit(raster, target, colour, random, 0.2);
    blots(raster, target, random, Colour.shade(colour, 0.85), 5, 3, 7);
    strokes(raster, target, random, ["#2a2219"], target.w * 0.25, 3, 6, 1, 0);

    for(let i = 0; i < target.w * 0.5; i++)
    {
        const x = Math.floor(random.next() * target.w);
        const y = Math.floor(random.next() * target.h);
        const grey = pick(["#56504a", "#4a4640", "#625b52"], random);

        Pixels.rect(raster, target, x, y, 2, 1, grey);
        Pixels.dot(raster, target, x, y + 1, Colour.shade(grey, 0.6));
    }
}

export function trodden(raster, target, random, colour = "#3f4428", soil = "#3a2e23")
{
    grass(raster, target, random, colour);
    blots(raster, target, random, soil, 7, 3, 8);
    blots(raster, target, random, Colour.shade(soil, 1.15), 5, 2, 4);
    Pixels.speckle(raster, target, ["#56504a", "#625b52"], 0.01, random);
    strokes(raster, target, random, [Colour.shade(colour, 1.2), colour], target.w * target.h * 0.02, 1, 2, 0, -1);
}

export function tilled(raster, target, random, colour = "#3a2e23")
{
    const profile = [1.12, 1.26, 1.3, 1.2, 1.02, 0.78, 0.5, 0.42];

    earth(raster, target, random, colour);

    for(let x = 0; x < target.w; x++)
    {
        const wave = Math.round(Math.sin((x / target.w) * Math.PI * 2) * 1.2);

        for(let y = 0; y < target.h; y++) { tint(raster, target, x, y, Colour.shade(colour, profile[(((y + wave) % HALF) + HALF) % HALF]), 0.7); }
    }

    for(let i = 0; i < target.w * 1.5; i++)
    {
        const x = Math.floor(random.next() * target.w);
        const ridge = Math.floor(random.next() * (target.h / HALF)) * HALF + 1 + Math.floor(random.next() * 2);
        const y = ridge - Math.round(Math.sin((x / target.w) * Math.PI * 2) * 1.2);
        const clod = tone(Colour.shade(colour, 1.2), random, 0.16);

        Pixels.rect(raster, target, x, y, 2, 1, clod);
        Pixels.dot(raster, target, x, y + 1, Colour.shade(clod, 0.6));
        Pixels.dot(raster, target, x + 1, y + 1, Colour.shade(clod, 0.6));
    }
}

export function packedEarth(raster, target, random, colour = "#4a3c2e")
{
    Pixels.grit(raster, target, colour, random, 0.1);
    blots(raster, target, random, Colour.shade(colour, 1.08), 6, 4, 9);
    blots(raster, target, random, Colour.shade(colour, 0.9), 5, 3, 7);
    strokes(raster, target, random, [Colour.shade(colour, 0.62)], target.w * 0.15, 2, 5, 1, 1);
    Pixels.speckle(raster, target, ["#625b52", "#56504a", Colour.shade(colour, 1.25)], 0.015, random);
}

export function peat(raster, target, random, colour = "#2a2018")
{
    Pixels.grit(raster, target, colour, random, 0.24);

    for(const [dx, dy] of [[1, 0], [1, 1], [1, -1]]) { strokes(raster, target, random, [Colour.shade(colour, 1.4), Colour.shade(colour, 0.6)], target.w * target.h * 0.02, 2, 4, dx, dy); }

    strokes(raster, target, random, ["#5a4a36"], target.w * 0.12, 3, 7, 1, 0);
}

export function clay(raster, target, random, colour = "#5c4a3a")
{
    Pixels.grit(raster, target, colour, random, 0.1);
    strokes(raster, target, random, [Colour.shade(colour, 0.88), Colour.shade(colour, 1.08)], target.h * 0.8, 6, 16, 1, 0);
    Pixels.speckle(raster, target, [Colour.shade(colour, 0.75)], 0.01, random);
}

export function crackedClay(raster, target, random, colour = "#5c4a3a")
{
    const plates = [];

    for(let y = 0; y < target.h; y += HALF)
    {
        for(let x = 0; x < target.w; x += HALF) { plates.push({ x: x + HALF * (0.15 + random.next() * 0.7), y: y + HALF * (0.15 + random.next() * 0.7), colour: tone(colour, random, 0.12) }); }
    }

    for(let y = 0; y < target.h; y++)
    {
        for(let x = 0; x < target.w; x++)
        {
            const [nearest, next] = plates.map((plate) =>
            {
                const dx = Math.abs(plate.x - x);
                const dy = Math.abs(plate.y - y);

                return { plate, distance: Math.hypot(Math.min(dx, target.w - dx), Math.min(dy, target.h - dy)) };
            }).sort((a, b) => a.distance - b.distance);
            const gap = next.distance - nearest.distance;

            if(gap < 0.9) { Pixels.dot(raster, target, x, y, Colour.shade(colour, 0.5)); }
            else { Pixels.dot(raster, target, x, y, tone(Colour.shade(nearest.plate.colour, gap < 2.2 ? 1.12 : 1), random, 0.08)); }
        }
    }
}

export function gravel(raster, target, random, colours, size = [2, 3])
{
    Pixels.fill(raster, target, Colour.shade(colours[0], 0.4));

    for(let i = 0; i < target.w * target.h * 1.6 / (size[0] * size[1]); i++)
    {
        const colour = tone(pick(colours, random), random, 0.16);
        const w = size[0] + Math.floor(random.next() * (size[1] - size[0] + 1));
        const h = Math.max(1, w - Math.floor(random.next() * 2));

        pebble(raster, target, random.next() * target.w, random.next() * target.h, w, h, colour);
    }
}

function pebble(raster, target, x, y, w, h, colour)
{
    for(let row = 0; row < h; row++)
    {
        for(let column = 0; column < w; column++)
        {
            const isCorner = w > 2 && h > 2 && (row === 0 || row === h - 1) && (column === 0 || column === w - 1);
            let factor = 1;

            if(isCorner) { continue; }
            if(row === 0 || column === 0) { factor = 1.2; }
            if(row === h - 1 || column === w - 1) { factor = 0.72; }

            Pixels.dot(raster, target, x + column, y + row, Colour.shade(colour, factor));
        }
    }
}

export function scree(raster, target, random, colour = "#5a5650")
{
    const open = new Uint8Array(target.w * target.h);

    Pixels.grit(raster, target, Colour.shade(colour, 0.5), random, 0.2);
    fragments(raster, target, random, { colours: [colour, Colour.shade(colour, 0.85), Colour.shade(colour, 1.15)], count: 150, smallest: 2, largest: 4 }, open);
    fragments(raster, target, random, { colours: [Colour.shade(colour, 0.7), colour], count: 80, smallest: 0.8, largest: 1.6 }, open);
}

// `leaves` lists [colour, length] pairs; a leaf 5 or more texels long is
// drawn two texels wide.
export function litter(raster, target, random, leaves, soil = "#3a2e23")
{
    earth(raster, target, random, soil);

    for(let i = 0; i < target.w * target.h * 0.045; i++)
    {
        const [colour, length] = pick(leaves, random);
        const [dx, dy] = pick([[1, 0], [1, 1], [1, -1], [0, 1]], random);
        const x = Math.floor(random.next() * target.w);
        const y = Math.floor(random.next() * target.h);
        const leaf = tone(colour, random, 0.2);

        for(let step = 0; step < length; step++) { Pixels.dot(raster, target, x + step * dx, y + step * dy, leaf); }

        if(length >= 5)
        {
            for(let step = 1; step < length - 1; step++) { Pixels.dot(raster, target, x + step * dx + (dy === 0 ? 0 : 1), y + step * dy + (dy === 0 ? 1 : 0), Colour.shade(leaf, 0.85)); }
        }

        Pixels.dot(raster, target, x + length * dx, y + length * dy + 1, Colour.shade(soil, 0.6));
    }
}

export function snow(raster, target, random, colour = "#9a9ea4")
{
    Pixels.grit(raster, target, colour, random, 0.05);
    blots(raster, target, random, Colour.shade(colour, 0.92), 6, 4, 10);
    blots(raster, target, random, Colour.shade(colour, 1.05), 5, 3, 7);
    Pixels.speckle(raster, target, [Colour.shade(colour, 1.18)], 0.012, random);
}

export function packedSnow(raster, target, random, colour = "#888e94")
{
    snow(raster, target, random, colour);
    strokes(raster, target, random, [Colour.shade(colour, 1.14), Colour.shade(colour, 1.08)], target.w * 0.5, 3, 9, 1, 0);

    for(let i = 0; i < target.w * 0.25; i++)
    {
        const x = Math.floor(random.next() * target.w);
        const y = Math.floor(random.next() * target.h);

        Pixels.rect(raster, target, x, y, 2, 3, Colour.shade(colour, 0.84));
        Pixels.rect(raster, target, x, y + 3, 2, 1, Colour.shade(colour, 1.1));
    }
}

export function ash(raster, target, random, colour = "#4a4846")
{
    Pixels.grit(raster, target, colour, random, 0.1);
    blots(raster, target, random, Colour.shade(colour, 1.12), 6, 4, 10);
    blots(raster, target, random, Colour.shade(colour, 0.88), 5, 3, 8);
    Pixels.speckle(raster, target, ["#8a8680", "#22201e"], 0.015, random);
}

// A texture spans four cubes, so the fringe tops every cube face.
export function edged(raster, target, random, base, colour)
{
    base(raster, target, random);

    for(let top = 0; top < target.h; top += CUBE)
    {
        for(let x = 0; x < target.w; x++)
        {
            const depth = 2 + Math.floor(random.next() * 3) + (random.next() < 0.2 ? 2 : 0);

            for(let y = 0; y < depth; y++) { Pixels.dot(raster, target, x, top + y, tone(y === depth - 1 ? Colour.shade(colour, 0.7) : colour, random, 0.22)); }
        }
    }
}

export function water(raster, target, random, colour = "#1e3034")
{
    Pixels.grit(raster, target, colour, random, 0.1);
    strokes(raster, target, random, [Colour.shade(colour, 1.35), Colour.shade(colour, 1.18)], target.w * 0.8, 3, 8, 1, 0);
    strokes(raster, target, random, [Colour.shade(colour, 0.8)], target.w * 0.5, 4, 10, 1, 0);
}

export function cobble(raster, target, random, colour = "#5a5650")
{
    Pixels.fill(raster, target, Colour.shade(colour, 0.32));

    let y = 0;

    for(const height of lengths(target.h, 6, 8, random))
    {
        let x = Math.floor(random.next() * target.w);

        for(const width of lengths(target.w, 6, 9, random))
        {
            block(raster, target, x, y, width, height, Colour.shade(colour, 0.78 + random.next() * 0.36), random, true);
            x += width;
        }

        y += height;
    }
}


/******************************************************************************/
/* NATURAL ROCK                                                               */
/******************************************************************************/

// Rock as it lies in a cliff: weathered patches, cracks and lichen.
export function crag(raster, target, random, colour = "#55514a")
{
    Pixels.grit(raster, target, colour, random, 0.2);
    blots(raster, target, random, Colour.shade(colour, 1.18), 9, 4, 10);
    blots(raster, target, random, Colour.shade(colour, 0.8), 9, 3, 8);
    fractures(raster, target, random, colour, 0.3);
    Pixels.speckle(raster, target, ["#5a5c40", "#66624c", "#4a4e36"], 0.012, random);
}

// Dark cracks that wander downwards, each lit on one side.
function fractures(raster, target, random, colour, density)
{
    for(let i = 0; i < target.w * density; i++)
    {
        let x = Math.floor(random.next() * target.w);
        let y = Math.floor(random.next() * target.h);
        const length = 3 + Math.floor(random.next() * 6);

        for(let step = 0; step < length; step++)
        {
            Pixels.dot(raster, target, x, y, Colour.shade(colour, 0.48));
            Pixels.dot(raster, target, x + 1, y, Colour.shade(colour, 1.2));
            y += 1;
            x += Math.floor(random.next() * 3) - 1;
        }
    }
}


/******************************************************************************/
/* MASONRY                                                                    */
/******************************************************************************/

export function stone(raster, target, random, colour = "#6a655c")
{
    const heights = new Array(target.h / HALF).fill(HALF);

    courses(raster, target, random, colour, heights, (rng) => lengths(target.w / HALF, 1, 3, rng).map((halves) => halves * HALF), 0.3);
}

export function rubble(raster, target, random, colour = "#4e4a44")
{
    Pixels.fill(raster, target, Colour.shade(colour, 0.38));
    courses(raster, target, random, colour, lengths(target.h, 4, 7, random), (rng) => lengths(target.w, 4, 11, rng), 0.36);
}

export function slab(raster, target, random, colour = "#7a776e")
{
    for(let y = 0; y < target.h; y += CUBE)
    {
        for(let x = 0; x < target.w; x += CUBE) { block(raster, target, x, y, CUBE, CUBE, Colour.shade(colour, 0.9 + random.next() * 0.18), random); }
    }

    strokes(raster, target, random, [Colour.shade(colour, 0.55)], target.w * 0.12, 2, 5, 1, 1);
    Pixels.speckle(raster, target, ["#4a5438", "#5c6440"], 0.01, random);
}

// Dressed stone left out in the weather: pale lichen, and dark streaks where
// rain runs down.
export function weatheredStone(raster, target, random, colour = "#76726a")
{
    Pixels.grit(raster, target, colour, random, 0.1);
    blots(raster, target, random, Colour.shade(colour, 0.9), 6, 3, 9);
    strokes(raster, target, random, [Colour.shade(colour, 0.62), Colour.shade(colour, 0.72)], target.w * 0.8, 6, 18, 0, 1);
    blots(raster, target, random, "#9a9a62", 10, 1, 2.5);
    blots(raster, target, random, "#62704a", 8, 1, 2);
    Pixels.speckle(raster, target, ["#8a8a68", Colour.shade(colour, 0.6)], 0.01, random);
}

// Great blocks a cube high and two to three wide, chisel marks across their
// faces, and a few faint carved signs.
export function carvedStone(raster, target, random, colour = "#6a655c")
{
    const heights = new Array(target.h / CUBE).fill(CUBE);

    courses(raster, target, random, colour, heights, (rng) => lengths(target.w / HALF, 4, 6, rng).map((halves) => halves * HALF), 0.24);
    strokes(raster, target, random, [Colour.shade(colour, 0.86)], target.w * target.h * 0.015, 2, 3, 1, 1);
    strokes(raster, target, random, [Colour.shade(colour, 0.5)], target.w * 0.2, 3, 7, 1, 1);
    blots(raster, target, random, "#4a5238", 9, 1.5, 4);
    blots(raster, target, random, "#3a3e2c", 4, 1, 2.5);

    for(let i = 0; i < 7; i++)
    {
        const x = Math.floor(random.next() * target.w);
        const y = Math.floor(random.next() * target.h);
        const mark = Colour.shade(colour, 0.58);

        Pixels.rect(raster, target, x + 1, y, 1, 5, mark);
        Pixels.rect(raster, target, x, y + 1 + Math.floor(random.next() * 3), 3, 1, mark);
        Pixels.dot(raster, target, x + (random.next() < 0.5 ? 0 : 2), y + 4, mark);
    }
}

export function plaster(raster, target, random, colour = "#8c836f")
{
    Pixels.grit(raster, target, colour, random, 0.08);
    blots(raster, target, random, Colour.shade(colour, 0.93), 8, 3, 8);
    Pixels.speckle(raster, target, [Colour.shade(colour, 0.8), Colour.shade(colour, 0.72)], 0.02, random);
}


/******************************************************************************/
/* STONES                                                                     */
/******************************************************************************/

// `stone` is { colour, cut, chip, marks, weather }: `colour` for the raw stone
// and its cobbles, `cut` for its slabs and bricks, and `chip` the most texels
// broken off a cobble's corner. Each mark is a detail, and a mark with `on`
// paints only the "raw" or the "cut" faces. `weather` is { chip, heights,
// widths, details } for the weathered cobbles, shaped as `cobbles` takes.
// A detail is { kind, ... }, with `kind` a key of DETAILS.
export function rawStone(raster, target, random, stone)
{
    const joints = new Uint8Array(target.w * target.h);

    Pixels.grit(raster, target, stone.colour, random, 0.16);
    blots(raster, target, random, Colour.shade(stone.colour, 1.12), 8, 3, 9);
    blots(raster, target, random, Colour.shade(stone.colour, 0.86), 8, 3, 7);
    details(raster, target, random, stone.marks, "raw", joints);
    fractures(raster, target, random, stone.colour, 0.2);
}

export function cobblestone(raster, target, random, stone)
{
    cobbles(raster, target, random, stone, { chip: stone.chip });
}

export function weatheredCobblestone(raster, target, random, stone)
{
    const weather = stone.weather;
    const joints = cobbles(raster, target, random, stone, { chip: weather.chip ?? stone.chip, heights: weather.heights, widths: weather.widths });

    details(raster, target, random, weather.details, "raw", joints);
}

export function stoneSlab(raster, target, random, stone)
{
    const layout = { heights: new Array(target.h / CUBE).fill(CUBE), widths: () => new Array(target.w / CUBE).fill(CUBE), isAligned: true };
    const joints = masonry(raster, target, random, stone.cut, layout, 0.14, 0);

    details(raster, target, random, stone.marks, "cut", joints);
    strokes(raster, target, random, [Colour.shade(stone.cut, 0.92)], target.w * 0.4, 2, 4, 1, 0);
}

export function stoneBricks(raster, target, random, stone)
{
    const layout = { heights: new Array(target.h / HALF).fill(HALF), widths: (rng) => lengths(target.w / HALF, 1, 3, rng).map((halves) => halves * HALF) };
    const joints = masonry(raster, target, random, stone.cut, layout, 0.22, 0);

    details(raster, target, random, stone.marks, "cut", joints);
}

// `shape` is { chip, heights, widths }, with the heights and widths as
// [shortest, longest] in texels.
function cobbles(raster, target, random, stone, { chip, heights = [4, 7], widths = [4, 11] })
{
    const layout = { heights: lengths(target.h, ...heights, random), widths: (rng) => lengths(target.w, ...widths, rng) };

    Pixels.fill(raster, target, Colour.shade(stone.colour, 0.36));

    const joints = masonry(raster, target, random, stone.colour, layout, 0.36, chip);

    details(raster, target, random, stone.marks, "raw", joints);

    return joints;
}

function details(raster, target, random, list, face, joints)
{
    for(const detail of list)
    {
        if(detail.on === undefined || detail.on === face) { DETAILS[detail.kind](raster, target, random, detail, joints); }
    }
}

/* MASONRY ********************************************************************/

// The mask it returns holds 1 at each texel of a joint or a broken corner.
function masonry(raster, target, random, colour, layout, spread, chip)
{
    const joints = new Uint8Array(target.w * target.h).fill(1);
    let y = 0;

    for(const height of layout.heights)
    {
        let x = layout.isAligned ? 0 : Math.floor(random.next() * target.w);

        for(const width of layout.widths(random))
        {
            stoneBlock(raster, target, { x, y, w: width, h: height }, tone(colour, random, spread), random, chip, joints);
            x += width;
        }

        y += height;
    }

    return joints;
}

function stoneBlock(raster, target, box, colour, random, chip, joints)
{
    const cuts = [0, 1, 2, 3].map(() => Math.floor(random.next() * (chip + 1)));
    const right = box.w - 2;
    const bottom = box.h - 2;

    for(let row = 0; row < box.h; row++)
    {
        for(let column = 0; column < box.w; column++)
        {
            const corners = [row + column, row + right - column, bottom - row + column, bottom - row + right - column];
            const isJoint = row > bottom || column > right || corners.some((distance, corner) => distance < cuts[corner]);
            const x = box.x + column;
            const y = box.y + row;
            let factor = 1;

            if(isJoint)
            {
                Pixels.dot(raster, target, x, y, Colour.shade(colour, 0.42));
                continue;
            }

            joints[cell(target, x, y)] = 0;

            if(row === 0 || column === 0) { factor = 1.16; }
            if(row === bottom || column === right) { factor = 0.8; }

            Pixels.dot(raster, target, x, y, tone(Colour.shade(colour, factor), random, 0.1));
        }
    }
}

function cell(target, x, y)
{
    const px = ((Math.floor(x) % target.w) + target.w) % target.w;
    const py = ((Math.floor(y) % target.h) + target.h) % target.h;

    return py * target.w + px;
}

function tint(raster, target, x, y, colour, amount)
{
    const at = cell(target, x, y);
    const old = raster.get(target.x + (at % target.w), target.y + Math.floor(at / target.w));

    Pixels.dot(raster, target, x, y, Colour.mix(old, colour, amount));
}

/* DETAILS ********************************************************************/

function bands(raster, target, random, detail, joints)
{
    const rows = [];

    for(const height of lengths(target.h, detail.thinnest, detail.thickest, random))
    {
        const colour = pick(detail.colours, random);

        for(let i = 0; i < height; i++) { rows.push(colour); }
    }

    for(let y = 0; y < target.h; y++)
    {
        for(let x = 0; x < target.w; x++)
        {
            const wave = Math.round(Math.sin((x / target.w) * Math.PI * 4) * detail.wave);

            if(joints[cell(target, x, y)] === 0) { tint(raster, target, x, y, rows[(((y + wave) % target.h) + target.h) % target.h], detail.amount); }
        }
    }
}

function pits(raster, target, random, detail, joints)
{
    for(let i = 0; i < target.w * target.h * detail.density; i++)
    {
        const x = Math.floor(random.next() * target.w);
        const y = Math.floor(random.next() * target.h);

        if(joints[cell(target, x, y)] === 1 || joints[cell(target, x, y + 1)] === 1) { continue; }

        Pixels.dot(raster, target, x, y, detail.colour);
        tint(raster, target, x, y + 1, "#ffffff", 0.14);
    }
}

function flecks(raster, target, random, detail, joints)
{
    for(let i = 0; i < target.w * target.h * detail.density; i++)
    {
        const x = Math.floor(random.next() * target.w);
        const y = Math.floor(random.next() * target.h);

        if(joints[cell(target, x, y)] === 0) { Pixels.dot(raster, target, x, y, pick(detail.colours, random)); }
    }
}

// `wander` is the chance of a sideways step.
function veins(raster, target, random, detail, joints)
{
    for(let i = 0; i < detail.count; i++)
    {
        const length = detail.shortest + Math.floor(random.next() * (detail.longest - detail.shortest + 1));
        const lean = random.next() < 0.5 ? -1 : 1;
        let x = Math.floor(random.next() * target.w);
        let y = Math.floor(random.next() * target.h);

        for(let step = 0; step < length; step++)
        {
            if(joints[cell(target, x, y)] === 0) { tint(raster, target, x, y, detail.colour, detail.amount); }

            y += 1;
            if(random.next() < detail.wander) { x += random.next() < 0.8 ? lean : -lean; }
        }
    }
}

function patches(raster, target, random, detail, joints)
{
    for(let i = 0; i < detail.count; i++)
    {
        const colour = pick(detail.colours, random);

        ellipse(target, random, detail.smallest, detail.largest, (x, y) =>
        {
            if(joints[cell(target, x, y)] === 0) { tint(raster, target, x, y, colour, detail.amount * (0.8 + random.next() * 0.4)); }
        });
    }
}

function nodules(raster, target, random, detail, joints)
{
    for(let i = 0; i < detail.count; i++)
    {
        const colour = pick(detail.colours, random);

        ellipse(target, random, detail.smallest, detail.largest, (x, y, dx, dy) =>
        {
            if(joints[cell(target, x, y)] === 1) { return; }

            tint(raster, target, x, y, colour, 0.7);
            if(dx + dy < -0.5) { tint(raster, target, x, y, "#ffffff", 0.12); }
            if(dx + dy > 0.6) { tint(raster, target, x, y, "#000000", 0.25); }
        });
    }
}

function fragments(raster, target, random, detail, joints)
{
    for(let i = 0; i < detail.count; i++)
    {
        const colour = tone(pick(detail.colours, random), random, 0.12);
        const size = detail.smallest + random.next() * (detail.largest - detail.smallest);
        const skew = random.next() * 2 - 1;
        const cx = random.next() * target.w;
        const cy = random.next() * target.h;
        const inside = (dx, dy) => Math.abs(dx + dy * skew) + Math.abs(dy) * (1.2 - skew * 0.4) <= size;

        for(let dy = Math.floor(-size); dy <= size; dy++)
        {
            for(let dx = Math.floor(-size * 2); dx <= size * 2; dx++)
            {
                if(!inside(dx, dy) || joints[cell(target, cx + dx, cy + dy)] === 1) { continue; }

                const isRim = !inside(dx + 1, dy) || !inside(dx, dy + 1);

                Pixels.dot(raster, target, cx + dx, cy + dy, isRim ? Colour.shade(colour, 0.6) : colour);
            }
        }
    }
}

function lenses(raster, target, random, detail, joints)
{
    for(let i = 0; i < detail.count; i++)
    {
        const length = detail.shortest + Math.floor(random.next() * (detail.longest - detail.shortest + 1));
        const x = Math.floor(random.next() * target.w);
        const y = Math.floor(random.next() * target.h);
        const core = Math.floor(length / 4);

        for(let step = 0; step < length; step++)
        {
            if(joints[cell(target, x + step, y)] === 0) { Pixels.dot(raster, target, x + step, y, detail.colour); }
            if(step >= core && step < length - core && length >= 4 && joints[cell(target, x + step, y + 1)] === 0) { Pixels.dot(raster, target, x + step, y + 1, Colour.shade(detail.colour, 1.25)); }
        }
    }
}

// `amount` is the chance that each joint texel fills.
function mortar(raster, target, random, detail, joints)
{
    for(let y = 0; y < target.h; y++)
    {
        for(let x = 0; x < target.w; x++)
        {
            if(joints[cell(target, x, y)] === 1 && random.next() < detail.amount) { Pixels.dot(raster, target, x, y, tone(pick(detail.colours, random), random, 0.16)); }
        }
    }
}

function creep(raster, target, random, detail, joints)
{
    const isEdge = (x, y) => joints[cell(target, x, y)] === 0 && [[0, -1], [0, 1], [-1, 0], [1, 0]].some(([dx, dy]) => joints[cell(target, x + dx, y + dy)] === 1);

    for(let y = 0; y < target.h; y++)
    {
        for(let x = 0; x < target.w; x++)
        {
            if(isEdge(x, y) && random.next() < detail.amount) { Pixels.dot(raster, target, x, y, tone(pick(detail.colours, random), random, 0.16)); }
        }
    }
}

function streaks(raster, target, random, detail)
{
    for(let i = 0; i < detail.count; i++)
    {
        const length = detail.shortest + Math.floor(random.next() * (detail.longest - detail.shortest + 1));
        const x = Math.floor(random.next() * target.w);
        const y = Math.floor(random.next() * target.h);

        for(let step = 0; step < length; step++) { tint(raster, target, x, y + step, detail.colour, detail.amount * (1 - step / length)); }
    }
}

function lichen(raster, target, random, detail, joints)
{
    for(let i = 0; i < detail.count; i++)
    {
        const colour = pick(detail.colours, random);

        ellipse(target, random, detail.smallest, detail.largest, (x, y) =>
        {
            if(joints[cell(target, x, y)] === 0) { Pixels.dot(raster, target, x, y, tone(colour, random, 0.12)); }
        });
    }
}

function dust(raster, target, random, detail, joints)
{
    for(let y = 0; y < target.h; y++)
    {
        for(let x = 0; x < target.w; x++)
        {
            if(joints[cell(target, x, y)] === 1) { continue; }

            const isTop = joints[cell(target, x, y - 1)] === 1 || joints[cell(target, x, y - 2)] === 1;
            const amount = isTop ? detail.amount : detail.amount * 0.3;

            if(random.next() < 0.75) { tint(raster, target, x, y, detail.colour, amount * random.next()); }
        }
    }
}

function fade(raster, target, random, detail, joints)
{
    for(let y = 0; y < target.h; y++)
    {
        for(let x = 0; x < target.w; x++)
        {
            if(joints[cell(target, x, y)] === 0) { tint(raster, target, x, y, detail.colour, detail.amount * (0.8 + random.next() * 0.4)); }
        }
    }
}

function flakes(raster, target, random, detail, joints)
{
    for(let i = 0; i < detail.count; i++)
    {
        const length = 2 + Math.floor(random.next() * 4);
        const colour = pick(detail.colours, random);
        const x = Math.floor(random.next() * target.w);
        const y = Math.floor(random.next() * target.h);

        for(let step = 0; step < length; step++)
        {
            if(joints[cell(target, x + step, y)] === 1) { continue; }

            Pixels.dot(raster, target, x + step, y, colour);
            tint(raster, target, x + step, y + 1, "#ffffff", 0.12);
        }
    }
}

// Calls `paint(x, y, dx, dy)` for each texel of a random ellipse, with dx and
// dy from -1 to 1 across it.
function ellipse(target, random, smallest, largest, paint)
{
    const cx = random.next() * target.w;
    const cy = random.next() * target.h;
    const rx = smallest + random.next() * (largest - smallest);
    const ry = rx * (0.5 + random.next() * 0.5);

    for(let y = Math.floor(-ry); y <= ry; y++)
    {
        for(let x = Math.floor(-rx); x <= rx; x++)
        {
            if((x / rx) ** 2 + (y / ry) ** 2 <= 1) { paint(cx + x, cy + y, x / rx, y / ry); }
        }
    }
}

const DETAILS = { bands, pits, flecks, veins, patches, nodules, fragments, lenses, mortar, creep, streaks, lichen, dust, fade, flakes };


/******************************************************************************/
/* WOOD                                                                       */
/******************************************************************************/

// Long strips curl away from smooth bark to show the paler bark beneath.
export function peelingBark(raster, target, random, colour, under)
{
    smooth(raster, target, random, colour, 0.08, 0.06);

    for(let i = 0; i < target.w * 0.5; i++)
    {
        const x = Math.floor(random.next() * target.w);
        const y = Math.floor(random.next() * target.h);
        const width = 1 + Math.floor(random.next() * 3);
        const length = 6 + Math.floor(random.next() * 16);
        const strip = tone(under, random, 0.16);

        for(let row = 0; row < length; row++)
        {
            for(let column = 0; column < width; column++) { Pixels.dot(raster, target, x + column, y + row, tone(strip, random, 0.06)); }

            Pixels.dot(raster, target, x - 1, y + row, Colour.shade(colour, 0.62));
            Pixels.dot(raster, target, x + width, y + row, Colour.shade(colour, 1.14));
        }

        Pixels.dot(raster, target, x, y + length, Colour.shade(colour, 0.7));
    }
}

// Irregular patches of several barks where the old bark has shed, pitted
// with shallow dimples. Distances wrap, so the patches tile.
export function mottledBark(raster, target, random, colours)
{
    const patches = Array.from({ length: Math.round(target.w * target.h / 120) }, () => ({ x: random.next() * target.w, y: random.next() * target.h, colour: tone(pick(colours, random), random, 0.1) }));

    for(let y = 0; y < target.h; y++)
    {
        for(let x = 0; x < target.w; x++)
        {
            const distances = patches.map((patch) =>
            {
                const dx = Math.abs(patch.x - x);
                const dy = Math.abs(patch.y - y);

                return { patch, distance: Math.hypot(Math.min(dx, target.w - dx), Math.min(dy, target.h - dy)) + random.next() * 1.5 };
            }).sort((a, b) => a.distance - b.distance);
            const isEdge = distances[1].distance - distances[0].distance < 0.9;

            Pixels.dot(raster, target, x, y, tone(Colour.shade(distances[0].patch.colour, isEdge ? 0.9 : 1), random, 0.06));
        }
    }

    for(let i = 0; i < target.w * 0.35; i++)
    {
        const x = Math.floor(random.next() * target.w);
        const y = Math.floor(random.next() * target.h);
        const colour = pick(colours, random);

        Pixels.dot(raster, target, x, y, Colour.shade(colour, 0.62));
        Pixels.dot(raster, target, x, y + 1, Colour.shade(colour, 1.18));
    }
}

// `style` is { furrows, depth, plates, fibres, bends }: the furrows down the
// area, how dark they are, the cracks that run partway across the ridges,
// the density of fine fibres, and the fewest times each furrow sways. Sways
// repeat a whole number of times down the area, so the furrows tile.
export function furrowedBark(raster, target, random, colour, style)
{
    const { furrows, depth, plates, fibres, bends = 1 } = style;
    const paths = [];

    Pixels.grit(raster, target, colour, random, 0.2);
    strokes(raster, target, random, [Colour.shade(colour, 1.15), Colour.shade(colour, 0.84)], target.w * target.h * fibres, 3, 9, 0, 1);

    for(let i = 0; i < furrows; i++)
    {
        const base = (i + random.next() * 0.4) * target.w / furrows;
        const sways = bends + Math.floor(random.next() * 2);
        const phase = random.next() * Math.PI * 2;
        const widening = random.next() * Math.PI * 2;

        paths.push(
        {
            at: (y) => Math.round(base + Math.sin(2 * Math.PI * sways * y / target.h + phase) * 1.5),
            width: (y) => (Math.sin(2 * Math.PI * 3 * y / target.h + widening) > 0.2 ? 2 : 1),
        });
    }

    for(const path of paths)
    {
        for(let y = 0; y < target.h; y++)
        {
            const x = path.at(y);
            const width = path.width(y);

            Pixels.dot(raster, target, x - 1, y, Colour.shade(colour, 1.08));

            for(let column = 0; column < width; column++) { Pixels.dot(raster, target, x + column, y, tone(Colour.shade(colour, 1 - depth), random, 0.1)); }

            Pixels.dot(raster, target, x + width, y, Colour.shade(colour, 1 - depth * 0.5));
        }
    }

    for(let i = 0; i < plates; i++)
    {
        const path = pick(paths, random);
        const y = Math.floor(random.next() * target.h);
        const from = path.at(y) + path.width(y);
        const length = 2 + Math.floor(random.next() * 5);

        for(let step = 0; step < length; step++) { Pixels.dot(raster, target, from + step, y + Math.floor(step / 3), Colour.shade(colour, 1 - depth * 0.75)); }
    }
}

// Furrowed bark that sways and twists around raised knobs, each lit at the
// top left.
export function knobbyBark(raster, target, random, colour)
{
    furrowedBark(raster, target, random, colour, { furrows: 6, depth: 0.45, plates: 6, fibres: 0.05, bends: 2 });

    for(let i = 0; i < target.w * 0.12; i++)
    {
        const cx = Math.floor(random.next() * target.w);
        const cy = Math.floor(random.next() * target.h);
        const radius = 2 + random.next() * 1.2;

        for(let y = -4; y <= 4; y++)
        {
            for(let x = -4; x <= 4; x++)
            {
                const distance = Math.hypot(x, y);

                if(distance > radius) { continue; }

                const lit = distance > radius - 1 ? (x + y < 0 ? 1.3 : 0.55) : 1.1;

                Pixels.dot(raster, target, cx + x, cy + y, tone(Colour.shade(colour, lit), random, 0.08));
            }
        }

        if(random.next() < 0.4) { Pixels.dot(raster, target, cx, cy, Colour.shade(colour, 0.4)); }
    }
}

// Bands left by the drawknife, long grain and the odd knot.
export function strippedLog(raster, target, random, colour)
{
    let x = 0;

    for(const width of lengths(target.w, 3, 6, random))
    {
        const band = Colour.shade(colour, 0.93 + random.next() * 0.14);

        for(let column = x; column < x + width; column++)
        {
            for(let y = 0; y < target.h; y++) { Pixels.dot(raster, target, column, y, tone(band, random, 0.06)); }
        }

        x += width;
    }

    strokes(raster, target, random, [Colour.shade(colour, 0.84), Colour.shade(colour, 0.9)], target.w * 2, 10, 30, 0, 1);
    strokes(raster, target, random, [Colour.shade(colour, 1.1)], target.w * 0.6, 6, 16, 0, 1);

    for(let i = 0; i < 3; i++)
    {
        const kx = Math.floor(random.next() * target.w);
        const ky = Math.floor(random.next() * target.h);

        Pixels.dot(raster, target, kx, ky - 2, Colour.shade(colour, 0.78));
        Pixels.rect(raster, target, kx - 1, ky - 1, 3, 3, Colour.shade(colour, 0.7));
        Pixels.dot(raster, target, kx, ky, Colour.shade(colour, 0.45));
        Pixels.dot(raster, target, kx, ky + 2, Colour.shade(colour, 0.78));
    }
}

// `grain` is "even", "wavy", "flecked", "rugged" or "silky".
export function speciesPlanks(raster, target, random, colour, grain)
{
    const joints = [];
    let left = 0;

    Pixels.grit(raster, target, colour, random, 0.14);
    strokes(raster, target, random, [Colour.shade(colour, 0.78), Colour.shade(colour, 1.12)], target.w * 2, 5, 14, 0, 1);

    for(const width of lengths(target.w, 10, 14, random))
    {
        const board = Colour.shade(colour, 0.88 + random.next() * 0.24);
        let y = Math.floor(random.next() * target.h);

        joints.push(left);

        for(let row = 0; row < target.h; row++)
        {
            Pixels.dot(raster, target, left, row, Colour.shade(colour, 0.45));
            Pixels.dot(raster, target, left + 1, row, Colour.mix(board, Colour.shade(colour, 1.15), 0.5));
        }

        for(const length of lengths(target.h, Math.round(width * 2.5), width * 5, random))
        {
            Pixels.rect(raster, target, left + 1, y, width - 1, 1, Colour.shade(colour, 0.5));
            Pixels.dot(raster, target, left + 3, y + 2, "#1e1c1a");
            Pixels.dot(raster, target, left + width - 3, y + 2, "#1e1c1a");
            y = (y + length) % target.h;
        }

        left += width;
    }

    const isJoint = (x) => joints.some((joint) => (((x - joint) % target.w) + target.w) % target.w < 2);

    if(grain === "wavy")
    {
        for(let i = 0; i < target.w * 0.4; i++)
        {
            const base = Math.floor(random.next() * target.w);
            const phase = random.next() * Math.PI * 2;
            const from = Math.floor(random.next() * target.h);

            for(let y = from; y < from + 12 + random.next() * 20; y++)
            {
                const x = base + Math.round(Math.sin(2 * Math.PI * y / CUBE + phase));

                if(!isJoint(x)) { Pixels.dot(raster, target, x, y, Colour.shade(colour, 0.76)); }
            }
        }
    }

    if(grain === "flecked")
    {
        for(let i = 0; i < target.w * target.h * 0.03; i++)
        {
            const x = Math.floor(random.next() * target.w);
            const y = Math.floor(random.next() * target.h);

            if(!isJoint(x) && !isJoint(x + 1)) { Pixels.rect(raster, target, x, y, 2, 1, Colour.shade(colour, random.next() < 0.5 ? 0.72 : 1.2)); }
        }
    }

    if(grain === "rugged")
    {
        Pixels.speckle(raster, target, [Colour.shade(colour, 0.6), Colour.shade(colour, 1.25)], 0.06, random);

        for(let i = 0; i < target.w * 0.15; i++)
        {
            const x = Math.floor(random.next() * target.w);
            const y = Math.floor(random.next() * target.h);

            if(isJoint(x)) { continue; }

            for(let row = 0; row < 3 + random.next() * 5; row++) { Pixels.dot(raster, target, x, y + row, Colour.shade(colour, 0.5)); }
        }
    }

    if(grain === "silky")
    {
        for(let i = 0; i < target.w * 0.5; i++)
        {
            const x = Math.floor(random.next() * target.w);
            const y = Math.floor(random.next() * target.h);

            if(isJoint(x)) { continue; }

            for(let row = 0; row < 8 + random.next() * 12; row++) { Pixels.dot(raster, target, x, y + row, Colour.shade(colour, 1.1)); }
        }
    }
}

// Each cube face shows one log end: squared growth rings around the pith, a
// paler rim of sapwood, a check that splits in from the rim, and `rim` along
// every edge.
export function endGrain(raster, target, random, colour, rim)
{
    for(let top = 0; top < target.h; top += CUBE)
    {
        for(let left = 0; left < target.w; left += CUBE)
        {
            const cx = left + HALF - 0.5 + random.range(-0.5, 0.5);
            const cy = top + HALF - 0.5 + random.range(-0.5, 0.5);
            const phase = random.next() * Math.PI * 2;
            const spacing = 1.2 + random.next() * 0.5;
            const split = random.next() < 0.6 ? random.next() * Math.PI * 2 : null;

            for(let y = top; y < top + CUBE; y++)
            {
                for(let x = left; x < left + CUBE; x++)
                {
                    const angle = Math.atan2(y - cy, x - cx);
                    const reach = (Math.abs(x - cx) ** 4 + Math.abs(y - cy) ** 4) ** 0.25;
                    const distance = reach * (1 + Math.sin(angle * 3 + phase) * 0.05);
                    const isSplit = split !== null && Math.abs(Math.atan2(Math.sin(angle - split), Math.cos(angle - split))) < 0.14 && distance > 3.5 && distance < 6.8;
                    let shade = distance % spacing < 0.5 ? 0.8 : 1;

                    if(distance < 0.8) { shade = 0.55; }
                    if(distance > 5.8) { shade = 1.14; }
                    if(isSplit) { shade = 0.6; }

                    const texel = distance > 6.8 ? tone(rim, random, 0.2) : tone(Colour.shade(colour, shade), random, 0.06);

                    Pixels.dot(raster, target, x, y, texel);
                }
            }
        }
    }
}


/******************************************************************************/
/* ROOFS AND FOLIAGE                                                          */
/******************************************************************************/

export function slate(raster, target, random, colour = "#464c56")
{
    Pixels.fill(raster, target, Colour.shade(colour, 0.4));

    for(let y = 0; y < target.h; y += HALF)
    {
        const offset = (y / HALF) % 2 === 0 ? 0 : HALF / 2 + 2;

        for(let x = offset; x < offset + target.w; x += HALF)
        {
            const shade = Colour.shade(colour, 0.78 + random.next() * 0.36);

            for(let row = 0; row < HALF - 1; row++)
            {
                const factor = row < 2 ? 0.72 : row === HALF - 2 ? 1.12 : 1;

                for(let column = 0; column < HALF - 1; column++) { Pixels.dot(raster, target, x + column, y + row, tone(Colour.shade(shade, factor), random, 0.08)); }
            }
        }
    }
}

export function thatch(raster, target, random, colour = "#6a5a34")
{
    Pixels.grit(raster, target, Colour.shade(colour, 0.62), random, 0.2);
    strokes(raster, target, random, [Colour.shade(colour, 0.8), Colour.shade(colour, 1), Colour.shade(colour, 1.2), Colour.shade(colour, 0.9)], target.w * target.h * 0.09, 6, 14, 0, 1);

    for(let y = CUBE - 2; y < target.h; y += CUBE)
    {
        for(let x = 0; x < target.w; x++) { if(random.next() < 0.7) { Pixels.dot(raster, target, x, y, Colour.shade(colour, 0.45)); } }
    }
}

export function needles(raster, target, random, colour = "#2c3a26")
{
    Pixels.grit(raster, target, Colour.shade(colour, 0.8), random, 0.3);

    const tones = [Colour.shade(colour, 1.4), Colour.shade(colour, 1.15), Colour.shade(colour, 0.55)];

    strokes(raster, target, random, tones, target.w * target.h * 0.08, 2, 4, 1, 1);
    strokes(raster, target, random, tones, target.w * target.h * 0.08, 2, 4, -1, 1);
}

export function leaves(raster, target, random, colour = "#3a3f24")
{
    Pixels.grit(raster, target, Colour.shade(colour, 0.7), random, 0.3);

    for(let i = 0; i < target.w * target.h * 0.06; i++)
    {
        const x = Math.floor(random.next() * target.w);
        const y = Math.floor(random.next() * target.h);
        const leaf = Colour.shade(colour, 0.85 + random.next() * 0.6);

        Pixels.rect(raster, target, x, y, 2, 2, leaf);
        Pixels.dot(raster, target, x, y, Colour.shade(leaf, 1.2));
        Pixels.dot(raster, target, x + 1, y + 2, Colour.shade(leaf, 0.6));
    }
}

// Clusters of two to four berries over the leaves.
export function berryLeaves(raster, target, random, colour = "#3a3f24", berry = "#8a1c22")
{
    leaves(raster, target, random, colour);

    for(let i = 0; i < target.w * target.h * 0.006; i++)
    {
        const x = Math.floor(random.next() * target.w);
        const y = Math.floor(random.next() * target.h);

        for(const [dx, dy] of [[0, 0], [1, 1], [-1, 1], [0, 2]].slice(0, 2 + Math.floor(random.next() * 3)))
        {
            Pixels.dot(raster, target, x + dx, y + dy, tone(berry, random, 0.2));
        }

        Pixels.dot(raster, target, x, y, Colour.shade(berry, 1.5));
    }
}

// Fruit three texels across, lit at the top left, among the leaves.
export function fruitLeaves(raster, target, random, colour = "#3a3f24", fruit = "#9a2c22")
{
    leaves(raster, target, random, colour);

    for(let i = 0; i < target.w * target.h * 0.003; i++)
    {
        const x = Math.floor(random.next() * target.w);
        const y = Math.floor(random.next() * target.h);
        const tint = Colour.mix(fruit, "#8a8a2c", random.next() * 0.4);

        for(const [dx, dy] of [[1, 0], [0, 1], [1, 1], [2, 1], [1, 2]]) { Pixels.dot(raster, target, x + dx, y + dy, tint); }

        Pixels.dot(raster, target, x + 1, y + 2, Colour.shade(tint, 0.7));
        Pixels.dot(raster, target, x, y + 1, Colour.shade(tint, 1.35));
    }
}

// Dense, dark, glossy leaves of three lobes, with lighter veins.
export function ivy(raster, target, random, colour = "#24321c")
{
    Pixels.grit(raster, target, Colour.shade(colour, 0.6), random, 0.3);

    for(let i = 0; i < target.w * target.h * 0.09; i++)
    {
        const x = Math.floor(random.next() * target.w);
        const y = Math.floor(random.next() * target.h);
        const leaf = Colour.shade(colour, 0.85 + random.next() * 0.5);

        for(const [dx, dy] of [[0, 0], [2, 0], [1, 1], [0, 1], [2, 1], [1, 2]]) { Pixels.dot(raster, target, x + dx, y + dy, leaf); }

        Pixels.dot(raster, target, x + 1, y + 1, Colour.shade(leaf, 1.45));
    }
}

// Arching thorny canes over dark leaves, with a few blackberries.
export function bramble(raster, target, random, colour = "#2e3220", cane = "#3a2428")
{
    leaves(raster, target, random, colour);
    strokes(raster, target, random, [cane, Colour.shade(cane, 1.2)], target.w * 0.25, 3, 7, 1, 1);
    strokes(raster, target, random, [cane, Colour.shade(cane, 1.2)], target.w * 0.15, 3, 7, -1, 1);
    Pixels.speckle(raster, target, ["#1e1420", "#2a1a2c"], 0.012, random);
}

// Upright stalks, green below and dry above, with a few seed heads.
export function reeds(raster, target, random, colour = "#5e6236", dry = "#8a7a4a")
{
    Pixels.grit(raster, target, Colour.shade(colour, 0.5), random, 0.3);

    for(let x = 0; x < target.w; x++)
    {
        if(random.next() < 0.35) { continue; }

        const stalk = Colour.mix(colour, dry, random.next());

        for(let y = 0; y < target.h; y++) { Pixels.dot(raster, target, x, y, tone(Colour.mix(stalk, dry, (target.h - y) / target.h * 0.5), random, 0.12)); }
    }

    Pixels.speckle(raster, target, ["#4a3a22"], 0.006, random);
}

// Loose strands lying every way, paler and messier than thatch.
export function hay(raster, target, random, colour = "#a08a48")
{
    Pixels.grit(raster, target, Colour.shade(colour, 0.7), random, 0.2);

    const tones = [Colour.shade(colour, 0.85), colour, Colour.shade(colour, 1.18), Colour.shade(colour, 1.3)];

    strokes(raster, target, random, tones, target.w * target.h * 0.07, 3, 9, 1, 0);
    strokes(raster, target, random, tones, target.w * target.h * 0.01, 2, 4, 1, 1);
    strokes(raster, target, random, tones, target.w * target.h * 0.01, 2, 4, -1, 1);
}

/* TREE SPECIES ***************************************************************/

const BLOOMS =
{
    cluster: [[0, 0], [1, 0], [0, 1], [1, 1], [-1, 1], [0, 2]],
    puff: [[0, -1], [-1, 0], [0, 0], [1, 0], [0, 1]],
    spike: [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2], [1, 2], [0, 3], [1, 3]],
};

// Light that gets through the canopy, between the leaves.
function dapple(raster, target, random, colour, density)
{
    Pixels.speckle(raster, target, [Colour.mix(colour, "#b8b48c", 0.5), Colour.mix(colour, "#b8b48c", 0.3)], density, random);
}

// `bloom` is { colours, shape, density }, with shape a key of BLOOMS.
function blooms(raster, target, random, bloom)
{
    for(let i = 0; i < target.w * target.h * bloom.density; i++)
    {
        const x = Math.floor(random.next() * target.w);
        const y = Math.floor(random.next() * target.h);
        const colour = tone(pick(bloom.colours, random), random, 0.16);
        const shape = BLOOMS[bloom.shape];
        const count = bloom.shape === "cluster" ? 3 + Math.floor(random.next() * 4) : shape.length;

        for(const [dx, dy] of shape.slice(0, count)) { Pixels.dot(raster, target, x + dx, y + dy, Colour.shade(colour, (dx + dy) % 2 === 0 ? 1.15 : 0.85)); }
    }
}

// `style` is { density, length, droop, light, bloom }: leaves per texel, their
// length in texels, from 0 (any way) to 1 (hanging straight down), the
// density of dappled light, and the optional bloom.
export function sprays(raster, target, random, colour, style)
{
    Pixels.grit(raster, target, Colour.shade(colour, 0.5), random, 0.3);
    dapple(raster, target, random, colour, style.light);

    for(let i = 0; i < target.w * target.h * style.density; i++)
    {
        const x = random.next() * target.w;
        const y = random.next() * target.h;
        const across = random.range(-1, 1);
        const down = style.droop + (1 - style.droop) * random.range(-1, 1);
        const step = Math.max(Math.abs(across), Math.abs(down), 0.01);
        const length = style.length - 1 + Math.floor(random.next() * 3);
        const leaf = Colour.shade(colour, 0.8 + random.next() * 0.55);

        for(let j = 0; j < length; j++)
        {
            const isTip = j === length - 1;

            Pixels.dot(raster, target, x + j * across / step, y + j * down / step, isTip ? Colour.shade(leaf, 1.2) : leaf);
        }
    }

    if(style.bloom) { blooms(raster, target, random, style.bloom); }
}

// Long, jointed strands that hang straight down.
export function weeping(raster, target, random, colour)
{
    Pixels.grit(raster, target, Colour.shade(colour, 0.5), random, 0.3);
    dapple(raster, target, random, colour, 0.02);

    for(let i = 0; i < target.w * target.h * 0.07; i++)
    {
        const x = random.next() * target.w;
        const y = Math.floor(random.next() * target.h);
        const drift = random.range(-0.2, 0.2);
        const strand = Colour.shade(colour, 0.85 + random.next() * 0.5);

        for(let j = 0; j < 5 + random.next() * 6; j++) { Pixels.dot(raster, target, x + j * drift, y + j, j % 3 === 2 ? Colour.shade(strand, 0.75) : strand); }
    }
}

// Dense cords of tiny overlapping scales, lit on every other scale.
export function whipcord(raster, target, random, colour)
{
    Pixels.grit(raster, target, Colour.shade(colour, 0.55), random, 0.3);

    for(let i = 0; i < target.w * target.h * 0.12; i++)
    {
        const x = random.next() * target.w;
        const y = Math.floor(random.next() * target.h);
        const lean = random.next() < 0.5 ? -0.5 : 0.5;
        const cord = Colour.shade(colour, 0.85 + random.next() * 0.35);

        for(let j = 0; j < 3 + random.next() * 4; j++) { Pixels.dot(raster, target, x + j * lean, y + j, Colour.shade(cord, j % 2 === 0 ? 1.25 : 0.92)); }
    }
}


/******************************************************************************/
/* SMALL OBJECTS                                                              */
/******************************************************************************/

// Each wave repeats a whole number of times across the area, so the swell
// tiles.
function smooth(raster, target, random, colour, swell, spread)
{
    const waves = [0, 1].map(() => ({ across: 1 + Math.floor(random.next() * 2), down: 1 + Math.floor(random.next() * 2), phase: random.next() * Math.PI * 2 }));

    for(let y = 0; y < target.h; y++)
    {
        for(let x = 0; x < target.w; x++)
        {
            const wave = waves.reduce((sum, { across, down, phase }) => sum + Math.cos(2 * Math.PI * (across * x / target.w + down * y / target.h) + phase), 0) / waves.length;

            Pixels.dot(raster, target, x, y, tone(Colour.shade(colour, 1 + wave * swell), random, spread));
        }
    }
}

// A baked crust with pale scores across it and a dusting of flour.
export function bread(raster, target, random, colour = "#8a5a2a")
{
    smooth(raster, target, random, colour, 0.12, 0.08);
    strokes(raster, target, random, [Colour.shade(colour, 1.35)], target.w * 0.3, 3, 6, 1, 1);
    Pixels.speckle(raster, target, ["#c8b890"], 0.02, random);
}

// A waxed rind with a few small holes.
export function cheese(raster, target, random, colour = "#cdb872")
{
    smooth(raster, target, random, colour, 0.06, 0.04);
    Pixels.speckle(raster, target, [Colour.shade(colour, 0.7)], 0.01, random);
}

// Papery skins with fine lines from root to stalk.
export function onion(raster, target, random, colour = "#a8702a")
{
    smooth(raster, target, random, colour, 0.1, 0.06);
    strokes(raster, target, random, [Colour.shade(colour, 0.78), Colour.shade(colour, 1.2)], target.w * 0.8, 3, 8, 0, 1);
}

export function bottleGlass(raster, target, random, colour)
{
    smooth(raster, target, random, colour, 0.1, 0.03);
    strokes(raster, target, random, [Colour.shade(colour, 1.35), Colour.shade(colour, 1.2)], target.w * 0.25, 3, 8, 0, 1);
    Pixels.speckle(raster, target, [Colour.shade(colour, 1.9)], 0.006, random);
}

// Dark runs where the glaze pooled as it fired, and a few bright glints.
export function glaze(raster, target, random, colour)
{
    smooth(raster, target, random, colour, 0.08, 0.03);
    strokes(raster, target, random, [Colour.shade(colour, 0.82)], target.w * 0.3, 4, 12, 0, 1);
    strokes(raster, target, random, [Colour.shade(colour, 1.5)], target.w * 0.15, 2, 5, 0, 1);
}

// Fine polish lines, a soft shine and a few spots of tarnish.
export function polishedMetal(raster, target, random, colour, tarnish)
{
    smooth(raster, target, random, colour, 0.08, 0.04);
    strokes(raster, target, random, [Colour.shade(colour, 1.14)], target.h * 0.25, 4, 12, 1, 0);
    blots(raster, target, random, Colour.mix(colour, tarnish, 0.5), 3, 1, 2.5);
    Pixels.speckle(raster, target, [Colour.shade(colour, 1.6)], 0.005, random);
}

export function polishedWood(raster, target, random, colour)
{
    smooth(raster, target, random, colour, 0.06, 0.03);
    strokes(raster, target, random, [Colour.shade(colour, 0.8), Colour.shade(colour, 0.88)], target.w * 1.5, 8, 24, 1, 0);
    strokes(raster, target, random, [Colour.shade(colour, 1.15)], target.w * 0.3, 4, 10, 1, 0);
}

export function leather(raster, target, random, colour)
{
    smooth(raster, target, random, colour, 0.1, 0.06);
    Pixels.speckle(raster, target, [Colour.shade(colour, 0.78)], 0.04, random);
    strokes(raster, target, random, [Colour.shade(colour, 0.7)], target.w * 0.25, 2, 5, 1, 1);
    Pixels.speckle(raster, target, [Colour.shade(colour, 1.2)], 0.015, random);
}

export function parchment(raster, target, random, colour)
{
    smooth(raster, target, random, colour, 0.08, 0.04);
    blots(raster, target, random, Colour.shade(colour, 0.9), 5, 2, 6);
    Pixels.speckle(raster, target, [Colour.shade(colour, 0.7)], 0.01, random);
}

// A line of type on every third row, broken into words.
export function print(raster, target, random, colour, ink = "#5a4a3a")
{
    parchment(raster, target, random, colour);

    for(let y = 1; y < target.h; y += 3)
    {
        for(let x = 0; x < target.w;)
        {
            const word = 2 + Math.floor(random.next() * 5);

            for(let i = 0; i < word; i++) { Pixels.dot(raster, target, x + i, y, tone(ink, random, 0.2)); }

            x += word + 1 + Math.floor(random.next() * 3);
        }
    }
}

// Runs where the wax dripped.
export function wax(raster, target, random, colour)
{
    smooth(raster, target, random, colour, 0.05, 0.02);
    strokes(raster, target, random, [Colour.shade(colour, 0.92)], target.w * 0.2, 3, 8, 0, 1);
}

// Strands over and under in squares of four texels, each dark in the gap
// before it and lit along its first row.
export function wicker(raster, target, random, colour)
{
    const size = 4;

    for(let y = 0; y < target.h; y++)
    {
        for(let x = 0; x < target.w; x++)
        {
            const isAcross = (Math.floor(x / size) + Math.floor(y / size)) % 2 === 0;
            const step = isAcross ? y % size : x % size;
            const factor = step === 0 ? 0.62 : (step === 1 ? 1.15 : 1);

            Pixels.dot(raster, target, x, y, tone(Colour.shade(colour, factor), random, 0.1));
        }
    }
}


/******************************************************************************/
/* METAL, CLOTH AND LIGHT                                                     */
/******************************************************************************/

export function iron(raster, target, random, colour = "#2a2a2c")
{
    Pixels.grit(raster, target, colour, random, 0.24);
    blots(raster, target, random, "#3a2a22", 4, 2, 5);
    Pixels.speckle(raster, target, [Colour.shade(colour, 1.6)], 0.01, random);
}

// Worn steel in plates that overlap in bands a cube high, each lit along its
// top edge and dark at the seam below, with rivets along the top.
export function plateSteel(raster, target, random, colour = "#5e6166")
{
    steel(raster, target, random, colour);

    for(let y = 0; y < target.h; y++)
    {
        for(let x = 0; x < target.w; x++)
        {
            if(y % CUBE === CUBE - 1 || x % (CUBE * 2) === CUBE * 2 - 1) { Pixels.dot(raster, target, x, y, Colour.shade(colour, 0.45)); }
            else if(y % CUBE === 0) { Pixels.dot(raster, target, x, y, Colour.shade(colour, 1.22)); }
        }
    }

    for(let y = 2; y < target.h; y += CUBE)
    {
        for(let x = 3; x < target.w; x += 6)
        {
            Pixels.dot(raster, target, x, y, Colour.shade(colour, 1.5));
            Pixels.dot(raster, target, x, y + 1, Colour.shade(colour, 0.6));
        }
    }

    blots(raster, target, random, "#5a3a24", 5, 1, 2.5);
    Pixels.speckle(raster, target, ["#6a4428", "#3e3a36"], 0.012, random);
}

// Brass wheels with teeth around their rims, turning on steel axles, over
// the dark of the works behind them.
export function clockwork(raster, target, random, colour = "#9a7a34", axle = "#8a8e94")
{
    Pixels.grit(raster, target, "#2a2622", random, 0.2);

    for(let i = 0; i < 7; i++)
    {
        const [cx, cy] = [random.next() * target.w, random.next() * target.h];
        const radius = 4 + random.next() * 6;
        const teeth = Math.round(radius * 1.6);

        for(let y = Math.floor(-radius - 2); y <= radius + 2; y++)
        {
            for(let x = Math.floor(-radius - 2); x <= radius + 2; x++)
            {
                const distance = Math.hypot(x, y);
                const isTooth = distance <= radius + 1.2 && distance > radius - 0.2 && Math.cos(Math.atan2(y, x) * teeth) > 0.2;
                const isRim = distance <= radius && distance > radius - 1.4;
                const isSpoke = distance < radius - 1.4 && (Math.abs(x) < 0.8 || Math.abs(y) < 0.8);

                if(isTooth || isRim || isSpoke) { Pixels.dot(raster, target, cx + x, cy + y, tone(Colour.shade(colour, isTooth ? 0.85 : 1.1), random, 0.12)); }
            }
        }

        Pixels.rect(raster, target, cx - 1, cy - 1, 2, 2, axle);
        Pixels.dot(raster, target, cx - 1, cy - 1, Colour.shade(axle, 1.3));
    }
}

// Worn plate steel: grey, with fine scratches, a little rust and grime.
export function steel(raster, target, random, colour = "#5e6166")
{
    Pixels.grit(raster, target, colour, random, 0.12);
    strokes(raster, target, random, [Colour.shade(colour, 1.22), Colour.shade(colour, 1.1)], target.w * 0.4, 3, 9, 1, 0);
    blots(raster, target, random, "#4e3426", 3, 1, 2.5);
    Pixels.speckle(raster, target, [Colour.shade(colour, 0.7)], 0.02, random);
}

export function weave(raster, target, random, colour)
{
    for(let y = 0; y < target.h; y++)
    {
        for(let x = 0; x < target.w; x++) { Pixels.dot(raster, target, x, y, tone(Colour.shade(colour, (x + y) % 2 === 0 ? 1.06 : 0.9), random, 0.1)); }
    }

    strokes(raster, target, random, [Colour.shade(colour, 0.75)], target.h * 0.5, 6, 20, 1, 0);
}

export function banner(raster, target, random, colour)
{
    weave(raster, target, random, colour);

    for(let x = 0; x < target.w; x++)
    {
        const fold = 0.86 + 0.14 * Math.cos((x / HALF) * Math.PI);

        for(let y = 0; y < target.h; y++) { if(fold < 0.8 && random.next() < 0.6) { Pixels.dot(raster, target, x, y, Colour.shade(colour, fold)); } }
    }
}

// Coals: dark lumps with red and orange between them.
export function embers(raster, target, random)
{
    for(let y = 0; y < target.h; y++)
    {
        for(let x = 0; x < target.w; x++)
        {
            const heat = random.next();
            const colour = heat < 0.3 ? "#2a1610" : heat < 0.75 ? "#b8361a" : "#f08a2c";

            Pixels.dot(raster, target, x, y, tone(colour, random, 0.18));
        }
    }
}

export function glow(raster, target, random, colour = "#f0a848")
{
    for(let y = 0; y < target.h; y++)
    {
        for(let x = 0; x < target.w; x++)
        {
            const isLead = (x + y) % HALF === 0 || (x - y + target.w) % HALF === 0;

            Pixels.dot(raster, target, x, y, isLead ? "#3a2a1d" : tone(colour, random, 0.24));
        }
    }
}

// A texel's alpha is how much of what lies behind the pane it hides. A
// quarry cut by the texture's edge continues on the far edge, so its number
// wraps.
export function glass(raster, target, random, style)
{
    const quarries = new Map();
    const across = target.w / HALF;

    for(let y = 0; y < target.h; y++)
    {
        for(let x = 0; x < target.w; x++)
        {
            const isLead = style !== "clear" && ((x + y) % HALF === 0 || (x - y + target.w) % HALF === 0);
            const quarry = Math.floor((x + y) / HALF) % across + "," + Math.floor((x - y + target.w) / HALF) % across;

            if(!quarries.has(quarry)) { quarries.set(quarry, { colour: pick(STAINED, random), dirt: random.next() }); }

            Pixels.dot(raster, target, x, y, isLead ? LEAD : pane(style, quarries.get(quarry), y % CUBE / CUBE, random));
        }
    }
}

function pane(style, quarry, depth, random)
{
    if(style === "stained") { return withAlpha(tone(quarry.colour, random, 0.2), 200); }

    if(style === "grimy")
    {
        const dirt = Math.min(1, quarry.dirt * 0.5 + depth * depth * 0.6 + random.next() * 0.2);

        return withAlpha(tone(Colour.mix("#8a9a8a", "#4a4232", dirt), random, 0.1), Math.round(90 + dirt * 140));
    }

    if(random.next() < 0.04) { return withAlpha("#d8e4dc", 120); }

    return style === "clear" ? withAlpha(tone("#b0c0bc", random, 0.12), 40) : withAlpha(tone("#94aca0", random, 0.12), 70);
}

function withAlpha(colour, alpha)
{
    const [r, g, b] = Colour.rgb(colour);

    return [r, g, b, alpha];
}
