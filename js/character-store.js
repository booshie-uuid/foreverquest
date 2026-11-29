import { Log } from "./log.js";

const KEY = "foreverquest.characters";
const OLD_KEY = "foreverquest.character";
const MAX_CHARACTERS = 6;

export class CharacterStore
{
    constructor(storage)
    {
        this.storage = storage;
        this.listeners = [];

        const record = this.read();

        this.characters = record.characters;
        this.selected = record.selected;
        this.zone = record.zone;
    }

    static get MAX()
    {
        return MAX_CHARACTERS;
    }

    get count()
    {
        return this.characters.length;
    }

    get isFull()
    {
        return this.characters.length >= MAX_CHARACTERS;
    }

    get(index)
    {
        return this.characters[index] ?? null;
    }

    list()
    {
        return [...this.characters];
    }

    onChange(listener)
    {
        this.listeners.push(listener);

        return () => { this.listeners = this.listeners.filter((entry) => entry !== listener); };
    }

    emitChange()
    {
        for(const listener of this.listeners) { listener(this); }
    }

    /* CHANGES ****************************************************************/

    save(index, appearance)
    {
        if(index === null && this.isFull) { return null; }

        const slot = index ?? this.characters.length;

        this.characters[slot] = appearance.toJSON();
        this.selected = slot;
        this.write();
        this.emitChange();

        return slot;
    }

    remove(index)
    {
        if(!this.characters[index]) { return; }

        this.characters.splice(index, 1);

        if(this.selected > index || this.selected === this.characters.length) { this.selected--; }

        this.write();
        this.emitChange();
    }

    select(index)
    {
        if(!this.characters[index] || this.selected === index) { return; }

        this.selected = index;
        this.write();
        this.emitChange();
    }

    selectZone(id)
    {
        if(this.zone === id) { return; }

        this.zone = id;
        this.write();
        this.emitChange();
    }

    /* STORAGE ****************************************************************/

    // A browser that kept one character under the old key starts with it.
    read()
    {
        const empty = { characters: [], selected: -1, zone: null };

        try
        {
            const text = this.storage?.getItem(KEY);

            if(text) { return CharacterStore.normalise(JSON.parse(text)); }

            const old = this.storage?.getItem(OLD_KEY);

            return old ? { ...empty, characters: [JSON.parse(old)], selected: 0 } : empty;
        }
        catch(error)
        {
            Log.warn("Could not read the saved characters; starting with none", error);

            return empty;
        }
    }

    static normalise(record)
    {
        const characters = Array.isArray(record?.characters) ? record.characters.filter((entry) => entry && typeof entry === "object").slice(0, MAX_CHARACTERS) : [];
        const isSelectable = Number.isInteger(record?.selected) && record.selected >= 0 && record.selected < characters.length;
        const zone = typeof record?.zone === "string" ? record.zone : null;

        return { characters, selected: isSelectable ? record.selected : Math.min(0, characters.length - 1), zone };
    }

    write()
    {
        if(!this.storage) { return; }

        try
        {
            this.storage.setItem(KEY, JSON.stringify({ characters: this.characters, selected: this.selected, zone: this.zone }));
        }
        catch(error)
        {
            Log.warn("Could not save the characters", error);
        }
    }
}
