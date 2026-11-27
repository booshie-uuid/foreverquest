import * as Blocks from "../../tools/bake/blocks.js";
import * as Catalogue from "../../tools/bake/catalogue.js";
import * as Constructs from "../../tools/bake/constructs.js";
import * as Models from "../../tools/bake/models.js";
import * as Objects from "../../tools/bake/objects.js";
import * as Props from "../../tools/bake/props.js";
import * as Showcase from "../../tools/bake/showcase.js";
import * as WorldTextures from "../../tools/bake/world-textures.js";
import * as Zones from "../../tools/bake/zones.js";
import * as assert from "node:assert/strict";
import * as fs from "node:fs";
import * as path from "node:path";
import { describe, it } from "node:test";

const FOLDER = path.resolve(import.meta.dirname, "..", "..", "content", "zones", "kitfield");
const context = {};

for(const baker of [WorldTextures, Blocks, Models, Props, Objects, Catalogue, Constructs]) { await baker.bake([], context); }

const SHOWCASE = { pack: "hearthmere", x: -14, z: -14 };

function named(props)
{
    return props.map((prop) => prop.prefab ?? prop.object);
}

describe("Showcase", () =>
{
    it("places a room, then a sample of each of the pack's blocks inside it and a sample wall outside, each object in the room and in the open, a hanging object only in the room, from its ceiling, and one variant of each prefab in the open", () =>
    {
        const problems = [];
        const shown = Showcase.expand(SHOWCASE, context, "Zone", problems);
        const blocks = Object.keys(context.catalogue.blocks).filter((id) => context.catalogue.blocks[id].pack === "hearthmere");
        const pieces = Object.keys(context.catalogue.pieces).filter((id) => context.catalogue.pieces[id].pack === "hearthmere");
        const count = (name) => named(shown.props).filter((each) => each === name).length;

        assert.deepEqual(problems, []);
        assert.equal(shown.props[0].prefab, "showcase.room");
        assert.ok(blocks.length > 0 && pieces.length > 0, "The Hearthmere pack is empty");
        assert.deepEqual(blocks.filter((id) => count("showcase.small." + id) !== 1 || count("showcase." + id) !== 1), []);
        assert.deepEqual(pieces.filter((id) => context.objects[id] && count(id) !== (context.objects[id].hangs ? 1 : 2)), []);
        assert.deepEqual(shown.props.filter((prop) => context.objects[prop.object]?.hangs && prop.on !== "ceiling"), []);
        assert.deepEqual([...new Set(pieces.filter((id) => !context.objects[id]).map((id) => id.split(".")[0]))].filter((base) => named(shown.props).filter((name) => name.split(".")[0] === base).length !== 1), []);
        assert.equal(count("candelabra"), 4);
    });

    it("shows a piece once the catalogue puts it in the pack, without placing it by hand", () =>
    {
        const added = { ...context, catalogue: { ...context.catalogue, pieces: { ...context.catalogue.pieces, cart: { type: "storage", pack: "hearthmere" } } } };
        const shown = Showcase.expand(SHOWCASE, added, "Zone", []);

        assert.ok(named(shown.props).includes("cart"));
        assert.ok(!named(Showcase.expand(SHOWCASE, context, "Zone", []).props).includes("cart"));
    });

    it("keeps an object's hangs through the bake, and refuses one that is not true", () =>
    {
        const problems = [];
        const blocks = new Map(context.blocks.map((block) => [block.id, block]));
        const data = JSON.parse(fs.readFileSync(path.join(FOLDER, "..", "..", "objects", "onionString.json"), "utf8"));

        assert.equal(Objects.bakeData("onionString", data, blocks, "Object", problems).hangs, true);
        assert.equal(Objects.bakeData("onionString", { ...data, hangs: "yes" }, blocks, "Object", problems), null);
        assert.deepEqual(problems, ["Object needs hangs to be true, or left out"]);
    });

    it("stands a hanging object on the ground where no ceiling is above it", async () =>
    {
        const problems = [];
        const zone = JSON.parse(fs.readFileSync(path.join(FOLDER, "zone.json"), "utf8"));
        const open = { ...zone, props: [{ object: "onionString", x: 18, z: 18, on: "ceiling", angle: 0 }] };
        const baked = await Zones.bakeZone(open, FOLDER, await Zones.loadPeople(), context, "Zone", problems);

        assert.deepEqual(problems, []);
        assert.equal(baked.index.objects.find((entry) => entry.prop === 0).y, 0);
    });

    it("reports an unknown pack", () =>
    {
        const problems = [];

        assert.deepEqual(Showcase.expand({ pack: "nowhere", x: 0, z: 0 }, context, "Zone", problems).props, []);
        assert.deepEqual(problems, ["Zone shows an unknown pack: nowhere"]);
    });

    it("bakes the Hearthmere Test Field with every object of the room inside its walls, under its roof, and each hanging object up against the ceiling", async () =>
    {
        const problems = [];
        const zone = JSON.parse(fs.readFileSync(path.join(FOLDER, "zone.json"), "utf8"));
        const baked = await Zones.bakeZone(zone, FOLDER, await Zones.loadPeople(), context, "Zone", problems);
        const room = baked.index.objects.find((entry) => entry.name === "showcase.room").box;
        const outside = Showcase.expand(zone.showcase, context, "Zone", []).props.findIndex((prop) => /^showcase\.(?!small\.|room$)/.test(prop.prefab ?? ""));
        const own = zone.props.length;
        const inRoom = baked.index.objects.filter((entry) => entry.object && entry.prop >= own && entry.prop < own + outside);
        const isInside = (box) => box[0] > room[0] && box[2] > room[2] && box[3] < room[3] && box[5] < room[5] && box[4] < room[4];

        assert.deepEqual(problems, []);
        assert.ok(inRoom.length > 0);
        assert.deepEqual(inRoom.filter((entry) => !isInside(entry.box)).map((entry) => entry.object), []);
        const isUnderCeiling = ([x0, , z0, , y1]) => baked.placed.get(((y1 + 1) * zone.columns + z0) * zone.columns + x0) > 0;

        assert.deepEqual(inRoom.filter((entry) => context.objects[entry.object].hangs && !isUnderCeiling(entry.box)).map((entry) => entry.object), [], "A hanging object does not reach the ceiling");
        assert.ok(inRoom.some((entry) => entry.object === "onionString") && inRoom.some((entry) => entry.object === "herbBundles"));
    });
});
