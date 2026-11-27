# World

A zone is content: a folder in [content/zones/](../content/zones/) that holds a zone file and the zone's cubes. The zone file lists its lighting, its people and the props placed on it. The props are prefabs, built from blocks by the functions in [content/art/props.js](../content/art/props.js) and listed in [content/props/prefabs.js](../content/props/prefabs.js). The bake checks every zone and prefab, builds each zone's cubes, and writes them to `assets/`. The game loads a zone's baked files, holds its data in [ZoneData](../js/sim/zone-data.js), and draws it with [ZoneView](../js/render/zone-view.js).

Four zones exist: Hearthmere, the village; the Test Field, a small zone that the tests travel to; the Hearthmere Test Field, which lays out the Hearthmere kit; and the Expanse, a generated zone one kilometre square that tests how far the engine stretches. Hearthmere was rebuilt for the cube world on 25 November 2026 as a walled village 192 metres square, laid out from the creator's plan, with its buildings from the building kit.

## Cubes and Cells

The world is built from cubes 1/3 metre on a side, the size of a character's head. A cell is one cube's place in the zone, counted in whole numbers: x and z from the zone's -x and -z edges, and y up from the bottom of the zone. Metres appear only where the game needs them, so cell positions never gather rounding error.

| Unit | Size |
|---|---|
| Cell | 1/3 metre; three cells make a metre |
| Chunk | 32 by 32 by 32 cells, 10 2/3 metres a side; the unit of storage and drawing |
| Region | 256 by 256 columns of cells, 85 1/3 metres a side; the unit of a terrain image, a locked file and a baked file |

Each cell holds one block type, or air. [Adding a Block Type](assets.md#adding-a-block-type) describes block types.

## Zone Folders

A zone folder holds `zone.json` and the zone's terrain. Regions are named `<x>-<z>` from region `0-0` at the -x, -z corner; a region at the +x or +z edge is as wide or deep as the columns left. The zone file is JSON, with each prop on one line, so a diff shows what changed.

| Field | Holds |
|---|---|
| `id`, `name` | The zone's id, which matches its folder, and the name the game shows |
| `welcome` | Optional lines the chat shows when the player arrives |
| `columns` | The width and depth in cells, a whole multiple of 32 |
| `height` | The height in cells, a whole multiple of 32 up to 256 |
| `base` | The cell whose bottom is at height 0 in metres |
| `water` | The cell below which every empty cell of a column fills with water |
| `ground` | Only for a terrain script or terrain images, before the terrain is locked: the ground layers `{ top, under }`, two solid block types each, that the terrain source refers to by index |
| `terrain` | Only before the terrain is locked: the zone's terrain recipe; see [Terrain Recipes](#terrain-recipes) |
| `lighting` | The sky, fog, hemisphere and moon colours and strengths, and optionally height fog (`fog.height`), the stepped light ramps (`steps`), the base level (`ambient`) and daylight (`day`) |
| `weathering` | Optional. `{ age }`, how weathered the zone is, from 0 (new, the default) to 100; see [Weathering](#weathering) |
| `spawn` | Where the player arrives, in metres, and the heading they face |
| `people` | The residents and the crowd; see [People](#people) |
| `props` | Prefab placements `{ prefab, x, z, angle, scale, age, parts }` and runs `{ run, points }`, in metres; a placement's `age` overrides the zone's over the columns its prefab covers, and its `parts` change the objects a building places, as [Building Parts and Layouts](editor.md#building-parts-and-layouts) describes |
| `showcase` | Optional. `{ pack, x, z }`, a pack to lay out from the corner at x, z, in metres; see [Showcases](#showcases) |

### Showcases

A zone's `showcase` lays out every block and piece of a pack from [content/catalogue.js](../content/catalogue.js), so a new piece shows after the next bake without being placed by hand. The Hearthmere Test Field, `?zone=kitfield`, shows the `hearthmere` pack on flat ground.

1. A room of stone, with a plank floor, a slate roof and a doorway 4 cubes wide facing +z, stands at the corner. A candelabra in each corner lights it. Inside, a small sample of each of the pack's blocks stands in rows, followed by each of its objects, so they can be judged by lamplight.
2. In the open, south of the room, a sample wall 4 cubes wide and 6 high shows each block, so it can be judged by day and by moonlight.
3. The pack's prefabs and objects follow in rows, one or more for each type in the catalogue's order.

The bake adds these placements after the zone's own `props`, and names each prefab it makes with `showcase.` first, such as `showcase.room` and `showcase.brass`. The editor shows them, but refuses to move or delete them, as the catalogue places them.

### Terrain Sources and Locked Cubes

A new zone's terrain starts as a source. The zone editor's New zone form starts every zone from a terrain recipe in the zone file, which [Terrain Recipes](#terrain-recipes) describes. Two older sources remain: `terrain.js`, a script whose `column(zone, x, z)` returns a column's `[surface, ground]` and draws its randomness from seeded noise in [content/art/noise.js](../content/art/noise.js), and a `terrain` folder with one image per region, `<x>-<z>.png`.

Once the terrain is right, a builder locks it in, with Lock in in the [zone editor](editor.md#terrain) or with the command:

```sh
node tools/lock-terrain.js <zone id>
```

The command writes the zone's terrain, without its props, to a `regions` folder: one file per region in the region format described in [Baked Zones](#baked-zones), and `blocks.json`, the block ids that the files' block numbers stand for in order. A zone locked from a terrain recipe also keeps the recipe's bounds there, in `bounds.json`. It then deletes the terrain source and the zone file's `ground` list and `terrain` recipe. From then on the cubes are the zone's source: the bake reads them in place of running the script, numbers their blocks as the current bake does, and builds the props over them. Hearthmere, the Expanse and the test field are locked. `node tools/region-text.js <file>` prints a region file as text, one line of block runs per chunk, for review.

A terrain image gives each column two values. Red is the column's surface, the cell above its top solid cell. Green is the index of its ground layer. The bake fills each column from the bottom: rock, then three cells of the ground's `under` block, then its `top` block, then water up to the `water` cell. On high ground, 12 cells or more above the base, and on the face of a drop of more than four cells, the three cells under the top are rock. In a zone with a terrain recipe, the generator also gives the cell each cliff column rises from, and the bake fills a cliff column below its top with the same grading as its ground: earth near the foot, patches of rock higher up, and rock alone from 18 metres. The `rock` block's texture is `crag`, weathered rock with cracks and lichen.

A placement stands its prefab on the terrain under it, or a building with a door on the ground in front of its door, turned by `angle` radians about y, to the nearest quarter turn, and scaled by `scale`, which defaults to 1. The bake fails on a recipe that [Recipe.check](../tools/terrain/recipe.js) rejects, a missing or wrongly sized terrain image, a missing locked region, a locked block id that no longer exists, a zone with both locked cubes and a terrain source or recipe, a column taller than the zone or with an unknown ground index, a ground block that is not solid, an unknown prefab, a prop or spawn outside the zone, and an unknown resident or archetype.

### Terrain Recipes

A recipe is the zone file's `terrain` field: `{ base, edges, features }`. [Generator.generate](../tools/terrain/generator.js) runs it in this order:

1. The base gives every column a height in metres above the base cell. [content/terrain/bases.js](../content/terrain/bases.js) holds the bases: `flat`, at a set height, and `hills`, the Expanse's rolling hills, with a seed, a hill height, a height for the narrow crests that ridges add along winding lines, and a hill size. A new zone's hills start 5 metres high, with no crests.
2. The edges close each side, `north` (-z), `east` (+x), `south` (+z) and `west` (-x). An edge is `none`, `cliffs` or `water`. Cliffs lift a band of `band` metres into a wall `height` metres high with a ragged line, whose height wanders along it and steps in ledges of 4 metres, then climbs on to the zone's edge. At the cliffs' foot a gentle slope of earth and grass rises up to `foot` metres, a cube at a time, over the first quarter of the band, and the rock face stands on it. A water edge sinks its band 3 metres below the water. Movement already refuses water and the last 2 metres of a zone. Along a cliff side the generator also gives the zone bounds: for each metre along the side, the distance in from the edge of the innermost point where the rock face rises 3 metres or more above the slope at its foot, so a player can climb the foot of the cliffs but never reach a point to look over them. Only a pass opens a way through, with its floor open to the edge; a river or another feature that cuts through the cliffs leaves the bounds where the cliffs stood.
3. The features apply in the order the list gives them. Each feature's position is in metres from the zone's middle.
4. The generator chooses each column's ground from the finished shape: on the cliffs, earth and grass at their foot turning to rock by seeded patches between 1 and 18 metres above it, and rock alone above that; elsewhere rock on a slope of 2 metres a metre or more, mud on river banks and passes, sand on shores up to 0.4 metres above the water, and grass, moss or mud elsewhere, by seeded dampness.

| Feature | Fields | Effect |
|---|---|---|
| `flat` | `x`, `z`, `width`, `length`, `level`, `height`, `blend`, `roll` | Levels a box with rounded corners, with a gentle roll of up to `roll` metres, and blends it into the ground around it over `blend` metres. A `level` of `ground` takes the average height of the dry ground it replaces; `water` sets it `height` metres above the water. Ground under the water stays, so a flat area beside a lake, a river or a water edge does not fill it; instead it slopes down to a beach a cube above the water, over 4 metres for each metre it stands above the water and at least 6 metres |
| `basin` | `x`, `z`, `width`, `length`, `floor`, `drop`, `blend` | Sinks a box with an uneven, rounded outline, blended the same way. A `floor` of `water` makes a lake, whose bed lies `drop` metres below the water; `ground` makes a dry hollow, whose bed lies `drop` metres below the average height of the ground it replaces |
| `rise` | `x`, `z`, `width`, `length`, `height`, `blend` | Raises a box by `height` metres, blended the same way |
| `river` | `points`, `width`, `valley`, `start`, `end` | Carves a channel 1.5 metres below the water along the points, with banks that rise to the ground over `valley` metres. Its width wanders between 70 and 130 percent of `width` along its course, and returns to `width` over 15 metres at each end |
| `hilly` | `x`, `z`, `width`, `length`, `height`, `size`, `blend` | Adds hills `height` metres from valley to top and `size` metres apart inside a box with an uneven, rounded outline, blended over `blend` metres. The hills are centred on the ground already there, so the area keeps its average height; their valleys ease towards 1 metre above the water and never flood, and ground already under the water stays |
| `hillyBand` | `points`, `width`, `height`, `size`, `blend` | Adds the same hills along a band `width` metres wide that follows the points |
| `pass` | `x`, `z`, `width` | Cuts straight to the nearest edge, rising 3 metres. It starts at its point, or, when the point lies on the cliffs, where the cliffs stop lifting the ground, so its floor meets the open ground |

A river's `start` and `end` decide how it meets a cliff edge. A `waterfall` start drops the river from a notch near the top of the cliff into a pool at its foot. An `arch` end takes the river into a tunnel at the cliff's foot, whose roof falls to meet the water 10 metres in, so the player cannot follow it. A `gorge` end cuts a narrow gorge into the band, turns it along the edge towards the side's middle, and ends it in the same tunnel. `none` leaves the end open. The water stays at the zone's one level, so a river does not run downhill; the waterfall is the one place where water stands above it.

The tunnels and falls change single cells, which columns cannot hold, so the generator returns them as cells beside the columns, and the bake sets them after it fills the columns. [recipe.js](../tools/terrain/recipe.js) describes each kind's settings with their ranges, which the editor builds its fields from, and checks a recipe against them.

## Baked Zones

The bake writes `zones/<id>/index.json` and one file per region, `zones/<id>/<x>-<z>.bin`. A region file is compressed with deflate. It holds the surface of each column and the region's chunks. A chunk of one block type, such as buried rock, is stored as that one block; a chunk of air is left out; any other chunk is stored as runs of one block, or cell by cell when runs would take more room. It also holds each column's ground, the surface of the terrain under any props, and each column's weathering age. The zone's index lists the light spots of its lamps, and `waterSides`, the sides where most of the zone's edge lies under water. [region-codec.js](../js/sim/region-codec.js) writes and reads the format.

`ZoneData.blockAt(x, y, z)` returns the block number in a cell, and `surface(column, row)` a column's surface. In metres, `heightAt(x, z)` returns the height of the surface under a point, `typeAt(x, z)` the block type on top, and `isWater(x, z)` whether water lies on it.

## Prefabs and Runs

A prefab is a prop built at the origin, facing +z, at a scale of 1. The bake runs each prefab function once and records its blocks, its colliders and the light spots where lamps hang. Species such as `pine`, `oak`, `deadTree`, `rock`, `bush`, `weeds` and `grave` bake eight variants each, seeded apart, so a forest repeats a species without repeating one shape. The `appleTree` and `autumnOak` are oaks in fruiting and autumn leaves, the `berryBush` is a bush in berry leaves, and the `bramble` sprawls low and wide. The `ivy` prefab stands one cube deep against a wall behind it, and the `haystack` rounds to its top. Reeds are a fine-cube object, `reeds`, so their stalks stay thin.

| Prefab functions return | Used for |
|---|---|
| `{ x, z, radius }` or `{ collider }` | A circle, or a turned box `{ x, z, halfWidth, halfDepth, angle }`, that the workbench shows over the prop |
| `{ lights }` or `{ light }` | Points where a lamp hangs, which the workbench shows over the prop |
| `{ rooms }` | Boxes `{ size, at }` that the bake carves out of the prop's cubes, such as a house's ground floor |
| `{ doors }` | Boxes `{ size, at }` in the prop's front, facing +z, that the bake carves out and leads steps down from |

`Props.block(builder, size, at, faces, rotation)` records one block in metres. `faces` is a texture name for every face, or a map from face names to texture names with `all` as the fallback. Inside a prop, the `put` function that `placed()` returns adds blocks in the prop's own frame.

A run lays a prop along a line of points and follows the ground, such as a fence. The bake builds each run in the zone's own coordinates, with its posts at the height of the surface under them.

### Props as Cubes

The bake turns every placed prefab and run into cubes, which join the region's cells. A placement moves to the nearest cube corner, stands on the terrain under it, turns to the nearest quarter turn and keeps its scale, so a prop built in whole cubes fills whole cells. Each block's own turn about y also snaps to a quarter turn: a block turned between would leave ragged cubes, and a trunk thinner than a cube that stands on a cube corner could cover no cube's middle and vanish. `cubes(put, from, to, faces)` in [props.js](../content/art/props.js) fills the cubes between two corners counted from the prop's origin, as the cart does. A thin block, such as a window, belongs a little inside the wall's face, so that it replaces the wall's outer cube rather than adding a cube in front of it. Each of its blocks fills the cells whose centres it covers, and counts as at least one cube thick on every side, so thin posts and planks survive. A block becomes the block type that [content/props/blocks.js](../content/props/blocks.js) maps its front texture to: timber to timber, glow to window, and so on. The bake fails on a texture with no block type. Later blocks overwrite earlier ones.

After a prefab's blocks, the bake carves its rooms and doors: every cell whose centre lies inside the box becomes air, with no rounding up. A prefab with a door stands lower than the terrain under it: the bake sinks it by whole cubes until the door's sill is level with the ground in front of the door, so an entity walks in from the street, and the plinth below the floor is buried. Whole cubes keep every block in the cells it fills on level ground. Where the ground falls away from the door, steps of one cube lead away from the door's front, from its sill down to the terrain, each with 2 metres of headroom cleared above it. The houses, the cottage and the chapel have one room and one door each.

Props then draw, shade and block movement as cubes do. The colliders that prefab functions return show in the workbench's prop viewer, and the game no longer uses them. An entity is placed on open ground: `ZoneData.openGround(x, z, radius)` looks outward from a point, up to 4 metres, for the nearest column where the entity stands on the terrain itself rather than on a prop.

## The Building Kit

[content/art/kit.js](../content/art/kit.js) builds a building prefab from a spec in [content/props/buildings.js](../content/props/buildings.js), in whole cubes, so every building keeps the same rules:

1. A door is 7 cubes tall, 2.33 metres, so the tallest character walks through it.
2. A storey is 10 cubes: a floor 1 cube thick and 9 cubes clear above it, which is 3 metres, 2 cubes more than the tallest character's head.
3. Every upper storey is reached by a stair, a lift, or a locked stair door on a storey below it. A locked stair door is a closed door object in front of a walled space big enough to hold a stair, which implies one without building it.
4. A stair is 4 cubes wide, has at least 3 cubes of floor in front of its first step and a cube of floor past its last, and has the floor above it opened, so an entity can walk onto it and up it with its head clear.

A kit building stands on a stone foundation 5 cubes deep, which shows where the ground falls away. A test walks an entity up every stair of every kit building in Hearthmere and the Expanse.

| Field | Meaning |
|---|---|
| `width`, `depth` | The footprint in cubes, both even, with the front facing +z |
| `storeys` | The number of storeys |
| `walls` | `{ ground, upper, frame }`: world textures for the ground storey's walls, the upper storeys' walls, and an optional timber frame of corner posts, posts every 4 cubes and a beam at each floor |
| `roof` | `{ texture, ridge, isFlat }`: a stepped gable roof, 1 cube up for each cube in, with its ridge along `x` or `z` and gable ends in the upper wall texture; or, with `isFlat`, a flat roof behind battlements |
| `doors` | `{ side, at, width, storey }`: doorways 7 cubes tall and `width` cubes wide, 3 by default, `at` cubes along the wall from its middle, on storey `storey`, 0 by default; the first doorway on the front of the ground storey is the prefab's door, which sets how deep the building stands |
| `windows` | `{ side, at, storey, glass, isBoarded }`: windows 2 cubes wide and 3 tall, of leaded glass or the glass block that `glass` names, or of old planks when `isBoarded` is true |
| `stairs` | `{ side, storey, from }`: a flight of 10 steps 4 cubes wide against the wall on `side`, its first step `from` cubes along it, with the floor above left open over every step but the last, which is level with that floor |
| `outsideStairs` | `{ side, storey, from }`: a solid flight of 10 steps outside the wall on `side`, from the ground up to storey `storey` + 1, with a landing beside a door on that storey |
| `lockedStairs` | `{ side, storey, at, length, deep, isFull }`: a locked stair door at `at` in a walled space against the wall on `side`, `length` cubes along it (12 by default) or the whole wall with `isFull`, and `deep` cubes deep (6 by default) |
| `lamps` | `false` leaves out the lanterns that the kit otherwise hangs on every storey, every 3 metres each way, 7 cubes up. A lantern that would hang within 2 cubes of a stair, the 3 cubes of floor before its first step, a lift shaft or a locked stair cupboard moves to the nearest clear spot within 4 cubes, so a climber's head never meets one |
| `lifts` | `{ storey, box }`: a storey that a lift in the building's details reaches, and the shaft `[x0, z0, x1, z1]` in cubes that the kit opens through the floors below it |
| `details` | A function given `{ box, clear, object }` that adds hand detail in cubes, and objects such as furniture |

The kit reports a building that breaks rule 3 or 4, has a footprint with an odd side, or has a stair that does not fit along its wall, and the bake fails on it. A kit prefab also clears its footprint of terrain before its blocks are placed, and places its objects with it: the bake turns them with the building, stands them on the storey they name, and gives each mover `id` the building's prop number, so a building placed twice keeps its movers apart. The zone's index gives each such object its `part` number, and the bake records which placement set each cell, which the [zone editor](editor.md#owned-cubes) uses. A cottage, a two-storey house with a stair and a three-storey townhouse with a locked stair door stand north of the Expanse's spawn.

## Collision and Movement

An entity is an upright cylinder of its body's radius. `ZoneData.standAt(x, z, feet, radius)` finds where it stands: on the highest solid cell under any part of it whose top is no more than one cube above its feet. It is blocked when a solid cell reaches into the seven cells, 2.33 metres, above that floor, so it steps up one cube but not two, and cannot pass under a ceiling lower than 2.33 metres, the height of the tallest character, a tall elf at 2.08 metres, rounded up to whole cubes. `footingAt` also refuses a floor covered by water, a point within 2 metres of the zone's edge or outside the zone's bounds, and a region that is not loaded. The index's `bounds` holds, for each side that has them, how far in from the edge movement stops, metre by metre along the side from its west or north end.

`ZoneData.resolveMove(from, to, radius)` tries the cells at the new point, and failing that, the move along x alone and along z alone, so an entity walking into a wall at an angle slides along it. An entity steps up onto a higher floor at once, which the view blends over the tick, and falls to a lower one under gravity. An entity found inside solid cells, which happens when it was placed before its region loaded, is lifted onto them.

`ZoneData` uses no Three.js and no page, so the simulation can run without a renderer.

## Pathfinding

Clicking the ground does nothing, so clicks are free for villagers and levers. Walking to a lever, and the simulation's `moveTo` command, ask [Pathfinder](../js/sim/pathfinder.js) for a route. It searches the zone's columns with A*, one node per column an entity can stand in, moving to the eight neighbouring columns by the same rules as a step, and dropping at most one metre. A diagonal move needs both columns beside it open, so a route never cuts a corner. The search stops after 6,000 columns; when it does not reach the goal, the route ends at the column it reached nearest the goal. The route is then straightened: each point that a straight walk from the last kept point can skip is dropped. When no route leaves the start, the player walks straight at the point instead. Villagers still walk straight to the places they choose.

## Streaming

The game never loads a whole zone. [RegionStreamer](../js/engine/region-streamer.js) loads the regions within the zone's fog distance and two chunks more, measured from the player to the nearest edge of each region, and frees a region once it lies 32 metres beyond that. `App` opens a zone through the streamer, which loads the regions around the spawn point before the player arrives; the game screen then updates it each frame from the player's position.

`ZoneData.addRegion` and `removeRegion` change the cells, and `onRegion(listener)` reports each change, which the view follows. A region that is not loaded reads as air with a surface of 0. An entity standing on one sleeps: the simulation skips its brain and its movement. No step enters a region that is not loaded, so the player waits at its edge until it arrives.

## Drawing a Zone

`ZoneView` meshes each chunk with [CubeMesher](../js/render/cube-mesher.js) as its region arrives, and draws the terrain in tiles of two by two columns of chunks, about 21 metres square and the full height of the zone, one mesh each. Tiles keep the draw calls low, and Three.js leaves out the tiles outside the camera. Tiles cast and receive the moon's shadows. In the game, [ChunkWorkers](../js/render/chunk-workers.js) meshes the chunks in web workers, up to eight queued in each, nearest the player first; without workers, as in the unit tests, the view meshes every waiting chunk at once. A chunk of one opaque block closed in on every side is not meshed. The mesher draws a cube face only where the cell beside it is not opaque, and lays each texture across the faces in world cells, so a texture continues from one cube to the next. It merges neighbouring faces of one texture and one shading into a single rectangle, so a flat floor of a chunk is two triangles. Each corner of a face darkens a step for each opaque cube that touches it in front of the face, which shades the foot of every step and wall. The mesher returns plain arrays and imports no Three.js, because a worker does not see the page's import map; the lint enforces it. Glass faces go into a glass mesh for each tile, which draws twice. Its solid texels, the leads and frames, draw with the opaque terrain and write depth, so a window in front hides them; its see-through texels draw after the terrain, blended over it and without writing depth, with the quads that face one way ordered from the farthest to the nearest, so a near pane covers a far one. The mesher draws a glass face only where the cell beside it is neither opaque nor glass, so a pane shows its two sides and no faces inside it. Each edge of a glass face that meets a cell that is not glass draws an iron frame 3 texels wide, so a window is framed where it meets the wall and its panes run into each other. A face that looks into glass, such as each side of a window's opening, takes the frame's texture in place of its own and does not weather, so through the pane the opening is lined with the frame and the glass reads as a block set into the wall. Glass casts no shadow, so the moon lights a room through its windows. Water is one plane at the water line. It reaches past each of the index's `waterSides` as far as the fog's far distance, so the edge of the zone does not show across open water. Water cubes above the water line, such as a waterfall, draw as cubes, on their faces that touch no more water. The terrain's material takes the corner shading as vertex colours and reads its textures from the world texture array.

Each face also carries the light of the air cell in front of it, as a sky level and a lamp level from 0 to 15. The mesher works them out for each chunk from its cells and a border of 15 more: sky light is 15 above a column's surface, and lamp light starts at the `light` of a glowing block, such as the `window` block of a lamp post's lantern at 12; both spread through cells that are neither opaque nor glass, one level dimmer a cell. A window, a group of touching glass cells, then becomes a light of its own: it takes the brightest light that reaches any cell beside it, less its glass's `dimming`, and gives that light to every cell beside it. From there the light falls one level a cell straight out from the window and two levels a cell across, so it spreads from the window evenly and the wall around it takes less of it than the space in front. Once the light is a cell out from the wall it also falls one level a cell downwards, so it pools on the ground in front of a window, while stepping back onto the wall costs two levels a cell, so it does not run down the wall below. By day the sky lights a room in front of its windows the same way. A window lets out little light when the lamps in its room hang far from it. Each colour of lamp light and the sky light leave by windows on their own. The glow passes through glass as through air. A glass face takes the brighter lamp light of the cells on its two sides, and neither the moon's shadow nor the face's direction dims it, so a pane shows the light behind it: a lit room's windows glow from the street at night, and a chapel's stained glass glows from inside by day. The terrain is drawn by these levels in place of the scene's lights: each face takes the sum of its sky and lamp colours from the zone's ramps, so light falls off in visible steps. The moonlight shines from the direction of the moon's disc in the sky. The sky colour is dimmed to 0.55 where the moon does not reach a face, because the face looks away from it or lies in its shadow, so roofs, walls and trees cast moon shadows across the steps. Characters are lit the same way, by the levels of the cell they stand in: the mesher records the light above every cube that can be stood on, and `ZoneView.lightAt` reads it each frame, so a villager walking into a dark room darkens with it. A zone's `lighting.steps` gives each ramp as `{ dark, bright, curve, tail }`, and a zone without it takes a cold-moon and amber-lamp default. Below `tail` levels a ramp falls in equal steps to its dark end; the default lamp ramp has a tail of 3, because its curve of 0.6 would otherwise leave the last step of a lamp's reach at a fifth of its full brightness. A zone's `lighting.ambient` gives its base level as `{ base, level, glow }`: no face, object or character draws darker than the base colour, scaled so that its brightness is `level`, from 0 to 1. The rule is that a room with no light at all, not even the player's, stays bright enough to make out; the three zones use 0.2, which a zone without `ambient` also takes, and a browser test seals a stone room with every light out and requires it. A face darker than the base rises to the base's brightness in the base's own colour, and light brighter than full scales down as a whole colour, because raising or capping each colour channel on its own would make colours that neither light has. Every light also has a colour, and spreads a faint glow of it for 30 cubes, beyond the 14 cubes its stepped light reaches: the coloured glow. The mesher works it out for each chunk on coarse cells of 2 by 2 by 2 cubes, from the coarse cells and lights of the chunk and its 26 neighbours, which `ZoneData.coarseOf` keeps for each chunk and forgets when its cubes change. A coarse cell at least half opaque stops the glow, so a wall one cube thick stops it and a doorway two cubes wide lets it through. The lights of each colour spread together as one strength, which keeps 82 percent of itself a step, so a candle stays amber as it fades; the colours then add, so the forge's red turns to the candles' amber by degrees across the smithy, as mixed light does, with no edge between them. A cube beside a wall, in a corner or in a recess one cube wide shares its coarse cell with the wall, which the glow does not enter, so the mesher carries the glow on from the open coarse cells through the open cubes themselves, up to six cubes; a wall's far side is not reached, as no open cube leads to it. A light whose own coarse cell is closed, such as the forge's embers set between hearth and chimney or a lantern against a wall, glows from the open coarse cells that open cubes lead to within four cubes of it, so its glow leaves on the sides it is open to and never through the wall. Each face carries the glow of the cell in front of it, in 15 bands. A band falls with the square of the distance from the light as a share of the glow's reach, so the glow stays strong through a room and falls away towards the end of its reach: it stands in for the light a room's walls bounce into its corners, and keeps the room from dropping to the base level where the lamps' own reach ends. Where a glow reaches, the base takes its colour at its own brightness, more as the glow strengthens, and the glow adds `lighting.ambient.glow` of light, 0.4 in the three zones. Lamp light has its own colour: the lamps of each colour spread their stepped light separately, and a cell's lamp light takes their colours mixed by the square of each colour's level there, so a face a cube from the embers is red whatever lanterns hang near. Characters and objects take the glow of their cell. The player carries a light of level 7, which falls a level a cell around the cell the player stands in, in the lamp ramp's own colour; each colour channel of a face takes the brighter of it and the cell's lamp light, so the two meet without an edge. The Day toggle shows the zone by day: the sky, fog and hemisphere light take daylight colours, the sun's disc replaces the moon's and its light casts the shadows from the sun's direction, and stepped light takes daylight ramps. A zone's `lighting.day` can give its own `sky`, `hemisphere`, `sun` and `steps`; a zone without it takes a default. The zone's own `lighting` is its night.

The [camera](../js/game/camera-rig.js) starts in first person, at the player's eyes, 0.93 of the model's height, with the player's own model and nameplate hidden. The mouse wheel zooms out to third person, from 1.5 to 22 metres behind the eyes, and zooming in past 1.5 metres returns to first person. In third person, `ZoneData.raycast` casts a ray through the cells from the eyes towards the camera, and the camera stands 0.25 metres short of the first solid cell. It pulls in at once and eases back out, so walls, ceilings and upper floors never hide the player, on any storey.

| Light | Purpose |
|---|---|
| Stepped light | Lights the terrain and the characters by light levels; see above |
| Directional moonlight | Casts shadows in a 52-metre square around the player, which stepped light reads |
| Hemisphere | Cold sky from above and warm earth from below, for the water |
| Glow texels | Lamps and lanterns light themselves |
| Fog | Fades the zone into the horizon colour between the fog's `near` and `far`, and adds height fog that thickens in low ground; see below |
| Halos | A soft disc over each light at night, larger in fog; see below |

A zone's `lighting.fog.height` adds height fog, as `{ base, falloff, density }`: the fog has `density` per metre at the height `base` and below, and thins by a factor of e for every `falloff` metres above it. Each pixel takes the fog along the ray from the camera to it, so mist fills a hollow, a view down into the hollow passes through more of it than a view across a hilltop, and the player walking down into the hollow walks into the mist. The height fog adds to the fog by distance, in the horizon colour. [MaterialLibrary](../js/engine/materials.js) replaces Three.js's fog in the terrain, object, water and character materials, so the fog draws nothing extra. A zone without `height` has none. The Expanse sets a mist at 3 metres that fills its low ground and leaves the hilltops clear; Hearthmere sets a faint one at the village's ground.

At night [Halos](../js/render/halos.js) draws a soft disc in each light's colour over the picture, which adds to what lies behind it and changes no surface's light, so the stepped bands stay crisp. An object's halos stand at its flames, the middle of each group of touching fine cubes of a block that gives light, so a lamp post has one halo at its lantern's pane and a chandelier one at each of its eight candles. For lights built from cubes, the mesher reports each chunk's light cells that belong to no object; those of one colour that touch, such as the forge's embers, count as one light at their middle. Lights of one colour within 0.6 metres of each other, in a chain, then join into one halo at their middle at the level of the brightest, so a chandelier's eight candles or a row of candelabras glow as one light rather than adding up. Each frame the view places a disc over every light within the fog's `far` distance that the camera can see, all in one draw call. A light shows its halo only while `ZoneData.raycast` finds no wall between it and the camera; each frame checks a quarter of the lights, and a halo fades in or out over 0.2 seconds. The two kinds of fog act on a halo differently, worked out as the materials work out the fog. Height fog is mist the light scatters in, so it widens a halo and brightens its middle: a disc's radius is 0.53 metres, plus 1.6 metres times the share of the light's colour that the height fog between the camera and the light replaces. Distance fog only hides the edge of the view, so it dims a halo by the share it replaces, as it dims the lantern. A disc's radius is at most 0.3 times the light's distance from the camera, so a light close to the camera does not cover the screen. Its brightness follows the light's level, halves at 20 metres from the camera and falls with the square of the distance beyond, and fades out over the last 15 percent of the fog's `far` distance, so halos do not appear suddenly as regions load. The disc comes towards the camera by up to its radius, stopping short of the first wall or glass, so the wall a lantern hangs on does not cut it in half and the wall around a window hides the edge of a halo inside. Three lamp posts stand in the mist by the Expanse's spawn. True bloom, which blurs the bright parts of the whole picture, is later work.

## Weathering

Builders place clean blocks, and the mesher weathers them by age as it meshes each chunk. A column's age, from 0 to 100, comes from the zone's `weathering.age`, from an age painted with the editor's age brush, or from the `age` of a prefab placed over it, which wins over both; the region file stores it. A locked region file keeps each column's painted age plus one, and 0 where none is painted. Every effect is drawn from the age, the cells around a face and a hash of the face's cell position, so a chunk always meshes the same way and nothing else is stored. A block type lists the ways it weathers in its `weathers`; [Adding a Block Type](assets.md#adding-a-block-type) describes them.

| Effect | Where it appears |
|---|---|
| Moss | Only under open sky, so never indoors: on a top face, hanging from the top of a side face, and climbing a side face from the floor in front of it |
| Grime | Streaking down a side face below an overhang, up to three cells down, lighter further down |
| Cracks | On side faces, in more cells the older they are |
| Worn texture | A block with a `worn` texture takes it on every face, in more cells the older they are, such as plaster worn through to its laths |
| Chips | A notch of fine cubes, 1 to 3 deep and 2 to 6 long, cut from an exposed edge: one whose two neighbouring cells and the cell across it are neither opaque nor glass, as glass beside a notch would leave a gap. At most 48 cubes a chunk are chipped |

Moss, grime and cracks are overlays: world textures whose alpha holds the level at which each texel appears. The mesher gives each face two overlays, moss and grime or a crack, each at a level from 0 to 3 that rises with age, and the terrain's material draws them over the face's texture in the same draw call. Moss replaces the texels it covers; grime and cracks darken them. A chipped cube stays a whole cube for movement, light and paths; only its drawn faces lose the notch. Age stops at old: no cube falls, and ruins are built by hand. The Expanse has a row of four chapels at ages 0, 33, 66 and 100 south of its spawn, Hearthmere is at age 30, and its chapel at 60.

## Fine-Cube Objects

A zone's `props` also place fine-cube objects, as `{ object, x, z, angle, on, id, mover, trigger }`; [Adding an Object](assets.md#adding-an-object) describes how to build one. `x` and `z` give the middle of the object's footprint. The bake turns the object by the nearest quarter turn and moves its corner to the nearest cube corner. It then looks up and down the footprint's middle column from the terrain's surface for the nearest floor, so an object stands on a building's floor or on a carved floor below the terrain. `on: "top"` stands the object on the highest filled cell instead, as the cross on the chapel's spire does, and `on: "ceiling"` hangs it from the first filled cell above the floor, as the chapel's chandeliers do. A solid object fills each of its cells that holds at least one fine cube with the `object` block type, whose kind `object` blocks movement and can be stood on, but is never drawn and lets light through, so the ground under the object still draws and is still lit. Cells the object leaves empty stay open, so an entity walks under a lamp post's lantern and beside a signpost's pole. Each of the object's `lights` cells takes the `objectLight` block type instead, which is the same but gives lamp light of level 14, a little more than the `window` block's 12, as a lantern or candle hangs out in a room; an object whose `glow` is another colour takes the matching block, such as `objectLightHearth`. The zone's index lists each placed object with its position, its quarter turns and its cells.

`ZoneView` draws every object of one kind in one region with a single instanced mesh, which loads and frees with its region. Each object takes the stepped light of a floor in its middle column, as characters do, and the moon's shadow: the highest floor from the cell above its top down to 8 cells below its lowest cell, because the top of the column may be open air with no floor under it, as above an altar's middle or under a chandelier. An object that fills its middle column from floor to ceiling, such as a locked door in its doorway, has no floor in that column, and takes the brightest floor in the columns around it. A solid cell is never a floor's light, as its light is always 0. An object with `lights` takes at least the lamp level of the cells beside them, 13.

## Moving Parts

A placed object with a `mover` moves along a track between where it is placed, end 0, and end 1. `seconds` is the time a move takes, eased at both ends.

| Track | Moves |
|---|---|
| `slide: [x, y, z]` | By that many whole cubes, such as a portcullis rising 7 cubes or a lift rising 9 |
| `turn: { axis, pivot, from, degrees }` | About the object's own `x`, `y` or `z` axis through `pivot`, in fine cubes from its lower corner, from `from` degrees by `degrees`, such as a lever's handle. A solid object turns only by quarter turns, so its cells stay on the grid |
| `spin: { axis, seconds }` | About its own axis through its middle, once every `seconds`, without end, such as a mill wheel |

A mover goes to end 1 and back when something sends it. A placed object with a `trigger` sends the movers whose `id`s it lists, and wakes a construct it lists ([Constructs](#constructs)): a `lever` sends each of them to its other end each time the player clicks it, when no solid cell outside the lever stands in front of it, so two levers can work one mover, as the warehouse hoist's lever below and the one in its loft do, and the player first walks to it by the pathfinder, giving up when the route ends out of reach; a `plate` sends them to end 1 while an entity stands on it. A mover with `near` goes to end 1 while an entity is within that many metres of it, and one with `every` goes to its other end after that many seconds at rest. The bake fails on a mover without one valid track, a solid object that turns by other than quarter turns, a repeated `id`, and a trigger that names an unknown mover or construct.

The bake leaves a mover's cells out of the region files. The zone's index lists them at each end of the track, and [Movers](../js/sim/movers.js) claims them in `ZoneData`'s overlay of moving cells, which `blockAt` reads before the baked cells, so collision, paths and the camera see the mover where it stands. Before a move, the mover claims the cells at the end it moves to as well; it waits while an entity that does not ride it stands in one of those cells, and frees the cells it left when it arrives. An entity standing on top of a slide when it starts rides it: the mover carries the entity with it, and the entity cannot walk off until the mover arrives. Each frame, `ZoneView.poseMovers` sets the instance of each mover that moved over the last tick to its pose between the last two ticks, and of each that stopped once more, at its rest; a mover at rest costs nothing. The view keeps each pose, so a mover whose region loads again stands where it stopped, and gives a mover's mesh bounds that hold its whole track, so the bounds are never worked out again as it moves. Movers are objects, so they let light through, and the light around them never needs spreading again.

## Constructs

A construct is a built thing that stands still until something wakes it, such as a suit of armour, a gargoyle, a stone golem or a mimic chest. [Adding a Construct](character-kit.md#a-construct) describes how one is built. A zone's `props` place one as `{ construct, x, z, y, angle, id, wake: { near }, leash }`. The bake finds its floor as it finds an object's, and the zone's index lists it with its position, its quarter turns and the box of cubes it stands in, but with no cells, so nothing is written to the regions.

The simulation makes each construct an entity when the zone is entered, asleep: the view draws it frozen in its dormant pose, with no nameplate and no idle motion. It wakes when the player comes within `wake.near` metres, or when a lever or plate whose `movers` list names its `id` fires; a construct may have either or both, so one with no `wake` sleeps until a trigger wakes it. Waking, it plays its rig's `wake` action and says so in the chat, then pursues the player by the pathfinder, choosing its route again each second. On reaching the player it plays its `shove` action and pushes the player back about a metre, at most once every 1.5 seconds. When it or the player goes more than `leash` metres from its spot, 12 when left out, it walks back to its spot, turns its original way and stands on guard, awake; it pursues again when the player comes within its wake distance, or 6 metres, of it and within its leash of the spot. The player cannot walk through a construct, awake or asleep. A construct does not fight; combat is later work.

The constructs have materials of their own: the armour plate steel in riveted bands with brass at its elbows, the gargoyle weathered stone with lichen and rain streaks, the golem great carved blocks, and the mimic oak boards with iron straps and brass corners, as the real chest has. The Hearthmere Test Field stands all four beside its room, with a `wake` that names no distance, so they sleep there to be looked at.

The test field holds one of each: the armour by the well wakes within 3 metres, the gargoyle within 4, the mimic beside a real chest within 1.5, and the golem only when the player stands on the aisle runner west of the well, a plate linked to it.

## Inspecting Props

The zone's index lists each placed prop as an object: its number in the zone file's `props`, its prefab or run, its position, its quarter turns and the box of cells its blocks reach. Right-clicking without dragging casts a ray through the cells, and the chat names what it meets: a villager, the prop whose box holds the cell, choosing the smallest box where boxes overlap, or the ground. Each line gives the prop's number, so a broken prop can be reported and found in the zone file, and the size of its box in cubes and metres. The Grid toggle outlines every cube of the terrain and the objects, with a gold line every metre, for measuring and planning.

## People

A zone's `people` field places its villagers:

| Field | Holds |
|---|---|
| `seed` | The seed of the one random stream that the residents and then the crowd draw from, so a zone always gets the same villagers |
| `residents` | `{ npc, home, roam }`: a villager from [content/npcs/](../content/npcs/), the point they wander around, and how far they roam |
| `crowd` | Random villagers placed in a ring: their `count`, `centre`, `radius`, `startAngle` and `roam`, the `lines` they say, and the `archetypes` they cycle through, where `null` picks a random archetype |

A villager file exports `NPCS`, each with a `name`, the `lines` they say, an optional `role` such as `tailor`, and their `look`, an appearance record. It also exports `LINES`, the shared lines that crowds say.

## Travelling

`App.travel(id)` loads a zone and the game screen enters it: it frees the last zone's view and villagers, moves the player to the new spawn point and places the new villagers. The address `?zone=testfield` or `?zone=expanse` starts the game in another zone.

## Adding to the World

1. To add a prop, write a function in [content/art/props.js](../content/art/props.js) that builds with `placed()` and returns its collider, and list it in `PREFABS` in [content/props/prefabs.js](../content/props/prefabs.js) and under a type in [content/catalogue.js](../content/catalogue.js), or build it in a zone and [capture](editor.md#capture) it. A captured prefab is a file in `content/prefabs/` named by its id, holding `cells`, `[width, height, depth]` in cubes, a `palette` of block ids after a first `null`, and `runs` of a palette index and a count, y then z then x. Its origin is the cube corner nearest the middle of its bottom, so it turns by quarter turns without leaving the grid. Check a prefab in the workbench's prop viewer.
2. To place props, add placements to a zone file's `props`.
3. To add a world texture, follow [Adding a World Texture](assets.md#adding-a-world-texture). To use it as ground, give it a block type and add a ground layer to the zone's `ground`.
4. To add a zone, choose New zone in the [zone editor](editor.md#new-zones), shape its terrain recipe, save it and lock its terrain in.

Run `npm run bake`, then `npm run bake -- --accept` once the change looks right, then `npm test` and `node js-tests/browser/run.js --covers zones`.
