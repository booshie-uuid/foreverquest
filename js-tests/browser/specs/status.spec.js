import * as assert from "node:assert/strict";

export const covers = ["status"];

const STATS = /^\d+ fps · \d+k triangles · \d+ draws/;

function readBar(page, selectors)
{
    return page.evaluate((names) =>
    {
        const bar = document.querySelector(".status-bar");
        const box = (element) =>
        {
            const rect = element.getBoundingClientRect();

            return { top: rect.top, right: rect.right, bottom: rect.bottom, left: rect.left };
        };
        const panels = names.map((name) => [...document.querySelectorAll(name)].filter((element) => element.offsetParent !== null).map((element) => ({ name, ...box(element) }))).flat();

        return { context: [...bar.querySelectorAll(".status-context span")].map((span) => span.textContent), stats: bar.querySelector(".frame-stats").textContent, bar: box(bar), statsBox: box(bar.querySelector(".frame-stats")), panels, height: window.innerHeight };
    }, selectors);
}

function assertAlongTheBottom(read, label)
{
    const { bar, statsBox, panels, height } = read;

    assert.match(read.stats, STATS, label + ": the stats read " + read.stats);
    assert.ok(height - bar.bottom <= 16 && bar.bottom - bar.top <= 32, label + ": the bar is not a thin strip along the bottom: " + JSON.stringify(bar));
    assert.ok(bar.right - statsBox.right <= 16, label + ": the stats are not at the bar's right");
    assert.ok(panels.length > 0, label + ": no panel shows");

    for(const panel of panels) { assert.ok(panel.bottom <= bar.top, label + ": " + panel.name + " reaches down to " + panel.bottom + ", over the bar at " + bar.top); }
}

export const tests =
[
    {
        name: "the status bar runs along the bottom of the launch menu, the game and the editor, with the frame stats at its right, the zone's name at its left in the game and the editor, and the panels above it",
        timeout: 90000,
        run: async ({ page, baseUrl, screenshot }) =>
        {
            await page.goto(baseUrl + "/index.html?zone=testfield");
            await page.waitFor(() => window.foreverQuest?.isReady === true, { timeout: 20000 });
            await page.waitFor(() => /fps/.test(document.querySelector(".frame-stats").textContent), { timeout: 20000 });

            const launch = await readBar(page, [".launch-panel", ".preview-bar"]);

            await screenshot("launch");
            await page.click("[data-action=enter-world]");
            await page.waitFor(() => window.foreverQuest.screen === "game" && / regions$/.test(document.querySelector(".frame-stats").textContent), { timeout: 20000 });

            const zoneName = await page.evaluate(() => window.foreverQuest.game.zone.name);
            const game = await readBar(page, [".chat", ".hud-actions"]);

            await screenshot("game");
            await page.press("F8");
            await page.waitFor(() => window.foreverQuest.game.editMode.isActive, { timeout: 20000 });

            const editor = await readBar(page, [".editor-palette"]);

            await screenshot("editor");
            await page.press("F8");
            await page.waitFor(() => !window.foreverQuest.game.editMode.isActive, { timeout: 20000 });

            const back = await readBar(page, []);

            assertAlongTheBottom(launch, "The launch menu");
            assertAlongTheBottom(game, "The game");
            assertAlongTheBottom(editor, "The editor");
            assert.deepEqual(launch.context, []);
            assert.deepEqual(game.context, [zoneName]);
            assert.equal(editor.context.at(-1), zoneName);
            assert.deepEqual(back.context, [zoneName], "Leaving the editor left its status in the bar");
        },
    },
];
