import { PaletteFilter } from "./palette-filter.js";

const ACTIONS = [["add", "Add"], ["remove", "Remove"], ["replace", "Replace"]];
const SIZES = [[1, "1"], [3, "3×3"], [5, "5×5"], ["box", "Box"]];
const RECENT = 10;
const RECENT_TYPE = "recent";
const MAX_BOX = 40000;


/******************************************************************************/
/* CUBE TOOL                                                                  */
/******************************************************************************/

export class CubeTool
{
    constructor(editor)
    {
        this.editor = editor;
        this.action = "add";
        this.size = 1;
        this.block = editor.blockNumbers.find((number) => editor.blocks.block(number).id === "cobble") ?? editor.blockNumbers[0];
        this.filter = new PaletteFilter({ types: editor.content.catalogue.blockTypes, packs: editor.content.catalogue.packs, entries: editor.content.catalogue.blocks, extras: [[RECENT_TYPE, "Recent"]] });
        this.recent = [];
        this.family = null;
        this.search = "";
        this.revealing = null;
        this.boxStart = null;
        this.target = null;
    }

    get name()
    {
        return "cubes";
    }

    toolbar()
    {
        const actions = ACTIONS.map(([id, label]) => ({ label, isOn: this.action === id, action: "cube-" + id, onClick: () => this.setAction(id) }));
        const sizes = SIZES.map(([id, label]) => ({ label, isOn: this.size === id, action: "size-" + id, onClick: () => this.setSize(id) }));

        return { tools: actions, options: [{ label: "Size", items: sizes }] };
    }

    setAction(action)
    {
        this.action = action;
        this.editor.redraw();
    }

    disarm()
    {
        if(this.action === null) { return false; }

        this.action = null;
        this.boxStart = null;

        return true;
    }

    cycle()
    {
        const index = ACTIONS.findIndex(([id]) => id === this.action);

        this.setAction(ACTIONS[(index + 1) % ACTIONS.length][0]);
    }

    setSize(size)
    {
        this.size = size;
        this.boxStart = null;
        this.editor.redraw();
    }

    palette()
    {
        const editor = this.editor;
        const idOf = (number) => editor.blocks.block(number).id;
        const ids = editor.blockNumbers.map(idOf);
        const chosen = editor.blocks.block(this.block);
        const reveal = this.revealing;

        if(this.family !== null && this.filter.shown(ids, this.family).length === 0) { this.family = null; }

        this.revealing = null;

        return {
            title: "Blocks",
            search: { value: this.search, onInput: (text) => this.setSearch(text) },
            filters: [this.filter.fields(ids, () => this.editor.redraw())],
            back: this.isFlat || this.family === null ? null : { label: "Back", title: editor.blockName(this.family), onClick: () => this.openFamily(null) },
            reveal,
            items: this.shown().map((number) => this.itemOf(number, ids)),
            onPick: (number) => this.choose(number, true),
            hint: "Click a block with a count to see its variants. The wheel steps through the blocks shown; middle-click a cube to pick its block.",
            footer: "Selected: " + editor.blockName(chosen.id) + " · " + chosen.kind + (chosen.light ? " · light " + chosen.light : ""),
        };
    }

    get isFlat()
    {
        return this.filter.type === RECENT_TYPE || this.search !== "";
    }

    shown()
    {
        const editor = this.editor;
        const idOf = (number) => editor.blocks.block(number).id;
        const search = this.search.toLowerCase();
        const isFound = (number) => idOf(number).toLowerCase().includes(search) || editor.blockName(idOf(number)).toLowerCase().includes(search);

        if(this.filter.type === RECENT_TYPE) { return this.recent.filter((number) => this.filter.matches(idOf(number)) && isFound(number)); }
        if(this.isFlat) { return editor.blockNumbers.filter((number) => this.filter.matches(idOf(number)) && isFound(number)); }

        const shown = new Set(this.filter.shown(editor.blockNumbers.map(idOf), this.family));

        return editor.blockNumbers.filter((number) => shown.has(idOf(number)));
    }

    itemOf(number, ids)
    {
        const id = this.editor.blocks.block(number).id;
        const name = this.editor.blockName(id);
        const count = this.isFlat || this.family !== null ? 0 : this.filter.membersOf(id, ids).length;

        return { id: number, code: id, label: name, title: name + " (" + id + ")", swatch: this.editor.icon(number), count, isOn: number === this.block };
    }

    openFamily(id)
    {
        this.family = id;
        this.editor.redraw();
    }

    setSearch(text)
    {
        this.search = text;
        this.editor.redraw();
    }

    choose(number, isClicked = false)
    {
        const id = this.editor.blocks.block(number).id;
        const ids = this.editor.blockNumbers.map((each) => this.editor.blocks.block(each).id);

        if(isClicked && !this.isFlat && this.family === null && this.filter.membersOf(id, ids).length > 0) { this.family = id; }

        this.block = number;
        this.recent = [number, ...this.recent.filter((entry) => entry !== number)].slice(0, RECENT);
        this.revealing = number;
        this.editor.redraw();
    }

    wheel(factor)
    {
        const shown = this.shown();
        const at = shown.indexOf(this.block);

        if(shown.length === 0) { return; }

        this.choose(shown[(at + (factor > 1 ? 1 : -1) + shown.length) % shown.length]);
    }

    /* TARGET *****************************************************************/

    hover(hit)
    {
        this.target = null;

        if(!hit || this.action === null)
        {
            this.editor.marks.hideGhost();
            return;
        }

        const isAdding = this.action === "add" && hit.normal;
        const cell = isAdding ? hit.cell.map((value, axis) => value + hit.normal[axis]) : hit.cell;
        const box = this.boxOf(cell, hit.normal ?? [0, 1, 0]);

        this.target = { cell, box };
        this.editor.marks.showGhost(box, this.action);
    }

    boxOf(cell, normal)
    {
        if(this.size === "box")
        {
            const start = this.boxStart ?? cell;

            return [0, 1, 2].map((axis) => Math.min(start[axis], cell[axis])).concat([0, 1, 2].map((axis) => Math.max(start[axis], cell[axis])));
        }

        const reach = (this.size - 1) / 2;
        const spread = normal.map((value) => (value === 0 ? reach : 0));

        return [0, 1, 2].map((axis) => cell[axis] - spread[axis]).concat([0, 1, 2].map((axis) => cell[axis] + spread[axis]));
    }

    click()
    {
        if(!this.target) { return; }

        if(this.size === "box" && !this.boxStart)
        {
            this.boxStart = this.target.cell;
            this.editor.panel.say("Box started. Click the opposite corner to fill it, or Escape to cancel.");
            return;
        }

        const [x0, y0, z0, x1, y1, z1] = this.target.box;
        const count = (x1 - x0 + 1) * (y1 - y0 + 1) * (z1 - z0 + 1);

        this.boxStart = null;

        if(count > MAX_BOX)
        {
            this.editor.panel.say("That box holds " + count + " cubes; the most at once is " + MAX_BOX + ".");
            return;
        }

        const block = this.action === "remove" ? 0 : this.block;
        const cells = [];

        for(let y = y0; y <= y1; y++)
        {
            for(let z = z0; z <= z1; z++)
            {
                for(let x = x0; x <= x1; x++)
                {
                    const old = this.editor.zone.blockAt(x, y, z);
                    const isOpen = old === 0 || this.editor.blocks.isLiquid(old);
                    const isChanged = this.action === "add" ? isOpen && old !== block : old !== 0 && old !== block;

                    if(isChanged) { cells.push([x, y, z, block]); }
                }
            }
        }

        if(cells.length > 0) { this.editor.placeCubes(cells); }
    }

    // The middle button picks the block under the pointer.
    pick(hit)
    {
        const block = hit ? this.editor.zone.blockAt(...hit.cell) : 0;

        if(block === 0 || !this.editor.blockNumbers.includes(block)) { return; }

        const id = this.editor.blocks.block(block).id;

        this.filter.reveal(id);
        this.family = this.filter.parentOf(id) !== null && this.filter.matches(this.filter.parentOf(id)) ? this.filter.parentOf(id) : null;

        if(!(id + " " + this.editor.blockName(id)).toLowerCase().includes(this.search.toLowerCase())) { this.search = ""; }

        this.choose(block);
    }

    key(code)
    {
        if(code !== "Escape" || !this.boxStart) { return false; }

        this.boxStart = null;
        this.editor.panel.say("Box cancelled.");

        return true;
    }
}
