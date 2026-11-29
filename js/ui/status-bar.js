import * as Controls from "./controls.js";

const INTERVAL_MS = 1000;

export class StatusBar
{
    constructor(container, app)
    {
        this.app = app;
        this.element = Controls.element("div", "panel status-bar");
        this.context = Controls.element("div", "status-context");
        this.stats = Controls.element("div", "frame-stats");
        this.lastFrames = app.renderer.frameCount;
        this.lastTime = performance.now();
        this.timer = setInterval(() => this.refresh(), INTERVAL_MS);

        this.element.append(this.context, this.stats);
        container.append(this.element);
    }

    setContext(parts, unsaved = "")
    {
        const items = parts.map((text) => Controls.element("span", "", text));

        if(unsaved) { items.push(Controls.element("span", "status-dirty", unsaved)); }

        this.context.replaceChildren(...items);
    }

    refresh()
    {
        const renderer = this.app.renderer;
        const now = performance.now();
        const fps = ((renderer.frameCount - this.lastFrames) * 1000) / (now - this.lastTime);
        const info = renderer.webgl.info.render;
        const zone = this.app.game?.zone;

        this.lastFrames = renderer.frameCount;
        this.lastTime = now;
        this.stats.textContent = Math.round(fps) + " fps · " + Math.round(info.triangles / 1000) + "k triangles · " + info.calls + " draws" + (zone ? " · " + zone.regions.size + " regions" : "");
    }

    dispose()
    {
        clearInterval(this.timer);
        this.element.remove();
    }
}
