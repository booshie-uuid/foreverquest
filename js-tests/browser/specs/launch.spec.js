import * as assert from "node:assert/strict";

export const covers = ["launch"];

async function openLaunch(page, baseUrl)
{
    await page.goto(baseUrl + "/index.html");
    await page.waitFor(() => window.foreverQuest?.isReady === true && window.foreverQuest.renderer.frameCount > 2, { timeout: 20000 });
}

function readSlots(page)
{
    return page.evaluate(() => [...document.querySelectorAll(".launch-slot")].map((slot) => ({ name: slot.querySelector("strong")?.textContent ?? slot.textContent, isOn: slot.classList.contains("is-on") })));
}

function readStored(page)
{
    return page.evaluate(() => JSON.parse(localStorage.getItem("foreverquest.characters")));
}

export const tests =
[
    {
        name: "the launch menu comes first with the default character, enters the zone chosen at its spawn point, and Leave World returns to it, where another character enters the same zone at its spawn point",
        timeout: 90000,
        run: async ({ page, baseUrl, screenshot }) =>
        {
            await openLaunch(page, baseUrl);

            const first = { screen: await page.evaluate(() => window.foreverQuest.screen), zone: await page.evaluate(() => document.querySelector(".launch-zone.is-on").dataset.zone), slots: await readSlots(page) };

            await screenshot("launch");
            await page.click("[data-zone=testfield]");
            await page.click("[data-action=enter-world]");
            await page.waitFor(() => window.foreverQuest.screen === "game", { timeout: 30000 });

            const entered = await page.evaluate(() =>
            {
                const game = window.foreverQuest.game;
                const spawn = game.zone.spawn;

                game.player.placeAt(spawn.x + 4, spawn.z + 4, game.zone);

                return { zone: game.zone.id, name: game.player.appearance.get("name"), spawn: [spawn.x, spawn.z] };
            });

            await page.click("[data-action=leave-world]");
            await page.waitFor(() => window.foreverQuest.screen === "launch");
            await page.click("[data-action=new-character]");
            await page.waitFor(() => window.foreverQuest.screen === "creator");
            await page.click("[data-action=confirm]");
            await page.waitFor(() => window.foreverQuest.screen === "launch");

            const second = (await readSlots(page))[1];

            await page.click("[data-action=enter-world]");
            await page.waitFor(() => window.foreverQuest.screen === "game", { timeout: 30000 });

            const again = await page.evaluate(() => ({ zone: window.foreverQuest.game.zone.id, name: window.foreverQuest.game.player.appearance.get("name"), at: [window.foreverQuest.game.player.position.x, window.foreverQuest.game.player.position.z] }));

            assert.deepEqual([first.screen, first.zone], ["launch", "hearthmere"]);
            assert.deepEqual(first.slots.map((slot) => slot.name), ["Adventurer", ...Array(5).fill("+ New character")]);
            assert.equal(first.slots[0].isOn, true);
            assert.deepEqual([entered.zone, entered.name], ["testfield", "Adventurer"]);
            assert.equal(second.isOn, true);
            assert.deepEqual([again.zone, again.name], ["testfield", second.name]);
            assert.ok(Math.hypot(again.at[0] - entered.spawn[0], again.at[1] - entered.spawn[1]) < 0.5, "The character entered at " + again.at.join(", ") + ", not the spawn point");
            assert.equal((await readStored(page)).zone, "testfield");
        },
    },
    {
        name: "a new character from the creator takes the next slot and stays after a reload; Cancel keeps the roster, Edit in Creator saves to the slot, and Delete asks first",
        timeout: 90000,
        run: async ({ page, baseUrl }) =>
        {
            await openLaunch(page, baseUrl);
            await page.click("[data-action=new-character]");
            await page.waitFor(() => window.foreverQuest.screen === "creator");
            await page.click("[data-action=confirm]");
            await page.waitFor(() => window.foreverQuest.screen === "launch");

            const created = await readSlots(page);

            await page.click("[data-action=new-character]");
            await page.click("[data-action=cancel-creator]");
            await page.waitFor(() => window.foreverQuest.screen === "launch");

            const cancelled = await readSlots(page);

            await openLaunch(page, baseUrl);

            const reloaded = await readSlots(page);

            await page.click("[data-slot='0']");
            await page.click("[data-action=edit-character]");
            await page.waitFor(() => window.foreverQuest.screen === "creator");
            await page.evaluate(() =>
            {
                const input = document.querySelector("[data-key=name] input");

                input.value = "Brannoc";
                input.dispatchEvent(new Event("input"));
            });
            await page.click("[data-action=confirm]");
            await page.waitFor(() => window.foreverQuest.screen === "launch");

            const edited = await readSlots(page);

            await page.click("[data-action=delete-character]");

            const question = await page.evaluate(() => document.querySelector(".launch-question").textContent);

            await page.click("[data-action=cancel-delete]");

            const kept = await readSlots(page);

            await page.click("[data-action=delete-character]");
            await page.click("[data-action=confirm-delete]");

            const deleted = await readSlots(page);

            assert.equal(created[1].isOn, true, "The new character is not selected");
            assert.notEqual(created[1].name, "+ New character");
            assert.deepEqual(cancelled.map((slot) => slot.name), created.map((slot) => slot.name));
            assert.deepEqual(reloaded.map((slot) => slot.name), created.map((slot) => slot.name));
            assert.equal(edited[0].name, "Brannoc");
            assert.equal(question, "Delete Brannoc?");
            assert.deepEqual(kept.map((slot) => slot.name), edited.map((slot) => slot.name));
            assert.deepEqual(deleted.map((slot) => slot.name), [created[1].name, ...Array(5).fill("+ New character")]);
            assert.equal((await readStored(page)).characters.length, 1);
        },
    },
    {
        name: "with six characters stored, the launch menu offers no new slot",
        run: async ({ page, baseUrl }) =>
        {
            await openLaunch(page, baseUrl);
            await page.evaluate(() =>
            {
                const record = JSON.parse(localStorage.getItem("foreverquest.characters"));

                record.characters = Array(6).fill(record.characters[0]);
                localStorage.setItem("foreverquest.characters", JSON.stringify(record));
            });
            await openLaunch(page, baseUrl);

            const slots = await readSlots(page);

            assert.equal(slots.length, 6);
            assert.ok(slots.every((slot) => slot.name === "Adventurer"));
            assert.equal(await page.evaluate(() => document.querySelector("[data-action=new-character]")), null);
        },
    },
];
