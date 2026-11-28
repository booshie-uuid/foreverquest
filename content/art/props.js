const FACES = ["front", "back", "left", "right", "top", "bottom"];

// Records a block in metres. `faces` is a world texture name for every face,
// or a map from face names to texture names with "all" as the fallback; a face
// mapped to null is left out. `builder.blocks` collects the records.
const CUBE = 1 / 3;

export function block(builder, size, at, faces, rotation = null)
{
    const nameOf = (face) => (typeof faces === "string" ? faces : faces[face] ?? faces.all ?? null);

    builder.blocks.push({ size, at, rotation, faces: Object.fromEntries(FACES.map((face) => [face, nameOf(face)])) });
}

function placed(builder, x, y, z, angle)
{
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const toWorld = (local) => [x + local[0] * cos + local[2] * sin, y + local[1], z - local[0] * sin + local[2] * cos];

    return (size, at, faces, rotation = null) =>
    {
        const turn = rotation ? [rotation[0], rotation[1] + angle, rotation[2]] : [0, angle, 0];

        block(builder, size, toWorld(at), faces, turn);
    };
}


/******************************************************************************/
/* BUILDINGS                                                                  */
/******************************************************************************/

export function house(builder, x, y, z, angle, style)
{
    const put = placed(builder, x, y, z, angle);
    const { width, depth } = style;
    const ground = 2.2;
    const upper = 2.0;
    const jetty = 0.3;
    const upperWidth = width + jetty * 2;
    const upperDepth = depth + jetty * 2;
    const lights = [];

    put([width + 0.3, 0.8, depth + 0.3], [0, 0.1, 0], "stoneBricks");
    put([width, ground, depth], [0, 0.5 + ground / 2, 0], "plaster");
    put([upperWidth, upper, upperDepth], [0, 0.5 + ground + upper / 2 + 0.1, 0], "plaster");
    put([upperWidth + 0.1, 0.2, upperDepth + 0.1], [0, 0.5 + ground + 0.1, 0], "oakStripped");

    frame(put, width, depth, 0.5, ground, true);
    frame(put, upperWidth, upperDepth, 0.6 + ground, upper, false);

    put([0.9, 1.7, 0.12], [width * 0.18, 0.5 + 0.85, depth / 2 + 0.02], { front: "oakPlanks", all: "oakStripped" });
    put([1.3, 0.2, 0.6], [width * 0.18, 0.4, depth / 2 + 0.3], "stoneBricks");

    for(const [wx, level, isLit] of [[-width * 0.25, 0, true], [-width * 0.25, 1, style.isLit], [width * 0.25, 1, false]])
    {
        const wy = 0.5 + (level === 0 ? 1.3 : ground + 1.2);
        const wz = (level === 0 ? depth : upperDepth) / 2 - 0.12;

        put([0.7, 0.7, 0.06], [wx, wy, wz], isLit ? "glow" : "iron");
        put([0.36, 0.76, 0.08], [wx - 0.58, wy, wz + 0.21], "oakPlanks", [0, 0.5, 0]);
        put([0.36, 0.76, 0.08], [wx + 0.58, wy, wz + 0.21], "oakPlanks", [0, -0.5, 0]);

        if(isLit && level === 0) { lights.push(local(x, y, z, angle, [wx, wy, wz + 0.8])); }
    }

    stepRoof(put, upperWidth + 0.6, upperDepth + 1.0, 0.5 + ground + upper + 0.1, style.roof, "plaster", 0.33);
    put([0.6, 3.2, 0.6], [width * 0.3, 0.5 + ground + upper + 1.2, -depth * 0.15], "stoneBricks");

    if(style.sign)
    {
        put([1.0, 0.08, 0.08], [width / 2 - 0.2, 0.5 + 2.0, depth / 2 + 0.55], "iron");
        put([0.7, 0.5, 0.06], [width / 2 - 0.1, 0.5 + 1.65, depth / 2 + 0.9], { front: "banner", all: "oakPlanks" });
    }

    return {
        collider: { x, z, halfWidth: upperWidth / 2 + 0.2, halfDepth: upperDepth / 2 + 0.2, angle },
        lights,
        rooms: [{ size: [width - 0.4, 2.0, depth - 0.4], at: [0, 1.6, 0] }],
        doors: [{ size: [1.0, 2.0, 0.8], at: [width * 0.18, 1.6, depth / 2] }],
    };
}

function frame(put, width, depth, base, height, hasBraces)
{
    const postCount = Math.max(2, Math.round(width / 1.2));

    for(let i = 0; i <= postCount; i++)
    {
        const px = -width / 2 + (i / postCount) * width;

        put([0.18, height, 0.18], [px, base + height / 2, depth / 2 + 0.02], "oakStripped");
        put([0.18, height, 0.18], [px, base + height / 2, -depth / 2 - 0.02], "oakStripped");
    }

    for(const side of [1, -1])
    {
        put([0.18, height, 0.18], [side * (width / 2 + 0.02), base + height / 2, 0], "oakStripped");
        put([width + 0.1, 0.16, 0.2], [0, base + height - 0.08, side * (depth / 2 + 0.03)], "oakStripped");
    }

    if(!hasBraces) { return; }

    put([0.14, height * 0.95, 0.12], [-width / 2 + 0.55, base + height / 2, depth / 2 + 0.05], "oakStripped", [0, 0, 0.55]);
    put([0.14, height * 0.95, 0.12], [width / 2 - 0.55, base + height / 2, depth / 2 + 0.05], "oakStripped", [0, 0, -0.55]);
}

function stepRoof(put, width, depth, base, roof, gable, inset, centre = 0)
{
    for(let step = 0; ; step++)
    {
        const slabDepth = depth - step * inset * 2;

        if(slabDepth <= 0.3) { break; }

        put([width, 0.25, slabDepth], [0, base + step * 0.25 + 0.125, centre], roof);

        if(gable && slabDepth - 1.0 > 0.2) { put([width - 0.8, 0.25, slabDepth - 1.0], [0, base + step * 0.25 + 0.125, centre], gable); }
    }
}

// Fills the cubes between two corners, counted in cubes from the prop's origin.
function cubes(put, from, to, faces)
{
    put(to.map((value, i) => (value - from[i]) * CUBE), from.map((value, i) => ((value + to[i]) / 2) * CUBE), faces);
}

function local(x, y, z, angle, point)
{
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);

    return [x + point[0] * cos + point[2] * sin, y + point[1], z - point[0] * sin + point[2] * cos];
}

export function cottage(builder, x, y, z, angle)
{
    const put = placed(builder, x, y, z, angle);

    put([4.4, 0.6, 3.6], [0, 0.0, 0], "darkStone");
    put([4.2, 2.2, 3.4], [0, 1.4, 0], "stoneBricks");
    put([0.9, 1.6, 0.1], [0.8, 1.1, 1.72], { front: "ironbarkPlanks", all: "oakStripped" });
    put([0.6, 0.6, 0.06], [-1.1, 1.5, 1.6], "glow");
    stepRoof(put, 5.0, 4.6, 2.5, "thatch", "stoneBricks", 0.38);

    return {
        collider: { x, z, halfWidth: 2.5, halfDepth: 2.1, angle },
        lights: [local(x, y, z, angle, [-1.1, 1.5, 2.4])],
        rooms: [{ size: [3.8, 2.0, 3.0], at: [0, 1.4, 0] }],
        doors: [{ size: [1.0, 2.0, 0.8], at: [0.8, 1.4, 1.7] }],
    };
}

export function chapel(builder, x, y, z, angle)
{
    const put = placed(builder, x, y, z, angle);

    put([6.4, 0.8, 13.0], [0, 0.1, -1.8], "darkStone");
    put([6, 4.6, 11], [0, 2.8, -1], "darkStone");
    put([6, 4.6, 1.6], [0, 2.8, -7.3], "darkStone");

    for(const side of [1, -1])
    {
        put([0.3, 5, 0.6], [side * 3.1, 2.6, -6.5], "stoneBricks");

        for(const wz of [-5, -2.5, 0, 2.5])
        {
            put([0.08, 1.8, 0.6], [side * 2.9, 2.8, wz], "stainedGlass");
            put([0.3, 5, 0.6], [side * 3.1, 2.6, wz + 1.25], "stoneBricks");
        }
    }

    put([1.4, 2.6, 0.12], [0, 1.8, 4.52], { front: "ironbarkPlanks", all: "oakStripped" });
    put([2.0, 0.4, 0.4], [0, 3.3, 4.55], "stoneBricks");
    stepRoof(put, 7.0, 13.4, 5.1, "slate", "darkStone", 0.26, -1.8);
    put([2.4, 4.2, 2.4], [0, 7.4, 3.0], "darkStone");
    put([0.6, 0.9, 0.06], [0, 8.2, 4.22], "iron");

    let spireBase = 29;

    for(const [half, tall] of [[5, 1], [4, 2], [3, 2], [2, 3], [1, 3]])
    {
        cubes(put, [-half, spireBase, 9 - half], [half, spireBase + tall, 9 + half], "slate");
        spireBase += tall;
    }

    return {
        collider: { x, z, halfWidth: 3.3, halfDepth: 4.8, angle },
        lights: [local(x, y, z, angle, [0, 2.2, 5.4])],
        rooms: [{ size: [5.4, 4.0, 10.4], at: [0, 2.6, -1] }, { size: [5.4, 3.0, 1.0], at: [0, 2.1, -7.3] }, { size: [1.0, 2.4, 0.8], at: [CUBE / 2, 1.8, -6.5] }],
        doors: [{ size: [1.4, 2.6, 0.8], at: [0, 1.9, 4.5] }],
        objects: [{ object: "lockedDoor", at: [CUBE / 2, 2 * CUBE, -6.5], angle: 0 }],
    };
}


/******************************************************************************/
/* VILLAGE PROPS                                                              */
/******************************************************************************/

export function well(builder, x, y, z)
{
    const put = placed(builder, x, y, z, 0);

    for(let i = 0; i < 8; i++)
    {
        const angle = (i / 8) * Math.PI * 2;

        put([0.7, 0.8, 0.35], [Math.cos(angle) * 0.85, 0.4, Math.sin(angle) * 0.85], "stoneBricks", [0, -angle + Math.PI / 2, 0]);
    }

    put([1.5, 0.1, 1.5], [0, 0.3, 0], "mud");

    for(const side of [1, -1]) { put([0.16, 2.0, 0.16], [side * 0.95, 1.0, 0], "oakStripped"); }

    put([2.1, 0.12, 0.14], [0, 1.9, 0], "oakStripped");
    put([0.3, 0.3, 0.3], [0, 1.4, 0], "oakPlanks");
    stepRoof(put, 2.4, 1.8, 2.0, "slate", null, 0.3);

    return { x, z, radius: 1.2 };
}

export function lampPost(builder, x, y, z, angle)
{
    const put = placed(builder, x, y, z, angle);

    put([0.18, 2.8, 0.18], [0, 1.4, 0], "oakStripped");
    put([0.7, 0.12, 0.12], [0.3, 2.7, 0], "oakStripped");
    put([0.28, 0.36, 0.28], [0.55, 2.45, 0], "glow");
    put([0.36, 0.08, 0.36], [0.55, 2.66, 0], "iron");

    return { collider: { x, z, radius: 0.25 }, light: local(x, y, z, angle, [0.55, 2.3, 0]) };
}

export function barrel(builder, x, y, z, angle)
{
    const put = placed(builder, x, y, z, angle);

    put([0.6, 0.85, 0.6], [0, 0.425, 0], { top: "ironbarkPlanks", all: "oakPlanks" });

    for(const band of [0.15, 0.7]) { put([0.64, 0.06, 0.64], [0, band, 0], "iron"); }

    return { x, z, radius: 0.42 };
}

export function crate(builder, x, y, z, size, angle)
{
    const put = placed(builder, x, y, z, angle);

    put([size, size, size], [0, size / 2, 0], "ironbarkPlanks");
    put([size + 0.04, 0.08, size + 0.04], [0, size - 0.04, 0], "oakStripped");

    return { x, z, radius: size * 0.7 };
}

export function sacks(builder, x, y, z, angle)
{
    const put = placed(builder, x, y, z, angle);

    put([0.5, 0.6, 0.4], [0, 0.3, 0], "sacking", [0, 0, 0.1]);
    put([0.5, 0.55, 0.4], [0.45, 0.27, 0.1], "sacking", [0, 0.4, -0.08]);
    put([0.5, 0.4, 0.4], [0.2, 0.75, 0.05], "sacking", [0, 0.2, 1.4]);

    return { x, z, radius: 0.6 };
}

// Built in whole cubes from its origin, which the bake places on a cube corner.
export function cart(builder, x, y, z, angle)
{
    const put = placed(builder, x, y, z, angle);
    const fill = (from, to, faces) => cubes(put, from, to, faces);

    fill([-3, 2, -2], [3, 3, 2], "oakPlanks");
    fill([-3, 3, -2], [3, 4, -1], "oakPlanks");
    fill([-3, 3, 1], [3, 4, 2], "oakPlanks");
    fill([-3, 3, -1], [-2, 4, 1], "oakPlanks");

    for(const [near, far] of [[-3, -2], [2, 3]])
    {
        for(const middle of [-2, 1])
        {
            fill([middle, 0, near], [middle + 1, 3, far], "oakStripped");
            fill([middle - 1, 1, near], [middle + 2, 2, far], "oakStripped");
            fill([middle, 1, near], [middle + 1, 2, far], "iron");
        }
    }

    for(const [near, far] of [[-2, -1], [1, 2]])
    {
        fill([3, 2, near], [6, 3, far], "oakStripped");
        fill([6, 1, near], [8, 2, far], "oakStripped");
    }

    fill([-2, 3, -1], [-1, 4, 0], "sacking");
    fill([0, 3, 0], [2, 4, 1], "sacking");

    return { collider: { x, z, halfWidth: 1.4, halfDepth: 1.0, angle } };
}

// An opening 4 cubes wide and 7 tall through a wall 2 cubes deep, with a
// lintel deep enough to hide a raised portcullis.
export function archway(builder, x, y, z, angle)
{
    const put = placed(builder, x, y, z, angle);

    cubes(put, [-5, 0, -1], [-2, 14, 1], "stoneBricks");
    cubes(put, [2, 0, -1], [5, 14, 1], "stoneBricks");
    cubes(put, [-2, 7, -1], [2, 14, 1], "stoneBricks");
    cubes(put, [-6, 14, -2], [6, 15, 2], "darkStone");

    return { collider: { x, z, halfWidth: 1.7, halfDepth: 0.4, angle } };
}

// A tower 10 cubes tall, with a stair of 9 steps down its +z side.
export function landing(builder, x, y, z, angle)
{
    const put = placed(builder, x, y, z, angle);

    cubes(put, [-3, 0, -3], [3, 10, 3], "stoneBricks");

    for(let step = 0; step < 9; step++) { cubes(put, [1, 0, 3 + step], [3, 9 - step, 4 + step], "stoneBricks"); }

    return { collider: { x, z, halfWidth: 1, halfDepth: 2.5, angle } };
}

// A stone deck 6 metres wide and 14 long along z, with parapets, its top at
// the placement's height, on piers down to a riverbed.
export function bridge(builder, x, y, z, angle)
{
    const put = placed(builder, x, y, z, angle);

    cubes(put, [-9, -1, -21], [9, 0, 21], "stoneBricks");

    for(const side of [-9, 8]) { cubes(put, [side, 0, -21], [side + 1, 2, 21], "stoneBricks"); }
    for(const pier of [-11, 0, 11]) { cubes(put, [-8, -9, pier - 1], [8, -1, pier + 1], "stoneBricks"); }

    return { collider: { x, z, halfWidth: 3, halfDepth: 7, angle } };
}

// A stone wall 2 cubes thick and 12 tall with battlements, along straight
// lines between points in metres, each column standing on the ground under it.
export function wall(builder, points, heightAt)
{
    const colliders = [];

    for(let i = 0; i < points.length - 1; i++)
    {
        const [ax, az] = points[i].map((metres) => Math.round(metres / CUBE));
        const [bx, bz] = points[i + 1].map((metres) => Math.round(metres / CUBE));
        const steps = Math.max(Math.abs(bx - ax), Math.abs(bz - az));
        const isAlongX = Math.abs(bx - ax) >= Math.abs(bz - az);

        for(let step = 0; step <= steps; step++)
        {
            const x = Math.round(ax + ((bx - ax) * step) / steps);
            const z = Math.round(az + ((bz - az) * step) / steps);
            const ground = Math.round(heightAt((x + 0.5) * CUBE, (z + 0.5) * CUBE) / CUBE);
            const height = step % 4 < 2 ? 13 : 12;
            const size = isAlongX ? [CUBE, height * CUBE, 2 * CUBE] : [2 * CUBE, height * CUBE, CUBE];

            block(builder, size, [(x + 0.5) * CUBE, (ground + height / 2 - 1) * CUBE, (z + 0.5) * CUBE], "stoneBricks");
        }

        colliders.push({ x: (ax + bx) / 2 * CUBE, z: (az + bz) / 2 * CUBE, radius: 0.5 });
    }

    return colliders;
}

export function fence(builder, points, heightAt)
{
    const colliders = [];

    for(let i = 0; i < points.length - 1; i++)
    {
        const [ax, az] = points[i];
        const [bx, bz] = points[i + 1];
        const length = Math.hypot(bx - ax, bz - az);
        const posts = Math.max(1, Math.round(length / 1.4));
        const angle = Math.atan2(bx - ax, bz - az);

        for(let j = 0; j <= posts; j++)
        {
            const px = ax + (bx - ax) * (j / posts);
            const pz = az + (bz - az) * (j / posts);

            block(builder, [0.14, 1.0, 0.14], [px, heightAt(px, pz) + 0.45, pz], "oakStripped", [0, 0, (j % 3 - 1) * 0.06]);
            colliders.push({ x: px, z: pz, radius: 0.3 });
        }

        for(let j = 0; j < posts; j++)
        {
            const mx = ax + (bx - ax) * ((j + 0.5) / posts);
            const mz = az + (bz - az) * ((j + 0.5) / posts);
            const my = heightAt(mx, mz);
            const isBroken = (i + j) % 5 === 3;

            block(builder, [0.08, 0.08, length / posts], [mx, my + 0.72, mz], "oakStripped", [0, angle, 0]);
            block(builder, [0.08, 0.08, length / posts], [mx, my + (isBroken ? 0.1 : 0.35), mz], "oakStripped", [isBroken ? 0.4 : 0, angle, 0]);
        }
    }

    return colliders;
}

export function stocks(builder, x, y, z, angle)
{
    const put = placed(builder, x, y, z, angle);

    put([1.8, 0.25, 0.8], [0, 0.12, 0], "ironbarkPlanks");

    for(const side of [1, -1]) { put([0.16, 1.3, 0.16], [side * 0.7, 0.85, 0], "oakStripped"); }

    put([1.6, 0.3, 0.16], [0, 1.1, 0], { front: "ironbarkPlanks", all: "oakStripped" });

    return { collider: { x, z, halfWidth: 0.95, halfDepth: 0.5, angle } };
}

export function signpost(builder, x, y, z, angle)
{
    const put = placed(builder, x, y, z, angle);

    put([0.14, 2.2, 0.14], [0, 1.1, 0], "oakStripped");
    put([0.9, 0.2, 0.05], [0.35, 1.9, 0], "ironbarkPlanks", [0, 0, 0.05]);
    put([0.8, 0.2, 0.05], [-0.3, 1.6, 0.05], "ironbarkPlanks", [0, 1.4, -0.05]);

    return { x, z, radius: 0.2 };
}

export function gibbet(builder, x, y, z, angle)
{
    const put = placed(builder, x, y, z, angle);

    put([0.24, 3.4, 0.24], [0, 1.7, 0], "oakStripped");
    put([1.5, 0.2, 0.2], [0.65, 3.3, 0], "oakStripped");
    put([0.12, 0.9, 0.12], [0.3, 2.9, 0], "oakStripped", [0, 0, 0.8]);
    put([0.03, 0.5, 0.03], [1.2, 3.0, 0], "iron");

    for(const [dx, dz] of [[-0.25, -0.25], [0.25, -0.25], [-0.25, 0.25], [0.25, 0.25]]) { put([0.04, 0.9, 0.04], [1.2 + dx, 2.3, dz], "iron"); }

    put([0.56, 0.04, 0.56], [1.2, 1.85, 0], "iron");
    put([0.56, 0.04, 0.56], [1.2, 2.75, 0], "iron");

    return { x, z, radius: 0.3 };
}


/******************************************************************************/
/* GRAVES AND NATURE                                                          */
/******************************************************************************/

export function grave(builder, x, y, z, angle, random)
{
    const put = placed(builder, x, y, z, angle);
    const lean = random.range(-0.12, 0.12);

    put([0.6, 0.06, 1.1], [0, 0.03, 0.75], "mud");

    if(random.chance(0.25))
    {
        put([0.14, 1.2, 0.14], [0, 0.6, 0], "stoneSlab", [lean, 0, lean]);
        put([0.6, 0.14, 0.14], [0, 0.85, 0], "stoneSlab", [lean, 0, lean]);
    }
    else
    {
        put([0.55, 0.7, 0.14], [0, 0.35, 0], "stoneSlab", [lean, 0, lean * 0.6]);
        put([0.37, 0.12, 0.14], [0, 0.76, 0], "stoneSlab", [lean, 0, lean * 0.6]);
    }

    return { x, z, radius: 0.35 };
}

export function deadTree(builder, x, y, z, scale, random)
{
    const put = placed(builder, x, y, z, random.range(0, Math.PI));
    const height = 2.8 * scale;

    put([0.4 * scale, height, 0.4 * scale], [0, height / 2, 0], "oakBark");

    for(let i = 0; i < 4; i++)
    {
        const length = random.range(0.8, 1.4) * scale;
        const turn = random.range(0, Math.PI * 2);
        const tilt = random.range(0.5, 1.0);
        const base = height * random.range(0.5, 0.95);

        put([0.16 * scale, length, 0.16 * scale], [Math.sin(turn) * Math.sin(tilt) * length / 2, base + Math.cos(tilt) * length / 2, Math.cos(turn) * Math.sin(tilt) * length / 2], "oakBark", [tilt, turn, 0]);
    }

    return { x, z, radius: 0.35 * scale };
}

export function pine(builder, x, y, z, scale, random, foliage = "needles", bark = "oakBark")
{
    const put = placed(builder, x, y, z, random.range(0, Math.PI / 2));
    const trunk = 1.0 * scale;

    put([0.35 * scale, trunk + 0.4, 0.35 * scale], [0, (trunk + 0.4) / 2 - 0.2, 0], bark);

    for(let tier = 0; tier < 5; tier++)
    {
        const width = (2.4 - tier * 0.42) * scale;

        put([width, 0.7 * scale, width], [0, trunk + tier * 0.62 * scale + 0.35 * scale, 0], foliage);
    }

    put([0.3 * scale, 0.6 * scale, 0.3 * scale], [0, trunk + 3.35 * scale, 0], foliage);

    return { x, z, radius: 0.35 * scale };
}

export function oak(builder, x, y, z, scale, random, foliage = "oakLeaves", bark = "oakBark")
{
    const put = placed(builder, x, y, z, random.range(0, Math.PI / 2));
    const trunk = 2.0 * scale;

    put([0.5 * scale, trunk, 0.5 * scale], [0, trunk / 2, 0], bark);
    put([2.6 * scale, 1.6 * scale, 2.6 * scale], [0, trunk + 0.6 * scale, 0], foliage);

    for(let i = 0; i < 4; i++)
    {
        const size = random.range(1.0, 1.5) * scale;

        put([size, size * 0.8, size], [random.range(-1, 1) * scale, trunk + random.range(0.2, 1.4) * scale, random.range(-1, 1) * scale], foliage);
    }

    return { x, z, radius: 0.4 * scale };
}

export function rock(builder, x, y, z, scale, random)
{
    block(builder, [scale * random.range(0.8, 1.3), scale * random.range(0.4, 0.8), scale * random.range(0.8, 1.2)], [x, y + scale * 0.2, z], random.chance(0.5) ? "stoneBricks" : "darkStone", [random.range(-0.15, 0.15), random.range(0, 3), random.range(-0.15, 0.15)]);

    return { x, z, radius: scale * 0.65 };
}

export function bush(builder, x, y, z, scale, random, foliage = "oakLeaves")
{
    block(builder, [0.9 * scale, 0.6 * scale, 0.8 * scale], [x, y + 0.3 * scale, z], foliage, [0, random.range(0, 3), 0]);
    block(builder, [0.6 * scale, 0.5 * scale, 0.6 * scale], [x + 0.35 * scale, y + 0.45 * scale, z + 0.2 * scale], foliage, [0, random.range(0, 3), 0]);
}

export function bramble(builder, x, y, z, random)
{
    for(let i = 0; i < 4; i++)
    {
        const width = random.range(0.6, 1.0);

        block(builder, [width, random.range(0.3, 0.6), width * random.range(0.6, 1)], [x + random.range(-0.6, 0.6), y + 0.2, z + random.range(-0.5, 0.5)], "bramble", [0, random.range(0, 3), 0]);
    }
}

// Stands against a wall behind it, along -z.
export function ivy(builder, x, y, z)
{
    block(builder, [1.4, 1.4, 1 / 3], [x, y + 0.7, z - 1 / 6], "ivy");
    block(builder, [0.7, 0.35, 1 / 3], [x - 0.35, y + 1.55, z - 1 / 6], "ivy");
    block(builder, [0.35, 0.7, 1 / 3], [x + 0.5, y + 1.7, z - 1 / 6], "ivy");
}

// Each layer is a cross of two boxes, so its corners fall away; whole even
// widths keep every layer on whole cubes.
export function haystack(builder, x, y, z)
{
    const CUBE = 1 / 3;
    const layers = [[6, 6, 2], [6, 4, 2], [4, 4, 1], [4, 2, 1], [2, 2, 1]];
    let bottom = 0;

    for(const [wide, narrow, up] of layers)
    {
        const height = up * CUBE;

        block(builder, [wide * CUBE, height, narrow * CUBE], [x, y + bottom + height / 2, z], "hay");
        block(builder, [narrow * CUBE, height, wide * CUBE], [x, y + bottom + height / 2, z], "hay");
        bottom += height;
    }

    return { x, z, radius: 1.0 };
}

export function weeds(builder, x, y, z, random)
{
    for(let i = 0; i < 3; i++)
    {
        block(builder, [0.05, random.range(0.2, 0.45), 0.05], [x + random.range(-0.2, 0.2), y + 0.15, z + random.range(-0.2, 0.2)], random.chance(0.5) ? "grass" : "moss", [random.range(-0.3, 0.3), 0, random.range(-0.3, 0.3)]);
    }
}
