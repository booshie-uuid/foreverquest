import * as Blocks from "../../tools/bake/blocks.js";
import * as Catalogue from "../../tools/bake/catalogue.js";
import * as Names from "../../js/editor/names.js";
import * as Objects from "../../tools/bake/objects.js";
import * as Props from "../../tools/bake/props.js";
import * as WorldTextures from "../../tools/bake/world-textures.js";
import * as assert from "node:assert/strict";
import { describe, it } from "node:test";
import { PaletteFilter } from "../../js/editor/palette-filter.js";

function source(extra = {})
{
    return {
        BLOCK_TYPES: { stone: { label: "Stone", ids: ["slab"] }, wood: { label: "Wood", ids: ["planks"] } },
        PIECE_TYPES: { furniture: { label: "Furniture", ids: ["stool"] }, plants: { label: "Plants", ids: ["pine"] } },
        PACKS: { core: { label: "Core" }, hearthmere: { label: "Hearthmere", blocks: ["planks"], pieces: ["stool"] } },
        ...extra,
    };
}

describe("catalogue", () =>
{
    it("gives every block, prefab and object in the content a type", async () =>
    {
        const problems = [];
        const context = {};

        for(const baker of [WorldTextures, Blocks, Props, Objects]) { await baker.bake(problems, context); }

        const baked = JSON.parse(Catalogue.bake(problems, context).files[0].bytes.toString());
        const untyped = [...Object.keys(context.prefabs), ...Object.keys(context.objects)].filter((id) => !baked.pieces[id]);

        assert.deepEqual(problems, []);
        assert.deepEqual(untyped, []);
        assert.equal(baked.pieces["pine.3"].type, "plants");
        assert.equal(baked.blocks.cobble.type, "ground");
    });

    it("puts each block and piece in the core pack unless another pack lists it, and gives a prefab variant the entry of its base", () =>
    {
        const problems = [];
        const baked = Catalogue.bakeCatalogue(source(), ["slab", "planks"], ["stool", "pine.0", "pine.1", "drawn"], problems);

        assert.deepEqual(problems, []);
        assert.deepEqual(baked.blocks, { slab: { type: "stone", pack: "core" }, planks: { type: "wood", pack: "hearthmere" } });
        assert.deepEqual(baked.pieces, { "pine.0": { type: "plants", pack: "core" }, "pine.1": { type: "plants", pack: "core" }, stool: { type: "furniture", pack: "hearthmere" } });
        assert.deepEqual(baked.packs, [["core", "Core"], ["hearthmere", "Hearthmere"]]);
    });

    it("reports an unknown id, an id under two types or two packs, a pack naming an untyped id, and a block with no type", () =>
    {
        const problems = [];
        const broken = source(
        {
            BLOCK_TYPES: { stone: { label: "Stone", ids: ["slab", "nothing"] }, wood: { label: "Wood", ids: ["slab"] } },
            PACKS: { core: { label: "Core" }, one: { label: "One", pieces: ["stool"] }, two: { label: "Two", pieces: ["stool", "pine"], blocks: ["planks"] } },
        });

        Catalogue.bakeCatalogue(broken, ["slab", "planks"], ["stool"], problems);

        assert.deepEqual(problems,
        [
            "The catalogue's stone type names an unknown block: nothing",
            "The catalogue lists the block slab under both stone and wood",
            "The catalogue's plants type names an unknown piece: pine",
            "Block planks needs a type in catalogue.js",
            "The catalogue's two pack names a block with no type: planks",
            "The catalogue lists the piece stool in both the one and two packs",
            "The catalogue's two pack names a piece with no type: pine",
        ]);
    });

    it("gives each member of a family its parent, and keeps the names the catalogue gives", () =>
    {
        const problems = [];
        const baked = Catalogue.bakeCatalogue(source({ BLOCK_TYPES: { wood: { label: "Wood", ids: ["log", "planks", "bark"] } }, PACKS: { core: { label: "Core" } }, FAMILIES: { log: ["planks", "bark"] }, BLOCK_NAMES: { log: "Oak Log" }, PIECE_NAMES: { stool: "Milking Stool" } }), ["log", "planks", "bark"], ["stool", "pine.0"], problems);

        assert.deepEqual(problems, []);
        assert.deepEqual([baked.blocks.log.parent, baked.blocks.planks.parent, baked.blocks.bark.parent], [undefined, "log", "log"]);
        assert.deepEqual(baked.names, { blocks: { log: "Oak Log" }, pieces: { stool: "Milking Stool" } });
    });

    it("reports a family of an unknown block, a member of two families, one with a family of its own or of another type, and a name for an unknown id", () =>
    {
        const problems = [];
        const types = { wood: { label: "Wood", ids: ["log", "planks", "bark"] }, stone: { label: "Stone", ids: ["slab"] } };
        const families = { log: ["planks", "slab", "bark", "nothing"], bark: ["planks"], gone: ["log"] };

        Catalogue.bakeCatalogue(source({ BLOCK_TYPES: types, PACKS: { core: { label: "Core" } }, FAMILIES: families, BLOCK_NAMES: { nothing: "Nothing" }, PIECE_NAMES: { chair: "Chair" } }), ["log", "planks", "bark", "slab"], ["stool", "pine.0"], problems);

        assert.deepEqual(problems,
        [
            "The catalogue's log family names slab, which is of another type",
            "The catalogue's log family names bark, which has a family of its own",
            "The catalogue's log family names a block with no type: nothing",
            "The catalogue puts the block planks in both the log and bark families",
            "The catalogue's gone family is not a block with a type",
            "The catalogue names an unknown block: nothing",
            "The catalogue names an unknown piece: chair",
        ]);
    });
});

describe("names", () =>
{
    it("names an id in capitalised words with numbers apart, a variant after its base, and takes a name the catalogue gives", () =>
    {
        const named = ["lampPost", "crate70", "pine.3", "house.inn", "huonPineLog", "oakLog", "oakLog.2"].map((id) => Names.of(id, { oakLog: "Log of Oak" }));

        assert.deepEqual(named, ["Lamp Post", "Crate 70", "Pine 3", "House (Inn)", "Huon Pine Log", "Log of Oak", "Log of Oak 2"]);
    });
});

describe("palette filter", () =>
{
    const entries = { slab: { type: "stone", pack: "core" }, planks: { type: "wood", pack: "hearthmere" } };
    const make = () => new PaletteFilter({ types: [["stone", "Stone"], ["wood", "Wood"]], packs: [["core", "Core"], ["hearthmere", "Hearthmere"]], entries, extras: [["recent", "Recent"]] });
    const shown = (filter) => ["slab", "planks", "drawn"].filter((id) => filter.matches(id));

    it("shows one type, one pack, or both, and an id with no entry as Other in the core pack", () =>
    {
        const filter = make();
        const seen = [shown(filter)];

        filter.set("type", "wood");
        seen.push(shown(filter));
        filter.set("type", "other");
        seen.push(shown(filter));
        filter.set("type", PaletteFilter.ALL);
        filter.set("pack", "core");
        seen.push(shown(filter));
        filter.set("type", "recent");
        filter.set("pack", "hearthmere");
        seen.push(shown(filter));

        assert.deepEqual(seen, [["slab", "planks", "drawn"], ["planks"], ["drawn"], ["slab", "drawn"], ["planks"]]);
    });

    it("offers Other only when an id has no entry, and calls back when a choice changes", () =>
    {
        const filter = make();
        let changes = 0;
        const typeChoices = (ids) => filter.fields(ids, () => changes++)[0].choices.map(([value]) => value);

        assert.deepEqual(typeChoices(["slab"]), ["all", "stone", "wood", "recent"]);
        assert.deepEqual(typeChoices(["slab", "drawn"]), ["all", "stone", "wood", "other", "recent"]);

        filter.fields(["slab"], () => changes++)[1].onChange("hearthmere");

        assert.equal(filter.pack, "hearthmere");
        assert.equal(changes, 1);
    });

    it("shows one tile for a family, its members once it is open, and a member alone when its parent is filtered out", () =>
    {
        const family = { log: { type: "wood", pack: "core" }, planks: { type: "wood", pack: "core", parent: "log" }, bark: { type: "wood", pack: "hearthmere", parent: "log" }, slab: { type: "stone", pack: "core" } };
        const filter = new PaletteFilter({ types: [["wood", "Wood"], ["stone", "Stone"]], packs: [["core", "Core"], ["hearthmere", "Hearthmere"]], entries: family });
        const ids = ["log", "planks", "bark", "slab"];
        const seen = [filter.shown(ids), filter.membersOf("log", ids), filter.shown(ids, "log")];

        filter.set("pack", "hearthmere");
        seen.push(filter.shown(ids), filter.shown(ids, "log"));

        assert.deepEqual(seen, [["log", "slab"], ["planks", "bark"], ["log", "planks", "bark"], ["bark"], ["bark"]]);
    });
});
