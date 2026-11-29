import * as assert from "node:assert/strict";

export const covers = ["world"];

async function enterWorld(page, baseUrl, zone = "")
{
    await page.goto(baseUrl + "/index.html" + (zone ? "?zone=" + zone : ""));
    await page.waitFor(() => window.foreverQuest?.isReady === true, { timeout: 20000 });
    await page.click("[data-action=enter-world]");
    await page.waitFor(() => window.foreverQuest.screen === "game", { timeout: 20000 });

    const entered = await page.evaluate(() => window.foreverQuest.renderer.frameCount);

    await page.waitFor("window.foreverQuest.renderer.frameCount > " + (entered + 10), { timeout: 20000 });
    await page.evaluate(() => window.foreverQuest.game.rig.setDistance(9));
    await page.waitFor(() => window.foreverQuest.game.rig.shown > 8, { timeout: 20000 });
}

function playerPosition()
{
    const position = window.foreverQuest.game.player.position;

    return { x: position.x, z: position.z };
}

export const tests =
[
    {
        name: "entering the world shows the player, villagers and their nameplates",
        run: async ({ page, baseUrl, screenshot }) =>
        {
            await enterWorld(page, baseUrl);

            const state = await page.evaluate(() =>
            {
                const plates = [...document.querySelectorAll(".nameplate")];

                return {
                    actors: window.foreverQuest.game.views.size,
                    visiblePlates: plates.filter((plate) => !plate.hidden).length,
                    hudName: document.querySelector(".hud-name strong").textContent,
                };
            });

            assert.ok(state.actors >= 10, state.actors + " actors");
            assert.ok(state.visiblePlates >= 4, state.visiblePlates + " visible nameplates");
            assert.equal(state.hudName, "Adventurer");
            await screenshot("village");
        },
    },
    {
        name: "the game starts in first person, and the wheel zooms out to third person",
        run: async ({ page, baseUrl }) =>
        {
            await page.goto(baseUrl + "/index.html");
            await page.waitFor(() => window.foreverQuest?.isReady === true, { timeout: 20000 });
            await page.click("[data-action=enter-world]");
            await page.waitFor(() => window.foreverQuest.screen === "game", { timeout: 20000 });

            const entered = await page.evaluate(() => window.foreverQuest.renderer.frameCount);

            await page.waitFor("window.foreverQuest.renderer.frameCount > " + (entered + 10), { timeout: 20000 });

            const first = await page.evaluate(() => ({ isFirstPerson: window.foreverQuest.game.rig.isFirstPerson, isPlayerShown: window.foreverQuest.game.playerView.root.visible }));

            await page.evaluate(() => window.foreverQuest.game.rig.zoom(1.1));
            await page.waitFor(() => !window.foreverQuest.game.rig.isFirstPerson && window.foreverQuest.game.playerView.root.visible, { timeout: 20000 });

            assert.deepEqual(first, { isFirstPerson: true, isPlayerShown: false });
        },
    },
    {
        name: "Space makes the player jump in first and third person",
        run: async ({ page, baseUrl }) =>
        {
            await enterWorld(page, baseUrl);
            await page.evaluate(() => window.foreverQuest.game.pause());

            for(const thirdPerson of [false, true])
            {
                if(thirdPerson)
                {
                    await page.evaluate(() => window.foreverQuest.game.rig.setDistance(9));
                    await page.waitFor(() => !window.foreverQuest.game.rig.isFirstPerson, { timeout: 20000 });
                }

                const before = await page.evaluate(() => window.foreverQuest.game.player.position.y);

                await page.keyDown("Space");
                await page.evaluate(() => window.foreverQuest.game.stepTicks(5));
                await page.keyUp("Space");

                const after = await page.evaluate(() => window.foreverQuest.game.player.position.y);

                assert.ok(after - before > 0.6, "The player rose only " + (after - before) + " metres in " + (thirdPerson ? "third" : "first") + " person");
                await page.evaluate(() => window.foreverQuest.game.stepTicks(20));
            }
        },
    },
    {
        name: "holding W walks the player away from the camera",
        run: async ({ page, baseUrl }) =>
        {
            await enterWorld(page, baseUrl);

            await page.evaluate(() => window.foreverQuest.game.pause());

            const before = await page.evaluate(playerPosition);
            const frame = await page.evaluate(() => window.foreverQuest.renderer.frameCount);

            await page.keyDown("w");
            await page.waitFor("window.foreverQuest.renderer.frameCount > " + (frame + 2));
            await page.evaluate(() => window.foreverQuest.game.stepTicks(30));
            await page.keyUp("w");

            const after = await page.evaluate(playerPosition);

            assert.ok(before.z - after.z > 2.5, "In 1.5 s of ticks the player moved from z " + before.z + " to " + after.z);
        },
    },
    {
        name: "a held key and both held buttons are let go when the page is hidden, or the window loses or gains focus",
        run: async ({ page, baseUrl }) =>
        {
            await enterWorld(page, baseUrl);

            const heldAfter = (letGo) => page.evaluate((how) =>
            {
                const input = window.foreverQuest.game.input;
                const canvas = window.foreverQuest.renderer.canvas;
                const at = { clientX: 640, clientY: 400, bubbles: true };

                window.dispatchEvent(new KeyboardEvent("keydown", { code: "KeyA", bubbles: true }));
                canvas.dispatchEvent(new PointerEvent("pointerdown", { ...at, button: 0, buttons: 3 }));

                if(how === "hidden") { document.dispatchEvent(new Event("visibilitychange")); }
                if(how === "focus") { window.dispatchEvent(new Event(how)); }

                return { isKeyHeld: input.isDown("KeyA"), isWalking: input.isHoldingBothButtons };
            }, letGo);

            for(const how of ["hidden", "focus"]) { assert.deepEqual(await heldAfter(how), { isKeyHeld: false, isWalking: false }, "Still held after " + how); }
        },
    },
    {
        name: "a drag whose release is lost ends at the next move with no button down, and the player's steering is put right when it does not match the keys",
        run: async ({ page, baseUrl }) =>
        {
            await enterWorld(page, baseUrl);

            const dropped = await page.evaluate(() =>
            {
                const input = window.foreverQuest.game.input;
                const canvas = window.foreverQuest.renderer.canvas;
                const at = { clientX: 640, clientY: 400, bubbles: true };

                canvas.dispatchEvent(new PointerEvent("pointerdown", { ...at, button: 0, buttons: 3 }));
                window.dispatchEvent(new PointerEvent("pointermove", { ...at, clientX: 700, buttons: 0 }));

                return { drag: input.drag, isWalking: input.isHoldingBothButtons };
            });

            await page.evaluate(() => window.foreverQuest.game.player.steer(1, 0));

            const frame = await page.evaluate(() => window.foreverQuest.renderer.frameCount);

            await page.waitFor("window.foreverQuest.renderer.frameCount > " + (frame + 10));

            const steering = await page.evaluate(() => ({ ...window.foreverQuest.game.player.direction }));

            assert.deepEqual(dropped, { drag: null, isWalking: false });
            assert.deepEqual(steering, { x: 0, z: 0 }, "The player kept steering with no key held");
        },
    },
    {
        name: "the key pressed last is let go once its repeats stop, but a key that never repeated is kept",
        run: async ({ page, baseUrl }) =>
        {
            await enterWorld(page, baseUrl);

            const held = await page.evaluate(async () =>
            {
                const input = window.foreverQuest.game.input;
                const press = (code, repeat) => window.dispatchEvent(new KeyboardEvent("keydown", { code, repeat, bubbles: true }));
                const wait = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); });

                press("KeyD", false);
                await wait(400);

                const isSteady = input.isDown("KeyD");

                window.dispatchEvent(new KeyboardEvent("keyup", { code: "KeyD", bubbles: true }));
                press("KeyA", false);
                press("KeyA", true);
                await wait(400);

                return { isSteady, isQuiet: input.isDown("KeyA") };
            });

            assert.deepEqual(held, { isSteady: true, isQuiet: false });
        },
    },
    {
        name: "holding both mouse buttons walks the player forward, and releasing them is not a click",
        run: async ({ page, baseUrl }) =>
        {
            await enterWorld(page, baseUrl);

            const result = await page.evaluate(() =>
            {
                const game = window.foreverQuest.game;
                const canvas = window.foreverQuest.renderer.canvas;
                const at = { clientX: 640, clientY: 400, bubbles: true };
                const before = { ...game.player.position };

                game.pause();
                canvas.dispatchEvent(new PointerEvent("pointerdown", { ...at, button: 0, buttons: 1 }));
                window.dispatchEvent(new PointerEvent("pointermove", { ...at, button: 2, buttons: 3 }));
                game.update(0.016);
                game.stepTicks(20);

                const held = Math.hypot(game.player.position.x - before.x, game.player.position.z - before.z);

                window.dispatchEvent(new PointerEvent("pointermove", { ...at, button: 2, buttons: 1 }));
                window.dispatchEvent(new PointerEvent("pointerup", { ...at, button: 0, buttons: 0 }));
                game.update(0.016);
                game.stepTicks(1);

                return { held, target: game.player.target };
            });

            assert.ok(result.held > 1.5, "In 1 s of ticks the player moved only " + result.held);
            assert.equal(result.target, null, "Letting go of the buttons clicked the ground");
        },
    },
    {
        name: "right-clicking a block names the object it belongs to",
        run: async ({ page, baseUrl }) =>
        {
            await enterWorld(page, baseUrl);

            const line = await page.evaluate(() =>
            {
                const game = window.foreverQuest.game;
                const canvas = window.foreverQuest.renderer.canvas;
                const well = new window.foreverQuest.game.camera.position.constructor(-3.2, game.zone.groundAt(-3.2, -4.9) + 0.5, -4.9).project(game.camera);
                const at = { clientX: (well.x * 0.5 + 0.5) * game.size.width, clientY: (-well.y * 0.5 + 0.5) * game.size.height, bubbles: true };

                canvas.dispatchEvent(new PointerEvent("pointerdown", { ...at, button: 2, buttons: 2 }));
                window.dispatchEvent(new PointerEvent("pointerup", { ...at, button: 2, buttons: 0 }));

                return [...document.querySelectorAll(".chat-line.system")].at(-1)?.textContent ?? "";
            });

            assert.match(line, /prop \d+: object well at /);
        },
    },
    {
        name: "clicking the ground leaves the player where they stand",
        run: async ({ page, baseUrl }) =>
        {
            await enterWorld(page, baseUrl);

            const point = await page.evaluate(() =>
            {
                const game = window.foreverQuest.game;
                const target = game.playerView.position.clone();

                game.pause();
                target.x -= 2.5;
                target.y = game.zone.heightAt(target.x, target.z);
                target.project(game.camera);

                return { x: (target.x * 0.5 + 0.5) * game.size.width, y: (-target.y * 0.5 + 0.5) * game.size.height };
            });
            const before = await page.evaluate(playerPosition);

            await page.clickAt(point.x, point.y);
            await page.evaluate(() => window.foreverQuest.game.stepTicks(40));

            const after = await page.evaluate(playerPosition);

            assert.deepEqual(after, before);
        },
    },
    {
        name: "walking through a kit house's door leads inside, where walls pull the camera in rather than hide the player",
        run: async ({ page, baseUrl, screenshot }) =>
        {
            await enterWorld(page, baseUrl, "expanse");

            const result = await page.evaluate(() =>
            {
                const game = window.foreverQuest.game;
                let count = 0;

                game.player.placeAt(-1.17, 22, game.zone);
                game.pause();
                game.sim.command({ type: "moveTo", x: -1.17, z: 15 });

                do
                {
                    game.stepTicks(1);
                    count++;
                }
                while((game.player.target !== null || game.player.speed >= 0.05) && count < 300);

                const { x, y, z } = game.player.position;

                return { count, ceiling: game.zone.raycast({ x, y: y + 1.7, z }, { x: 0, y: 1, z: 0 }, 10), y, street: game.zone.groundAt(-1.17, 22) };
            });

            await page.evaluate(() => { window.foreverQuest.game.isPaused = false; });

            const start = await page.evaluate(() => window.foreverQuest.renderer.frameCount);

            await page.waitFor("window.foreverQuest.renderer.frameCount > " + (start + 20), { timeout: 20000 });
            await screenshot("inside-the-house");

            const view = await page.evaluate(() =>
            {
                const game = window.foreverQuest.game;
                const position = game.camera.position;
                const [column, row] = game.zone.columnOf(position.x, position.z);

                return { shown: game.rig.shown, isCameraInWall: game.zone.isSolid(column, Math.floor(game.zone.cellY(position.y)), row) };
            });

            assert.ok(result.ceiling < 2, "The player stopped outside the house: " + JSON.stringify(result));
            assert.ok(Math.abs(result.y - result.street) < 0.4, "The house's floor is not level with the street: " + JSON.stringify(result));
            assert.ok(view.shown < 4, "The camera stayed " + view.shown + " metres out, behind the walls");
            assert.equal(view.isCameraInWall, false);
        },
    },
    {
        name: "talking to the tailor opens the creator, and saving restyles the player",
        run: async ({ page, baseUrl, screenshot }) =>
        {
            await enterWorld(page, baseUrl);

            const tailor = await page.evaluate(() =>
            {
                const game = window.foreverQuest.game;
                const view = [...game.views.values()].find((entry) => entry.entity.brain?.role === "tailor");
                const point = view.position.clone();

                game.pause();
                point.y += view.model.plan.height * 0.6;
                point.project(game.camera);

                return { x: (point.x * 0.5 + 0.5) * game.size.width, y: (-point.y * 0.5 + 0.5) * game.size.height };
            });

            await page.clickAt(tailor.x, tailor.y);
            await page.evaluate(() =>
            {
                for(let i = 0; i < 600 && window.foreverQuest.screen !== "creator"; i++) { window.foreverQuest.game.stepTicks(1); }
            });

            assert.equal(await page.evaluate(() => window.foreverQuest.screen), "creator");

            const chat = await page.evaluate(() => document.querySelector(".chat").textContent);

            assert.match(chat, /Mirelle: You look half-dead/);

            await page.click("[data-tab=head]");
            await page.click("[aria-label='Next Hair']");
            await page.click("[data-action=confirm]");
            await page.waitFor(() => window.foreverQuest.screen === "game");

            const result = await page.evaluate(() =>
            {
                return {
                    hair: window.foreverQuest.game.player.appearance.get("hair"),
                    saved: JSON.parse(localStorage.getItem("foreverquest.characters")).characters[0].hair,
                };
            });

            assert.equal(result.hair, "swept");
            assert.equal(result.saved, "swept");
            await screenshot("restyled");
        },
    },
];
