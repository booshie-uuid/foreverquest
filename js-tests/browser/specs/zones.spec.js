import * as assert from "node:assert/strict";

export const covers = ["zones"];

async function enter(page, baseUrl, query)
{
    await page.goto(baseUrl + "/index.html" + query);
    await page.waitFor(() => window.foreverQuest?.isReady === true, { timeout: 20000 });
    await page.click("[data-action=enter-world]");
    await page.waitFor(() => window.foreverQuest.screen === "game", { timeout: 20000 });

    const entered = await page.evaluate(() => window.foreverQuest.renderer.frameCount);

    await page.waitFor("window.foreverQuest.renderer.frameCount > " + (entered + 5), { timeout: 20000 });
}

function state()
{
    const game = window.foreverQuest.game;

    return {
        zone: game.zone.id,
        npcs: game.npcs.map((npc) => npc.name),
        plates: document.querySelectorAll(".nameplate").length,
        player: { x: game.player.position.x, z: game.player.position.z },
        isInScene: game.playerView.root.parent === game.world.scene,
    };
}

export const tests =
[
    {
        name: "the game starts in the zone the address names",
        run: async ({ page, baseUrl, screenshot }) =>
        {
            await enter(page, baseUrl, "?zone=testfield");

            const field = await page.evaluate(state);

            assert.equal(field.zone, "testfield");
            assert.equal(field.npcs.length, 3);
            assert.ok(field.npcs.includes("Mirelle"));
            assert.deepEqual(field.player, { x: 0, z: 6 });
            await screenshot("testfield");
        },
    },
    {
        name: "the Hearthmere Test Field opens with each piece of the Hearthmere kit in its room and in the open, and no villagers, and the player walks into the room through its doorway",
        run: async ({ page, baseUrl, screenshot }) =>
        {
            await enter(page, baseUrl, "?zone=kitfield");

            const field = await page.evaluate(() =>
            {
                const game = window.foreverQuest.game;

                return { zone: game.zone.id, npcs: game.npcs.length, jugs: game.zone.objects.filter((entry) => entry.object === "jug").length, room: game.zone.objects.some((entry) => entry.name === "showcase.room") };
            });

            const walk = await page.evaluate(() =>
            {
                const game = window.foreverQuest.game;
                const room = game.zone.objects.find((entry) => entry.name === "showcase.room");
                const front = (room.box[5] + 0.5) / 3 - game.zone.half;
                let count = 0;

                game.player.placeAt(room.x, front + 1.5, game.zone);
                game.pause();
                game.sim.command({ type: "moveTo", x: room.x, z: front - 1 });

                do
                {
                    game.stepTicks(1);
                    count++;
                }
                while((game.player.target !== null || game.player.speed >= 0.05) && count < 300);

                return { isInside: game.player.position.z < front - 0.5, z: game.player.position.z, front };
            });

            assert.deepEqual(field, { zone: "kitfield", npcs: 0, jugs: 2, room: true });
            assert.ok(walk.isInside, "The player stopped at z " + walk.z.toFixed(2) + ", outside the doorway at " + walk.front.toFixed(2));
            await screenshot("kitfield");
        },
    },
    {
        name: "the HUD offers no zone choice; Leave World and another zone on the launch menu take the player there",
        run: async ({ page, baseUrl }) =>
        {
            await enter(page, baseUrl, "");

            const hud = await page.evaluate(() => ({ zone: window.foreverQuest.game.zone.id, selects: document.querySelectorAll(".hud select").length }));

            await page.click("[data-action=leave-world]");
            await page.waitFor(() => window.foreverQuest.screen === "launch");

            const options = await page.evaluate(() => [...document.querySelectorAll(".launch-zone")].map((zone) => zone.dataset.zone));

            await page.click("[data-zone=testfield]");
            await page.click("[data-action=enter-world]");
            await page.waitFor(() => window.foreverQuest.screen === "game" && window.foreverQuest.game.zone.id === "testfield", { timeout: 20000 });

            assert.deepEqual(hud, { zone: "hearthmere", selects: 0 });
            assert.deepEqual(options, ["expanse", "hearthmere", "kitfield", "testfield", "tutorial"]);
        },
    },
    {
        name: "travelling loads the next zone, frees the last, and keeps the player",
        run: async ({ page, baseUrl }) =>
        {
            await enter(page, baseUrl, "?zone=testfield");

            const freed = await page.evaluate(async () =>
            {
                const app = window.foreverQuest;
                const before = app.game.world;

                await app.travel("hearthmere");

                return { isDisposed: before.isDisposed, children: before.scene.children.length };
            });

            await page.waitFor(() => window.foreverQuest.renderer.frameCount > 20);

            const village = await page.evaluate(state);

            assert.deepEqual(freed, { isDisposed: true, children: 0 });
            assert.equal(village.zone, "hearthmere");
            assert.equal(village.npcs.length, 15);
            assert.equal(village.plates, 16);
            assert.equal(village.isInScene, true);
            assert.deepEqual(village.player, { x: -4, z: 12 });
        },
    },
];
