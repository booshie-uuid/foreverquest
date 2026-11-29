import * as Controls from "./controls.js";
import { Appearance } from "../character/appearance.js";
import { CharacterPreview } from "./character-preview.js";
import { Random } from "../util/random.js";

const TABS =
[
    { id: "body", name: "Body" },
    { id: "head", name: "Head" },
    { id: "gear", name: "Gear" },
];


/******************************************************************************/
/* CREATOR SCREEN                                                             */
/******************************************************************************/

export class CreatorScreen
{
    constructor(container, library, materials, prefabs, graphics)
    {
        this.library = library;
        this.draft = new Appearance(library);
        this.onConfirm = null;
        this.onCancel = null;
        this.tab = "body";
        this.preview = new CharacterPreview(this.draft, materials, prefabs, graphics);

        this.element = this.buildDom();
        container.append(this.element);

        this.unsubscribe = this.draft.onChange((look, key) => this.onDraftChange(key));
        this.renderTab();
        this.hide();
    }

    get model()
    {
        return this.preview.model;
    }

    open(data, { confirmLabel, onConfirm, onCancel })
    {
        this.onConfirm = onConfirm;
        this.onCancel = onCancel;
        this.draft.replace(data);
        this.confirmButton.textContent = confirmLabel;
        this.confirmButton.disabled = false;
        this.renderTab();
    }

    /* DOM ********************************************************************/

    buildDom()
    {
        const root = Controls.element("div", "creator");
        const panel = Controls.element("aside", "panel creator-panel");
        const tabs = Controls.element("nav", "tabs");

        panel.append(Controls.element("h1", "title", "ForeverQuest"), Controls.element("p", "subtitle", "Shape your hero"));

        this.tabButtons = TABS.map((tab) =>
        {
            const node = Controls.button(tab.name, () => this.selectTab(tab.id), "tab");

            node.dataset.tab = tab.id;
            tabs.append(node);

            return node;
        });

        this.tabBody = Controls.element("div", "tab-body");
        this.confirmButton = Controls.button("Save Character", () => this.onConfirm(this.draft), "button primary");
        this.cancelButton = Controls.button("Cancel", () => this.onCancel(), "button");
        this.confirmButton.dataset.action = "confirm";
        this.cancelButton.dataset.action = "cancel-creator";

        const actions = Controls.element("div", "creator-actions");
        const randomButton = Controls.button("Randomise", () => this.randomise(), "button");

        randomButton.dataset.action = "randomise";
        actions.append(randomButton, this.cancelButton, this.confirmButton);
        panel.append(tabs, this.tabBody, actions);
        root.append(panel, this.preview.element);

        return root;
    }

    selectTab(tabId)
    {
        this.tab = tabId;
        this.renderTab();
    }

    renderTab()
    {
        for(const node of this.tabButtons) { node.classList.toggle("is-active", node.dataset.tab === this.tab); }

        const rows = this.tab === "body" ? this.bodyRows() : this.tab === "head" ? this.headRows() : this.gearRows();

        this.tabBody.replaceChildren(...rows);
    }

    bodyRows()
    {
        const look = this.draft;

        return [
            Controls.textInput("Name", look.get("name"), (value, input) => this.rename(value, input), "name"),
            this.optionStepper("Race", "body"),
            this.optionStepper("Body", "variant"),
            Controls.slider("Height", look.get("height"), (value) => look.set("height", value), "height"),
            Controls.slider("Build", look.get("build"), (value) => look.set("build", value), "build"),
            Controls.swatches("Skin", look.choices("skin"), look.get("skin"), (colour) => look.set("skin", colour), "skin"),
        ];
    }

    headRows()
    {
        const look = this.draft;

        return [
            this.optionStepper("Face", "face"),
            this.optionStepper("Nose", "nose"),
            Controls.swatches("Eyes", look.choices("eyes"), look.get("eyes"), (colour) => look.set("eyes", colour), "eyes"),
            this.optionStepper("Hair", "hair"),
            Controls.swatches("Hair Colour", look.choices("hairColour"), look.get("hairColour"), (colour) => look.set("hairColour", colour), "hairColour"),
            this.optionStepper("Beard", "beard"),
            this.optionStepper("Markings", "markings"),
        ];
    }

    gearRows()
    {
        const rows = [];

        for(const slot of this.draft.gearSlots)
        {
            const gear = this.draft.equipped(slot.id);
            const item = this.library.part(slot.id, gear.item);
            const group = Controls.element("div", "gear-slot");

            group.append(Controls.stepper(slot.name, item.name, (direction) => this.cycleItem(slot.id, direction), "slot-" + slot.id));

            if(item.tints.primary)
            {
                const colours = Appearance.tintChoices(this.library, slot.id, item.id, "primary");

                group.append(Controls.swatches("Colour", colours, gear.colour, (colour) => this.draft.tint(slot.id, "primary", colour), "tint-" + slot.id));
            }

            if(item.tints.trim)
            {
                const trims = Appearance.tintChoices(this.library, slot.id, item.id, "trim");

                group.append(Controls.swatches("Trim", trims, gear.trim, (colour) => this.draft.tint(slot.id, "trim", colour), "trim-" + slot.id));
            }

            rows.push(group);
        }

        return rows;
    }

    optionStepper(label, key)
    {
        const option = this.optionsFor(key).find((entry) => entry.id === this.draft.get(key));
        const text = key === "face" ? option.id + " · " + option.name : option.name;

        return Controls.stepper(label, text, (direction) => this.cycle(key, direction), key);
    }

    optionsFor(key)
    {
        if(key === "body") { return this.library.playableBodies; }
        if(key === "variant") { return this.draft.body.variants; }

        return this.library.partsFor(key);
    }

    /* CHANGES ****************************************************************/

    cycle(key, direction)
    {
        const choices = this.draft.choices(key);
        const index = choices.indexOf(this.draft.get(key));

        this.draft.set(key, choices[(index + direction + choices.length) % choices.length]);
    }

    cycleItem(slot, direction)
    {
        const items = this.library.partsFor(slot);
        const index = items.findIndex((item) => item.id === this.draft.equipped(slot).item);

        this.draft.equip(slot, items[(index + direction + items.length) % items.length].id);
    }

    rename(value, input)
    {
        const isValid = Appearance.isValid(this.library, "name", value, this.draft.get("body"));

        input.classList.toggle("is-invalid", !isValid);
        this.confirmButton.disabled = !isValid;

        if(isValid) { this.draft.set("name", value); }
    }

    randomise()
    {
        const random = new Random(Date.now());

        this.draft.replace({ ...Appearance.randomData(this.library, random), name: this.draft.get("name") });
    }

    onDraftChange(key)
    {
        if(key === "name" || key === "height" || key === "build") { return; }

        this.renderTab();
    }

    /* SCREEN *****************************************************************/

    show()
    {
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
