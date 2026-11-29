import * as TestAssets from "../helpers/assets.js";
import * as assert from "node:assert/strict";
import { describe, it } from "node:test";
import { Appearance } from "../../js/character/appearance.js";
import { CharacterStore } from "../../js/character-store.js";
import { Entity } from "../../js/sim/entity.js";

const library = await TestAssets.library();

const OPEN_FIELD =
{
    heightAt: () => 1,
    openGround: (x, z) => ({ x, y: 1, z }),
    liftOut: (x, z, y) => y,
    standAt: () => ({ floor: 1 }),
    resolveMove: (from, to) => ({ x: to.x, z: to.z, floor: 1 }),
};

const WALL =
{
    heightAt: () => 0,
    openGround: (x, z) => ({ x, y: 0, z }),
    liftOut: (x, z, y) => y,
    standAt: () => ({ floor: 0 }),
    resolveMove: (from) => ({ x: from.x, z: from.z, floor: 0 }),
};

function run(actor, world, seconds)
{
    for(let time = 0; time < seconds; time += 0.05) { actor.tick(0.05, world); }
}

describe("Entity", () =>
{
    it("walks to a target, stands on the ground and faces the way it went", () =>
    {
        const actor = new Entity(1, new Appearance(library));

        actor.placeAt(0, 0, OPEN_FIELD);
        actor.moveTo({ x: 4, z: 0 });
        run(actor, OPEN_FIELD, 3);

        assert.ok(Math.abs(actor.position.x - 4) < 0.2, "x is " + actor.position.x);
        assert.equal(actor.position.y, 1);
        assert.equal(actor.target, null);
        assert.ok(Math.abs(actor.heading - Math.PI / 2) < 0.05, "heading is " + actor.heading);
    });

    it("follows a route through each of its points", () =>
    {
        const actor = new Entity(1, new Appearance(library));
        const passed = new Set();

        actor.placeAt(0, 0, OPEN_FIELD);
        actor.follow([{ x: 2, z: 0 }, { x: 2, z: 2 }, { x: 0, z: 2 }]);

        for(let time = 0; time < 6; time += 0.05)
        {
            actor.tick(0.05, OPEN_FIELD);

            if(Math.hypot(actor.position.x - 2, actor.position.z - 2) < 0.35) { passed.add("corner"); }
        }

        assert.ok(passed.has("corner"), "The route cut its corner");
        assert.ok(Math.hypot(actor.position.x, actor.position.z - 2) < 0.2, JSON.stringify(actor.position));
        assert.deepEqual([actor.target, actor.route], [null, []]);
    });

    it("runs faster than it walks", () =>
    {
        const walker = new Entity(1, new Appearance(library));
        const runner = new Entity(1, new Appearance(library));

        runner.setRunning(true);

        for(const actor of [walker, runner])
        {
            actor.placeAt(0, 0, OPEN_FIELD);
            actor.steer(0, 1);
            run(actor, OPEN_FIELD, 1);
        }

        assert.ok(runner.position.z > walker.position.z * 1.5);
    });

    it("gives up a target it cannot move towards", () =>
    {
        const actor = new Entity(1, new Appearance(library));

        actor.placeAt(0, 0, WALL);
        actor.moveTo({ x: 5, z: 5 });
        run(actor, WALL, 0.1);

        assert.equal(actor.target, null);
        assert.equal(actor.speed, 0);
    });
});

describe("CharacterStore", () =>
{
    function memoryStorage(entries = {})
    {
        const items = new Map(Object.entries(entries));

        return { getItem: (key) => items.get(key) ?? null, setItem: (key, value) => items.set(key, value) };
    }

    it("saves up to six characters, selects the one saved, and loads them again with the zone chosen", () =>
    {
        const storage = memoryStorage();
        const store = new CharacterStore(storage);
        const slots = [];

        for(let i = 0; i < 6; i++) { slots.push(store.save(null, new Appearance(library, { name: "Tamsin" + "abcdef"[i] }))); }

        store.selectZone("expanse");

        const again = new CharacterStore(storage);

        assert.deepEqual(slots, [0, 1, 2, 3, 4, 5]);
        assert.equal(store.save(null, new Appearance(library)), null, "A seventh character was saved");
        assert.deepEqual([again.count, again.selected, again.zone, again.get(2).name], [6, 5, "expanse", "Tamsinc"]);
    });

    it("saves over a slot, and keeps the selected character when one before it is removed", () =>
    {
        const store = new CharacterStore(memoryStorage());

        for(const name of ["Tamsin", "Brannoc", "Elowen"]) { store.save(null, new Appearance(library, { name })); }

        store.save(0, new Appearance(library, { name: "Mirelle" }));
        store.select(2);
        store.remove(0);

        assert.deepEqual(store.list().map((data) => data.name), ["Brannoc", "Elowen"]);
        assert.equal(store.get(store.selected).name, "Elowen");

        store.remove(1);
        store.remove(0);
        assert.deepEqual([store.count, store.selected], [0, -1]);
    });

    it("starts with the one character saved under the old key", () =>
    {
        const look = new Appearance(library, { name: "Tamsin", hair: "topknot" });
        const store = new CharacterStore(memoryStorage({ "foreverquest.character": JSON.stringify(look.toJSON()) }));

        assert.deepEqual([store.count, store.selected, store.get(0)], [1, 0, look.toJSON()]);
    });

    it("starts with no characters from unreadable storage, and keeps them in memory without storage", () =>
    {
        const unreadable = new CharacterStore({ getItem: () => "{not json" });
        const memory = new CharacterStore(null);

        assert.equal(unreadable.count, 0);
        assert.equal(memory.save(null, new Appearance(library)), 0);
        assert.equal(memory.count, 1);
    });
});
