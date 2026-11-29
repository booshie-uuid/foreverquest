import * as Controls from "./controls.js";
import * as PropMesher from "../render/prop-mesher.js";
import * as THREE from "three";
import { BlockBuilder } from "../geometry/block-builder.js";
import { CharacterModel } from "../character/character-model.js";
import { ClipPlayer } from "../kit/clip-player.js";

const PANEL_WIDTH = 380;
const NARROW_WIDTH = 760;

const POSES =
[
    { id: "idle", name: "Idle" },
    { id: "walk", name: "Walk" },
    { id: "run", name: "Run" },
];


/******************************************************************************/
/* CHARACTER PREVIEW                                                          */
/******************************************************************************/

export class CharacterPreview
{
    constructor(appearance, materials, prefabs, graphics)
    {
        this.materials = materials;
        this.prefabs = prefabs;
        this.graphics = graphics;
        this.pose = "idle";
        this.view = "body";
        this.yaw = 0.4;
        this.drag = null;
        this.detachPointer = null;

        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(28, 1, 0.05, 50);
        this.cameraTarget = new THREE.Vector3();
        this.model = new CharacterModel(appearance);
        this.animator = new ClipPlayer(this.model);

        this.buildScene();
        this.element = this.buildBar();
        this.unsubscribe = this.model.onChange(() => this.updateStats());
        this.updateStats();
    }

    /* SCENE ******************************************************************/

    buildScene()
    {
        const scene = this.scene;
        const moon = new THREE.DirectionalLight("#c4d0e6", 2.4);
        const fire = new THREE.PointLight("#ff9a40", 6, 6, 1.4);

        scene.background = new THREE.Color("#141518");
        scene.fog = new THREE.Fog("#141518", 7, 14);
        scene.add(new THREE.HemisphereLight("#8a94a8", "#2a2218", 1.9));

        moon.position.set(2.5, 5, 3.5);
        moon.castShadow = true;
        moon.shadow.mapSize.set(1024, 1024);
        moon.shadow.camera.left = -2;
        moon.shadow.camera.right = 2;
        moon.shadow.camera.top = 3;
        moon.shadow.camera.bottom = -1;
        moon.shadow.bias = -0.0006;
        scene.add(moon);

        fire.position.set(-1.8, 1.2, 1.4);
        scene.add(fire);

        scene.add(this.buildPedestal());
        scene.add(this.model.root);
    }

    buildPedestal()
    {
        const builder = new BlockBuilder();

        PropMesher.addPrefab(builder, this.materials.atlas, this.prefabs.pedestal, { x: 0, y: 0, z: 0, angle: 0, scale: 1 });

        const mesh = new THREE.Mesh(builder.build(), this.materials.world);

        mesh.receiveShadow = true;
        mesh.castShadow = true;

        return mesh;
    }

    /* BAR ********************************************************************/

    buildBar()
    {
        const bar = Controls.element("div", "panel preview-bar");
        const poses = Controls.element("div", "toggle-group");
        const views = Controls.element("div", "toggle-group");

        this.poseButtons = POSES.map((pose) => this.toggleButton(poses, pose.name, () => this.setPose(pose.id), pose.id === this.pose));
        poses.append(Controls.button("Wave", () => this.animator.wave(), "toggle"));

        this.viewButtons =
        [
            this.toggleButton(views, "Body", () => this.setView("body"), true),
            this.toggleButton(views, "Face", () => this.setView("face"), false),
        ];

        this.stats = Controls.element("span", "stats");
        this.toggles = Controls.graphicsToggles(this.graphics);
        bar.append(poses, views, this.toggles.element, this.stats);

        return bar;
    }

    toggleButton(group, text, onClick, isActive)
    {
        const node = Controls.button(text, onClick, "toggle");

        node.classList.toggle("is-active", isActive);
        group.append(node);

        return node;
    }

    setPose(poseId)
    {
        this.pose = poseId;
        this.poseButtons.forEach((node, i) => node.classList.toggle("is-active", POSES[i].id === poseId));
    }

    setView(viewId)
    {
        this.view = viewId;
        this.viewButtons[0].classList.toggle("is-active", viewId === "body");
        this.viewButtons[1].classList.toggle("is-active", viewId === "face");
    }

    setShown(isShown)
    {
        this.model.root.visible = isShown;
    }

    updateStats()
    {
        this.stats.textContent = this.model.triangleCount.toLocaleString("en-GB") + " triangles";
    }

    /* POINTER ****************************************************************/

    attachPointer(canvas)
    {
        const down = (event) =>
        {
            this.drag = { x: event.clientX };
            canvas.setPointerCapture?.(event.pointerId);
        };
        const move = (event) =>
        {
            if(!this.drag) { return; }

            this.yaw += (event.clientX - this.drag.x) * 0.012;
            this.drag.x = event.clientX;
        };
        const up = () =>
        {
            this.drag = null;
        };

        canvas.addEventListener("pointerdown", down);
        canvas.addEventListener("pointermove", move);
        window.addEventListener("pointerup", up);

        this.detachPointer = () =>
        {
            canvas.removeEventListener("pointerdown", down);
            canvas.removeEventListener("pointermove", move);
            window.removeEventListener("pointerup", up);
            this.detachPointer = null;
        };
    }

    /* FRAME ******************************************************************/

    resize(width, height)
    {
        this.camera.aspect = width / height;

        if(width >= NARROW_WIDTH)
        {
            this.camera.setViewOffset(width, height, -PANEL_WIDTH / 2, 0, width, height);
        }
        else
        {
            this.camera.setViewOffset(width, height, 0, height * 0.22, width, height);
        }

        this.camera.updateProjectionMatrix();
    }

    update(delta)
    {
        const speed = this.animator.speeds?.[this.pose] ?? 0;
        const plan = this.model.plan;
        const isFace = this.view === "face";
        const headY = plan.height - plan.headHeight * 0.5;
        const targetY = isFace ? headY : plan.height * 0.5;
        const distance = isFace ? plan.headHeight * 6 : plan.height * 2.6 + 1.2;
        const ease = Math.min(1, delta * 6);

        this.animator.update(delta, speed);
        this.model.root.rotation.y = this.yaw;

        this.cameraTarget.y += (targetY - this.cameraTarget.y) * ease;
        this.camera.position.lerp(new THREE.Vector3(0, targetY + distance * 0.12, distance), ease);
        this.camera.lookAt(this.cameraTarget);
    }

    render(webgl)
    {
        webgl.render(this.scene, this.camera);
    }

    dispose()
    {
        this.unsubscribe();
        this.detachPointer?.();
        this.toggles.dispose();
        this.model.dispose();
        this.scene.traverse((node) => node.geometry?.dispose());
        this.element.remove();
    }
}
