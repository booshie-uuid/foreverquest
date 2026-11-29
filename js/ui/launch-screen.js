import * as Controls from "./controls.js";
import { Appearance } from "../character/appearance.js";
import { CharacterPreview } from "./character-preview.js";
import { CharacterStore } from "../character-store.js";

const DEFAULT_ZONE = "hearthmere";


/******************************************************************************/
/* LAUNCH SCREEN                                                              */
/******************************************************************************/

export class LaunchScreen
{
    // `zones` lists the zone ids to offer. `actions` holds onCreate(),
    // onEdit(slot) and onEnter(slot, zone).
    constructor(container, library, store, zones, materials, prefabs, graphics, actions)
    {
        this.library = library;
        this.store = store;
        this.zones = zones;
        this.actions = actions;
        this.isDeleting = false;
        this.look = new Appearance(library, store.get(store.selected) ?? {});
        this.preview = new CharacterPreview(this.look, materials, prefabs, graphics);

        this.element = this.buildDom();
        container.append(this.element);

        this.unsubscribe = store.onChange(() => this.refresh());
        this.refresh();
        this.hide();
    }

    get zone()
    {
        const zone = this.store.zone ?? DEFAULT_ZONE;

        return this.zones.includes(zone) ? zone : this.zones[0];
    }

    /* DOM ********************************************************************/

    buildDom()
    {
        const root = Controls.element("div", "launch");
        const panel = Controls.element("aside", "panel creator-panel launch-panel");
        const actions = Controls.element("div", "creator-actions");

        this.slotLabel = Controls.element("div", "launch-label");
        this.slots = Controls.element("div", "launch-slots");
        this.slotActions = Controls.element("div", "launch-slot-actions");
        this.zoneList = Controls.element("div", "launch-zones");
        this.enterButton = Controls.button("Enter World", () => this.actions.onEnter(this.store.selected, this.zone), "button primary");
        this.enterButton.dataset.action = "enter-world";

        actions.append(this.enterButton);
        panel.append(
            Controls.element("h1", "title", "ForeverQuest"),
            Controls.element("p", "subtitle", "Choose your hero"),
            this.slotLabel,
            this.slots,
            this.slotActions,
            Controls.element("div", "launch-label", "Zone"),
            this.zoneList,
            actions,
        );
        root.append(panel, this.preview.element);

        return root;
    }

    refresh()
    {
        const selected = this.store.get(this.store.selected);

        if(selected) { this.look.replace(selected); }

        this.preview.setShown(Boolean(selected));

        this.slotLabel.textContent = "Characters · " + this.store.count + " of " + CharacterStore.MAX;
        this.slots.replaceChildren(...this.slotButtons());
        this.slotActions.replaceChildren(...this.slotActionButtons());
        this.zoneList.replaceChildren(...this.zoneButtons());
        this.enterButton.disabled = !selected;
    }

    slotButtons()
    {
        const buttons = [];

        for(let slot = 0; slot < CharacterStore.MAX; slot++)
        {
            const data = this.store.get(slot);

            if(!data)
            {
                buttons.push(this.newSlotButton(slot));
                continue;
            }

            const look = new Appearance(this.library, data);
            const node = Controls.button("", () => this.select(slot), "launch-slot");

            node.dataset.slot = String(slot);
            node.classList.toggle("is-on", slot === this.store.selected);
            node.append(Controls.element("strong", "", look.get("name")), Controls.element("span", "", look.variant.name + " " + look.body.name));
            buttons.push(node);
        }

        return buttons;
    }

    newSlotButton(slot)
    {
        const node = Controls.button("+ New character", () => this.actions.onCreate(), "launch-slot is-empty");

        node.dataset.slot = String(slot);
        node.dataset.action = "new-character";

        return node;
    }

    slotActionButtons()
    {
        const selected = this.store.get(this.store.selected);

        if(!selected) { return []; }

        if(this.isDeleting)
        {
            const yes = Controls.button("Delete", () => this.confirmDelete(), "button danger");
            const no = Controls.button("Keep", () => this.cancelDelete(), "button");

            yes.dataset.action = "confirm-delete";
            no.dataset.action = "cancel-delete";

            return [Controls.element("span", "launch-question", "Delete " + selected.name + "?"), yes, no];
        }

        const edit = Controls.button("Edit in Creator", () => this.actions.onEdit(this.store.selected), "button");
        const remove = Controls.button("Delete", () => this.askDelete(), "button danger");

        edit.dataset.action = "edit-character";
        remove.dataset.action = "delete-character";

        return [edit, remove];
    }

    zoneButtons()
    {
        const current = this.zone;

        return this.zones.map((id) =>
        {
            const node = Controls.button(id.charAt(0).toUpperCase() + id.slice(1), () => this.store.selectZone(id), "launch-zone");

            node.dataset.zone = id;
            node.classList.toggle("is-on", id === current);

            return node;
        });
    }

    /* CHANGES ****************************************************************/

    select(slot)
    {
        this.isDeleting = false;
        this.store.select(slot);
        this.refresh();
    }

    askDelete()
    {
        this.isDeleting = true;
        this.refresh();
    }

    cancelDelete()
    {
        this.isDeleting = false;
        this.refresh();
    }

    confirmDelete()
    {
        this.isDeleting = false;
        this.store.remove(this.store.selected);
        this.refresh();
    }

    /* SCREEN *****************************************************************/

    show()
    {
        this.isDeleting = false;
        this.refresh();
        this.element.hidden = false;
        this.preview.attachPointer(this.element.parentElement.querySelector("canvas"));
    }

    hide()
    {
        this.element.hidden = true;
        this.preview.detachPointer?.();
    }

    resize(width, height)
    {
        this.preview.resize(width, height);
    }

    update(delta)
    {
        this.preview.update(delta);
    }

    render(webgl)
    {
        this.preview.render(webgl);
    }

    dispose()
    {
        this.unsubscribe();
        this.preview.dispose();
        this.element.remove();
    }
}
