import * as Face from "../../content/art/face.js";
import * as Pixels from "../../content/art/pixels.js";
import * as Surfaces from "../../content/art/surfaces.js";
import * as assert from "node:assert/strict";
import { describe, it } from "node:test";
import { Random } from "../../js/util/random.js";
import { Raster } from "../../js/engine/raster.js";

const PAINTERS = ["cloth", "leather", "chain", "plate", "planks", "iron", "glow"];
const SURFACES = ["grass", "mud", "sand", "earth", "cobble", "stone", "rubble", "slab", "plaster", "knobbyBark", "strippedLog", "speciesPlanks", "slate", "thatch", "needles", "leaves", "weeping", "whipcord", "iron", "weave", "banner", "glow"];

function paintsOnlyInside(paint, label)
{
    const raster = new Raster(24, 24);

    paint(raster, Pixels.area(4, 6, 10, 8), new Random(3), "#808080");

    for(let y = 0; y < 24; y++)
    {
        for(let x = 0; x < 24; x++)
        {
            const isInside = x >= 4 && x < 14 && y >= 6 && y < 14;

            if(!isInside) { assert.equal(raster.get(x, y)[3], 0, label + " painted outside its area at " + x + ", " + y); }
        }
    }
}

describe("Pixels", () =>
{
    it("keeps every painter inside its area", () =>
    {
        for(const name of PAINTERS) { paintsOnlyInside(Pixels[name], name); }
    });

    it("paints the same texels for the same seed", () =>
    {
        const a = new Raster(16, 16);
        const b = new Raster(16, 16);

        Pixels.plate(a, Pixels.area(0, 0, 16, 16), new Random(9), "#808080");
        Pixels.plate(b, Pixels.area(0, 0, 16, 16), new Random(9), "#808080");

        assert.deepEqual(a.data, b.data);
    });

    it("cuts bands of rows from the top or the bottom", () =>
    {
        const target = Pixels.area(10, 20, 8, 30);

        assert.deepEqual(Pixels.rows(target, 0, 5), { x: 10, y: 20, w: 8, h: 5 });
        assert.deepEqual(Pixels.rows(target, -6, 6), { x: 10, y: 44, w: 8, h: 6 });
        assert.deepEqual(Pixels.rows(target, 25, 10), { x: 10, y: 45, w: 8, h: 5 });
    });
});

describe("Surfaces", () =>
{
    it("keeps every surface painter inside its area", () =>
    {
        for(const name of SURFACES) { paintsOnlyInside(Surfaces[name], name); }
    });

    it("paints every texel of a world texture opaque", () =>
    {
        for(const name of SURFACES)
        {
            const raster = new Raster(64, 64);

            Surfaces[name](raster, Pixels.area(0, 0, 64, 64), new Random(5), "#808080");

            for(let i = 3; i < raster.data.length; i += 4) { assert.equal(raster.data[i], 255, name + " left texel " + (i - 3) / 4 + " clear"); }
        }
    });

    it("paints a stone's mark only on the faces it names, and never over a joint", () =>
    {
        const stone = { colour: "#808080", cut: "#808080", chip: 0, marks: [{ kind: "flecks", colours: ["#ff0000"], density: 1, on: "cut" }] };
        const redOf = (painter) =>
        {
            const raster = new Raster(64, 64);
            const red = [];

            Surfaces[painter](raster, Pixels.area(0, 0, 64, 64), new Random(5), stone);

            for(let y = 0; y < 64; y++)
            {
                for(let x = 0; x < 64; x++) { if(raster.get(x, y)[0] === 255) { red.push([x, y]); } }
            }

            return red;
        };
        const slab = redOf("stoneSlab");

        assert.deepEqual(redOf("rawStone"), []);
        assert.ok(slab.length > 1000, "The slab shows " + slab.length + " flecks");
        assert.deepEqual(slab.filter(([x, y]) => x % 16 === 15 || y % 16 === 15), [], "A fleck lies on a joint between slabs");
    });
});

describe("Face", () =>
{
    it("leaves the top of a bald head as skin", () =>
    {
        const raster = new Raster(16, 16);

        Pixels.fill(raster, Pixels.area(0, 0, 16, 16), "#b49a84");
        Face.hair(raster, Pixels.area(0, 0, 16, 16), new Random(1), "top", "bald", "#000000");

        assert.deepEqual(raster.get(8, 8).slice(0, 3), [0xb4, 0x9a, 0x84]);
    });
});
