import * as Controls from "../ui/controls.js";


/******************************************************************************/
/* EDITOR PANEL                                                               */
/******************************************************************************/

export class EditorPanel
{
    constructor(container)
    {
        this.element = Controls.element("div", "editor");
        this.toolbar = Controls.element("div", "panel editor-bar");
        this.palette = Controls.element("div", "panel editor-palette");
        this.inspector = Controls.element("div", "panel editor-inspector");
        this.status = Controls.element("div", "panel editor-status");
        this.pins = Controls.element("div", "editor-pins");
        this.card = Controls.element("div", "panel editor-card");
        this.message = Controls.element("div", "editor-message");
        this.legend = Controls.element("div", "panel editor-legend");
        this.messageTimer = null;

        this.inspector.hidden = true;
        this.card.hidden = true;
        this.message.hidden = true;
        this.legend.hidden = true;
        this.element.hidden = true;
        this.element.append(this.pins, this.toolbar, this.palette, this.inspector, this.status, this.legend, this.card, this.message);
        container.append(this.element);
    }

    show()
    {
        this.element.hidden = false;
    }

    hide()
    {
        this.element.hidden = true;
    }

    dispose()
    {
        clearTimeout(this.messageTimer);
        this.element.remove();
    }

    /* TOOL BAR ***************************************************************/

    // `modes` and `settings` hold tabs { label, key, isOn, action, onClick },
    // with `key` shown on a key cap. `globals` is a list of groups of
    // buttons { label, key, isOn, isDisabled, action, onClick }. The row under
    // the tabs shows `tools`, a list of buttons, then `options`, a list of
    // { label, items } groups of buttons or { hint } texts.
    setToolbar({ modes = [], settings = [], globals = [], tools = [], options = [] })
    {
        const tabRow = Controls.element("div", "editor-tab-row");
        const globalRow = Controls.element("div", "editor-globals");
        const toolRow = Controls.element("div", "editor-tool-row");

        tabRow.append(...modes.map(EditorPanel.tab), Controls.element("span", "editor-tab-gap"), ...settings.map(EditorPanel.tab), Controls.element("span", "editor-spacer"), globalRow);
        globalRow.append(...EditorPanel.groups(globals));

        if(tools.length > 0) { toolRow.append(Controls.element("span", "editor-row-label", "Tool"), ...tools.map(EditorPanel.button)); }
        if(tools.length > 0 && options.length > 0) { toolRow.append(Controls.element("span", "editor-divider")); }

        options.forEach((group, i) =>
        {
            if(i > 0) { toolRow.append(Controls.element("span", "editor-sep")); }
            if(group.hint) { toolRow.append(Controls.element("span", "editor-row-hint", group.hint)); }
            if(group.label) { toolRow.append(Controls.element("span", "editor-row-label", group.label)); }

            toolRow.append(...(group.items ?? []).map(EditorPanel.button));
        });

        this.toolbar.replaceChildren(tabRow, toolRow);
    }

    static tab({ label, key, isOn = false, action, onClick })
    {
        const tab = Controls.button("", onClick, "editor-tab");

        if(key) { tab.append(Controls.element("span", "editor-cap", key)); }

        tab.append(label);
        tab.classList.toggle("is-on", isOn);
        tab.dataset.action = action;

        return tab;
    }

    static groups(groups)
    {
        const parts = [];

        groups.forEach((group, i) =>
        {
            if(i > 0) { parts.push(Controls.element("span", "editor-sep")); }

            parts.push(...group.map(EditorPanel.button));
        });

        return parts;
    }

    static button({ label, key, isOn = false, isDisabled = false, isWarning = false, action, onClick })
    {
        const button = Controls.button(label, onClick, "editor-button");

        button.classList.toggle("is-on", isOn);
        button.classList.toggle("is-warning", isWarning);
        button.disabled = isDisabled;

        if(action) { button.dataset.action = action; }
        if(key) { button.append(Controls.element("kbd", "", key)); }

        return button;
    }

    /* PALETTE ****************************************************************/

    // `items` holds { id, code, label, title, swatch, count, isOn } with
    // `swatch` an image URL or null, `code` the id the content knows it by,
    // `title` its tooltip and `count` the members of the family it stands
    // for; `tabs` holds { label, isOn, onClick }; `filters` holds rows of
    // { key, choices, value, onChange } with `choices` as [value, text]
    // pairs. `back` holds { label, title, onClick } for a row that leaves an
    // open family. `reveal` is the id of an item to scroll into view.
    // `content` holds nodes a tool built itself, shown in place of the items.
    setPalette({ title, tabs = [], items = [], onPick, hint = "", footer = "", search = null, filters = [], back = null, reveal = null, content = null })
    {
        const heading = Controls.element("h3", "", title);
        const tabRow = Controls.element("div", "editor-tabs");
        const list = Controls.element("div", items.some((item) => item.swatch) ? "editor-tiles" : "editor-list");
        const parts = [heading];

        if(content)
        {
            const scroll = Controls.element("div", "editor-form");
            const top = this.palette.querySelector(".editor-form")?.scrollTop ?? 0;

            scroll.append(...content);
            this.palette.replaceChildren(heading, scroll, ...(hint ? [Controls.element("div", "editor-hint", hint)] : []));
            scroll.scrollTop = top;
            return;
        }

        for(const tab of tabs) { tabRow.append(EditorPanel.button({ label: tab.label, isOn: tab.isOn, onClick: tab.onClick })); }

        if(search)
        {
            const input = Controls.element("input", "editor-search");

            input.placeholder = "Search…";
            input.value = search.value;
            input.addEventListener("input", () => search.onInput(input.value));
            parts.push(input);
        }

        for(const row of filters) { parts.push(EditorPanel.filterRow(row)); }
        if(tabs.length > 0) { parts.push(tabRow); }
        if(back) { parts.push(EditorPanel.backRow(back)); }

        for(const item of items) { list.append(EditorPanel.entry(item, onPick)); }

        parts.push(list);

        if(hint) { parts.push(Controls.element("div", "editor-hint", hint)); }
        if(footer) { parts.push(Controls.element("div", "editor-hint editor-footer", footer)); }

        const focused = document.activeElement?.classList.contains("editor-search");
        const scrolled = this.palette.querySelector(".editor-list, .editor-tiles")?.scrollTop ?? 0;

        this.palette.replaceChildren(...parts);
        list.scrollTop = scrolled;

        if(reveal !== null) { list.querySelector("[data-id=\"" + CSS.escape(String(reveal)) + "\"]")?.scrollIntoView({ block: "nearest" }); }

        if(focused)
        {
            const input = this.palette.querySelector(".editor-search");

            input.focus();
            input.setSelectionRange(input.value.length, input.value.length);
        }
    }

    static entry(item, onPick)
    {
        const entry = Controls.element("button", item.swatch ? "editor-tile" : "editor-item", item.swatch ? "" : item.label);

        entry.type = "button";
        entry.title = item.title ?? item.label;
        entry.dataset.id = item.id;
        entry.classList.toggle("is-on", item.isOn);
        entry.addEventListener("click", () => onPick(item.id));

        if(item.code) { entry.dataset.code = item.code; }

        if(item.swatch)
        {
            const icon = Controls.element("span", "editor-tile-icon");

            icon.style.backgroundImage = "url(" + item.swatch + ")";
            entry.append(icon, Controls.element("span", "editor-tile-name", item.label));
        }

        if(item.count) { entry.append(Controls.element("span", "editor-tile-count", "+" + item.count)); }

        return entry;
    }

    static backRow({ label, title, onClick })
    {
        const row = Controls.element("div", "editor-back");

        row.append(EditorPanel.button({ label: "‹ " + label, action: "palette-back", onClick }), Controls.element("b", "", title));

        return row;
    }

    static filterRow(filters)
    {
        const row = Controls.element("div", "editor-filters");

        for(const filter of filters)
        {
            const select = Controls.element("select", "editor-choice");

            for(const [value, text] of filter.choices)
            {
                const option = Controls.element("option", "", text);

                option.value = value;
                select.append(option);
            }

            select.value = filter.value;
            select.dataset.key = filter.key;
            select.addEventListener("change", () => filter.onChange(select.value));
            row.append(select);
        }

        return row;
    }

    /* INSPECTOR **************************************************************/

    // `rows` holds [label, value, isChanged]; `actions` holds button items;
    // `content` holds nodes a tool built itself, and `isWide` widens the
    // panel for them.
    setInspector(selected)
    {
        if(!selected)
        {
            this.inspector.hidden = true;
            return;
        }

        const { title, detail, rows = [], note, actions, more, content = [], isWide = false } = selected;
        const parts = [Controls.element("h3", "", title)];

        this.inspector.classList.toggle("is-wide", isWide);

        if(detail) { parts.push(Controls.element("div", "editor-hint", detail)); }

        for(const [label, value, isChanged] of rows)
        {
            const row = Controls.element("div", "editor-row");

            row.append(Controls.element("b", "", label), Controls.element("span", isChanged ? "is-changed" : "", value));
            parts.push(row);
        }

        if(note) { parts.push(Controls.element("div", "editor-hint is-changed", note)); }

        parts.push(...content);

        for(const group of [actions, more].filter((items) => items?.length > 0))
        {
            const row = Controls.element("div", "editor-actions");

            for(const item of group) { row.append(EditorPanel.button(item)); }

            parts.push(row);
        }

        this.inspector.replaceChildren(...parts);
        this.inspector.hidden = false;
    }

    /* STATUS *****************************************************************/

    setStatus(parts, unsaved)
    {
        const items = parts.map((text) => Controls.element("span", "", text));

        if(unsaved) { items.push(Controls.element("span", "editor-dirty", unsaved)); }

        this.status.replaceChildren(...items);
    }

    // `legend` holds { title, colours }, one colour a level from 0, or null.
    setLegend(legend)
    {
        this.legend.hidden = !legend;

        if(!legend) { return; }

        const swatches = legend.colours.map((colour, level) =>
        {
            const swatch = Controls.element("span", "editor-legend-swatch", String(level));

            swatch.style.background = colour;
            swatch.classList.toggle("is-light", level >= legend.colours.length / 2);

            return swatch;
        });

        this.legend.replaceChildren(Controls.element("b", "", legend.title), ...swatches);
    }

    say(text)
    {
        clearTimeout(this.messageTimer);
        this.message.textContent = text;
        this.message.hidden = false;
        this.messageTimer = setTimeout(() => { this.message.hidden = true; }, 5000);
    }

    /* NOTES ******************************************************************/

    // `pins` holds { id, label, x, y, status, onClick } in screen pixels.
    setPins(pins)
    {
        while(this.pins.children.length > pins.length) { this.pins.lastChild.remove(); }
        while(this.pins.children.length < pins.length)
        {
            const pin = Controls.element("button", "editor-pin");

            pin.type = "button";
            pin.addEventListener("click", () => pin.onPick?.());
            this.pins.append(pin);
        }

        pins.forEach((spec, i) =>
        {
            const pin = this.pins.children[i];

            pin.textContent = spec.label;
            pin.dataset.status = spec.status;
            pin.style.left = spec.x + "px";
            pin.style.top = spec.y + "px";
            pin.onPick = spec.onClick;
        });
    }

    // `note` holds { title, text, isEditable, reply, detail, actions }, or
    // { title, content, actions } with nodes the caller built; null closes the
    // card. `onText(text)` follows the note's text as it is typed.
    setCard(note, onText = null)
    {
        if(!note)
        {
            this.card.hidden = true;
            return;
        }

        const parts = [Controls.element("h3", "", note.title)];

        if(note.content)
        {
            parts.push(...note.content);
        }
        else if(note.isEditable)
        {
            const text = Controls.element("textarea", "editor-note-text");

            text.value = note.text;
            text.placeholder = "What should change here?";
            text.addEventListener("input", () => onText?.(text.value));
            parts.push(text);
            setTimeout(() => text.focus(), 0);
        }
        else
        {
            parts.push(Controls.element("div", "editor-note-body", note.text));
        }

        if(note.reply) { parts.push(Controls.element("div", "editor-reply", "Claude Code: " + note.reply)); }
        if(note.detail) { parts.push(Controls.element("div", "editor-hint", note.detail)); }

        const row = Controls.element("div", "editor-actions");

        for(const item of note.actions) { row.append(EditorPanel.button(item)); }

        parts.push(row);
        this.card.replaceChildren(...parts);
        this.card.hidden = false;
    }
}
