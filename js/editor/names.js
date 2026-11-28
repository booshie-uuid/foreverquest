// `names` maps an id to the name the catalogue gives it. A prefab variant,
// such as `pine.3` or `house.inn`, takes the name of its base.
export function of(id, names = {})
{
    const [base, variant] = id.split(".");
    const name = names[base] ?? friendly(base);

    if(variant === undefined) { return name; }

    return /^\d+$/.test(variant) ? name + " " + variant : name + " (" + friendly(variant) + ")";
}

// Splits a camel-case id into capitalised words, with numbers apart:
// `lampPost` is "Lamp Post" and `crate70` is "Crate 70".
export function friendly(id)
{
    const words = id.replace(/([a-z])([A-Z0-9])/g, "$1 $2").replace(/([0-9])([A-Za-z])/g, "$1 $2").split(" ");

    return words.map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(" ");
}
