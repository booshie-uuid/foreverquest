import * as Controls from "./ui/controls.js";
import { Appearance } from "./character/appearance.js";
import { BlockSet } from "./sim/block-set.js";
import { CharacterStore } from "./character-store.js";
import { CreatorScreen } from "./ui/creator-screen.js";
import { GameScreen } from "./game/game-screen.js";
import { GraphicsSettings } from "./engine/graphics-settings.js";
import { LaunchScreen } from "./ui/launch-screen.js";
import { Library } from "./kit/library.js";
import { Log } from "./log.js";
import { MaterialLibrary } from "./engine/materials.js";
import { Random } from "./util/random.js";
import { RegionStreamer } from "./engine/region-streamer.js";
import { Renderer } from "./engine/renderer.js";
import { StatusBar } from "./ui/status-bar.js";
import { WorldAtlas } from "./engine/world-atlas.js";

export class App
{
    // `zone` chooses the launch menu's zone. `edit` enters that zone straight
    // into the editor, with the camera at `edit.view` when it is given.
    constructor(container, storage, assets, { zone = null, edit = null } = {})
    {
        this.container = container;
        this.assets = assets;
        this.startZone = zone;
        this.edit = edit;
        this.status = null;
        this.content = null;
        this.streamer = null;
        this.store = new CharacterStore(storage);
        this.renderer = new Renderer(container);
        this.graphics = new GraphicsSettings();
        this.library = null;
        this.appearance = null;
        this.materials = null;
        this.creator = null;
        this.launch = null;
        this.game = null;
        this.slot = -1;
        this.isEntering = false;
        this.isReady = false;
    }

    async start()
    {
        const loading = Controls.element("div", "loading", "Loading…");

        this.container.append(loading);

        try
        {
            this.library = await Library.load(this.assets);
            this.materials = new MaterialLibrary(await WorldAtlas.load(this.assets));
            this.content = { prefabs: await this.assets.json("props/prefabs.json"), objects: await this.assets.json("objects.json"), catalogue: await this.assets.json("catalogue.json"), people: await this.assets.json("npcs.json"), zones: await this.assets.json("zones/index.json"), blocks: await BlockSet.load(this.assets) };
        }
        finally
        {
            loading.remove();
        }

        if(this.store.count === 0) { this.store.save(null, new Appearance(this.library)); }
        if(this.startZone) { this.store.selectZone(this.startZone); }

        this.status = new StatusBar(this.container, this);
        this.appearance = new Appearance(this.library);
        this.creator = new CreatorScreen(this.container, this.library, this.materials, this.content.prefabs, this.graphics);
        this.launch = new LaunchScreen(this.container, this.library, this.store, this.content.zones, this.materials, this.content.prefabs, this.graphics,
        {
            onCreate: () => this.createCharacter(),
            onEdit: (slot) => this.editCharacter(slot),
            onEnter: (slot, zone) => this.enterWorld(slot, zone),
        });

        this.showLaunch();
        this.renderer.start();

        if(this.edit)
        {
            await this.enterWorld(this.store.selected, this.startZone ?? this.launch.zone);
            await this.game.editMode.enter(this.edit.view);

            if(this.edit.bench && this.game.editMode.isActive) { this.game.editMode.openBench(this.edit.bench); }
        }

        this.isReady = true;
    }

    async loadZone(id)
    {
        return RegionStreamer.open(this.assets, id, this.content.blocks);
    }

    async travel(id)
    {
        const streamer = await this.loadZone(id);

        if(this.game) { this.game.enterZone(streamer); }
        else { this.streamer?.dispose(); }

        this.streamer = streamer;
    }

    get screen()
    {
        if(this.renderer.screen === this.game) { return "game"; }

        return this.renderer.screen === this.creator ? "creator" : "launch";
    }

    /* LAUNCH MENU ************************************************************/

    showLaunch()
    {
        this.renderer.setScreen(this.launch);
        this.status.setContext([]);
    }

    // The zone always loads again, so the character starts at its spawn
    // point.
    async enterWorld(slot, zone)
    {
        if(this.isEntering || !this.store.get(slot)) { return; }

        const loading = Controls.element("div", "loading", "Loading…");

        this.isEntering = true;
        this.container.append(loading);

        try
        {
            this.slot = slot;
            this.store.selectZone(zone);
            this.appearance.replace(this.store.get(slot));
            await this.travel(zone);
        }
        catch(error)
        {
            Log.error("Could not load the zone " + zone, error);
            this.status.setContext(["The zone " + zone + " could not be loaded. Choose another, or reload the page."]);

            return;
        }
        finally
        {
            loading.remove();
            this.isEntering = false;
        }

        this.showGame();
    }

    /* CREATOR ****************************************************************/

    createCharacter()
    {
        this.openCreator(Appearance.randomData(this.library, new Random(Date.now())), "Save Character", (draft) => this.store.save(null, draft), () => this.showLaunch());
    }

    editCharacter(slot)
    {
        this.openCreator(this.store.get(slot), "Save Character", (draft) => this.store.save(slot, draft), () => this.showLaunch());
    }

    restyle()
    {
        const save = (draft) =>
        {
            this.appearance.replace(draft.toJSON());
            this.store.save(this.slot, this.appearance);
        };

        this.openCreator(this.appearance.toJSON(), "Save Changes", save, () => this.showGame());
    }

    openCreator(data, confirmLabel, save, onDone)
    {
        const onConfirm = (draft) =>
        {
            save(draft);
            onDone();
        };

        this.creator.open(data, { confirmLabel, onConfirm, onCancel: onDone });
        this.renderer.setScreen(this.creator);
        this.status.setContext([]);
    }

    /* GAME *******************************************************************/

    showGame()
    {
        if(!this.game)
        {
            this.game = new GameScreen(this.container, this.renderer.canvas, this.appearance, this.materials, this.graphics, this.content, this.streamer, this.status,
            {
                onAppearance: () => this.restyle(),
                onLeave: () => this.showLaunch(),
            });
        }

        this.renderer.setScreen(this.game);
    }
}
