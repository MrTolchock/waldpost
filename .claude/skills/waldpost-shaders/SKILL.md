---
name: waldpost-shaders
description: GLSL in Waldpost - writing or changing a ShaderMaterial or an onBeforeCompile patch, colours, fog, instancing, and faults that show only on the iPad or iPhone. Use for any shader, material or surface effect in the forest, the den or the Rätsel scenes.
---

# Shaders in Waldpost

The game uses three.js **r187** from `vendor/three/`, with `WebGLRenderer` and GLSL. Do not write TSL or node materials, and do not update three.js on the way: r188 changes how light from the sky is added (`iblIrradiance` is gone), which changes how patched materials look. Adapted from `threejs-shaders` ([cloudai-x/threejs-skills](https://github.com/cloudai-x/threejs-skills), written for r188); licence in [LICENSES.md](../waldpost-scenes/references/LICENSES.md).

## First look at what is there

`js/scene/materials.js` and `js/friends/world/textures.js` have the shared materials (`reach`), `common.js` in `world/secrets` the painted one. Sun, sky, haze, wetness and dissolving come with them. Something new gets its own shader only when none of these can do it: each program costs time when it first appears on the iPad.

## Rules

- **Colour at the end.** `THREE.Color` holds linear values. A `ShaderMaterial` that draws to the screen ends with `#include <tonemapping_fragment>` and `#include <colorspace_fragment>`, or it comes out darker than everything round it. Both work on `gl_FragColor`: leave `glslVersion` unset.
- **Names three.js declares itself** (`position`, `normal`, `uv`, `modelViewMatrix`, `cameraPosition` …) may not be uniforms. Other attributes (`uv1`, `tangent`, one's own) must be declared.
- **Instances**: `projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.)`, or all of them stand on one spot. Tell `frustumCulled` or `fitLoose` about them when they move far.
- **Patching a built-in material** (`onBeforeCompile`): places that exist in r187 are `begin_vertex` (`transformed`), `beginnormal_vertex` (`objectNormal`), `project_vertex`, `color_fragment` (`diffuseColor`), `opaque_fragment`, `fog_fragment`. There is no `output_fragment`. If the text differs between materials, `customProgramCacheKey` must return a different word for each, or they share the first one's program. Check that the replaced text was really found: `replace` says nothing when it was not.
- **`opacity`** does not reach a `ShaderMaterial` by itself: make it a uniform. `MultiplyBlending` needs `premultipliedAlpha: true`.
- **Uniforms change in place** (`.value.set(…)`), never by making a new material.

## Faults only the iPad shows

- `dFdx`, `dFdy` and `fwidth`, and every `texture()` that picks its own sharpness, must stand before any `if`, `return` or `discard` that depends on the pixel. Afterwards their value is undefined: the test computer draws it well, the phone draws speckles. Work the value out first, use it later.
- `mediump` is only half a number on phones. Positions in the world, time and noise need `highp`; keep time small (`mod`).
- `pow` of a negative number, `sqrt` below 0, `normalize` of nothing and division by 0 give black or flickering spots on some devices. Guard with `max(x, 0.)`.
- Many layers over each other cost more than long formulas. The iPad is limited by the pixels it draws.

Our test browser has no graphics chip: it finds errors in the text, not these faults and not the speed. Say so when only it was used.

## Checking

Look at the change in sun, rain, dusk, snow and swamp, at sharpness 1 and 1.5, from close by and from far, before and after side by side. An appearance that changes goes to Andreas as a comparison first. A failed program is written to the console with its line; the forest pages must load without one.
