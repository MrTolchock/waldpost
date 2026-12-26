/* Farbtupf – Service Worker: keeps the whole app on the device so it runs without internet. */
const SCOPE=self.registration.scope;
// The development copy lives inside the children's site (…/dev/). Each copy keeps its own cache, and the children's
// worker leaves everything under dev/ alone: it neither answers those requests nor removes their cached files.
const NESTED=new URL('dev/',SCOPE).href,DEV=/\/dev\/$/.test(new URL(SCOPE).pathname);
const CACHE = 'farbtupf-v12.2-d12.2.5-waldpost'+(DEV?'-dev':'');
const own=url=>url.startsWith(SCOPE)&&(DEV||!url.startsWith(NESTED));
const INDEX=new URL('index.html',SCOPE).href;
const ACTIVE_MARKER=new URL('.farbtupf-active-cache',SCOPE).href;
const ASSETS = [
  './assets/audio/credits.html',
  './assets/audio/blackbird.mp3',
  './assets/audio/beds/canopy.mp3',
  './assets/audio/beds/cave.mp3',
  './assets/audio/beds/crickets.mp3',
  './assets/audio/beds/dawn.mp3',
  './assets/audio/beds/day.mp3',
  './assets/audio/beds/drops.mp3',
  './assets/audio/beds/frogs.mp3',
  './assets/audio/beds/meadow.mp3',
  './assets/audio/beds/needles.mp3',
  './assets/audio/beds/rainmeadow.mp3',
  './assets/audio/beds/reeds.mp3',
  './assets/audio/beds/spaces.mp3',
  './assets/audio/beds/stream.mp3',
  './assets/audio/beds/swamp.mp3',
  './assets/audio/beds/torrent.mp3',
  './assets/audio/blackcap.mp3',
  './assets/audio/blueTit.mp3',
  './assets/audio/brook.mp3',
  './assets/audio/chaffinch.mp3',
  './assets/audio/coalTit.mp3',
  './assets/audio/cuckoo.mp3',
  './assets/audio/forest-sounds.mp3',
  './assets/audio/dwarf-works.mp3',
  './assets/audio/greatTit.mp3',
  './assets/audio/jay.mp3',
  './assets/audio/leaves.mp3',
  './assets/audio/nuthatch.mp3',
  './assets/audio/dry-leaves.mp3',
  './assets/audio/rain.mp3',
  './assets/audio/robin.mp3',
  './assets/audio/thrush.mp3',
  './assets/audio/waterfall.mp3',
  './assets/audio/wren.mp3',
  './css/navigation.css',
  './assets/interface/navigation-symbols.webp',
  './assets/interface/navigation-back.webp',
  './assets/interface/navigation-close.webp',
  './css/map.css',
  './js/friends/map-layout.js',
  './assets/interface/den-marker.webp',
  './assets/interface/exit-symbol.webp',
  './assets/interface/letter-paper.webp',
  './js/core/channel.js',
  './js/core/player.js',
  './js/core/adult.js',
  './js/friends/released.js',
  './js/friends/review-repository.js',
  './js/ui/review-connection.js',
  './js/core/updates.js',
  './css/parents.css',
  './css/players.css',
  './css/typography.css',
  './js/friends/puzzle-rounds.js',
  './js/friends/puzzle-implementation.js',
  './js/friends/puzzle-catalogue.js',
  './js/friends/puzzle-levels.js',
  './js/friends/choices.js',
  './js/friends/kindergarten.js',
  './js/friends/puzzle-rating.js',
  './js/friends/child-stats.js',
  './js/friends/lernweg.js',
  './js/friends/puzzle-review.js',
  './js/screens/puzzle-review.js',
  './js/screens/puzzle-gallery.js',
  './css/puzzle-review.css',
  './js/screens/puzzle.js',
  './css/puzzle-rounds.css',
  './assets/waldatelier/puzzle-vocabulary.webp',
  './assets/waldatelier/puzzle-flowers.webp',
  './js/friends/puzzles.js',
  './css/puzzles.css',
  './css/waldbuch.css',
  './js/ui/waldbuch.js',
  './assets/forest-friends/puzzle-clearing.webp',
  './assets/forest-friends/puzzle-meadow.webp',
  './assets/forest-friends/puzzle-mountain.webp',
  './assets/forest-friends/puzzle-swamp.webp',
  './assets/forest-friends/puzzle-conifers.webp',
  './assets/forest-friends/puzzle-birches.webp',
  './assets/forest-friends/puzzle-old-forest.webp',
  './assets/forest-friends/puzzle-beaver-pond.webp',
  './assets/forest-friends/puzzle-stump.webp',
  './assets/forest-friends/puzzle-undergrowth.webp',
  './assets/forest-friends/puzzle-waterfall-pool.webp',
  './assets/forest-friends/puzzle-brook.webp',
  './assets/forest-friends/puzzle-badger-sett.webp',
  './assets/waldatelier/forest-objects.webp',
  './assets/waldatelier/review-nature.webp',
  './assets/waldatelier/puzzle-garden.webp',
  './assets/waldatelier/swiss-postbox.webp',
  './assets/waldatelier/expansion-spatial-relations.webp',
  './assets/waldatelier/expansion-object-states.webp',
  './assets/waldatelier/expansion-making-sequences.webp',
  './assets/waldatelier/expansion-material-samples.webp',
  './assets/waldatelier/expansion-workshop-tools.webp',
  './assets/waldatelier/expansion-outdoor-journeys.webp',
  './assets/waldatelier/expansion-animal-signs.webp',
  './assets/waldatelier/expansion-nature-parts.webp',
  './assets/waldatelier/expansion-counting-groups.webp',
  './assets/waldatelier/expansion-patterns-seasons.webp',
  './assets/waldatelier/expansion-woodland-birds.webp',
  './assets/waldatelier/expansion-woodland-mammals.webp',
  './assets/waldatelier/expansion-undergrowth.webp',
  './assets/waldatelier/expansion-meadow-flowers.webp',
  './assets/waldatelier/expansion-orchard-produce.webp',
  './assets/waldatelier/expansion-woodland-crafts.webp',
  './assets/waldatelier/expansion-music-play.webp',
  './assets/waldatelier/expansion-kitchen-tools.webp',
  './assets/waldatelier/expansion-woodland-household.webp',
  './assets/waldatelier/expansion-animal-behaviours.webp',
  './assets/waldatelier/expansion-woodland-trees.webp',
  './assets/waldatelier/expansion-woodland-finds.webp',
  './assets/waldatelier/expansion-meadow-pond.webp',
  './assets/waldatelier/expansion-garden-harvest.webp',
  './assets/waldatelier/expansion-woodland-equipment.webp',
  './assets/waldatelier/expansion-picnic-home.webp',
  './assets/waldatelier/expansion-seasons-weather.webp',
  './assets/waldatelier/expansion-woodland-actions.webp',
  './assets/waldatelier/expansion-nature-cycles.webp',
  './assets/waldatelier/expansion-woodland-places.webp',
  './assets/waldatelier/forest-actions.webp',
  './assets/waldatelier/forest-wildlife.webp',
  './assets/waldatelier/forest-fox.webp',
  './assets/waldatelier/rhyme-vocabulary.webp',
  './assets/waldatelier/menu.webp',
  './js/friends/interface.js',
  './js/friends/hud-art.js',
  './js/friends/versions.js',
  './js/friends/settings.js',
  './js/friends/players.js',
  './assets/forest-friends/world-map.webp',
  './assets/forest-friends/den-v2.webp',
  './css/friends.css',
  './js/friends/content.js',
  './js/friends/library.js',
  './js/friends/state.js',
  './js/friends/play-log.js',
  './js/friends/world.js',
  './js/friends/painted.js',
  './js/friends/perf.js',
  './js/friends/world/index.js',
  './js/friends/world/noise.js',
  './js/friends/world/textures.js',
  './js/friends/world/streamer.js',
  './js/friends/world/fade.js',
  './js/friends/world/apple-tree.js',
  './js/friends/world/secrets/bark-boat.js',
  './js/friends/world/secrets/common.js',
  './js/friends/world/secrets/dandelion.js',
  './js/friends/world/secrets/drift.js',
  './js/friends/world/secrets/flat-stone.js',
  './js/friends/world/secrets/index.js',
  './js/friends/world/secrets/leaf-pile.js',
  './js/friends/world/secrets/puddles.js',
  './js/friends/world/secrets/skipping.js',
  './js/friends/world/secrets/snowball.js',
  './js/friends/world/secrets/tricks.js',
  './js/friends/world/secrets/well.js',
  './js/friends/world/secrets/swing.js',
  './js/friends/world/secrets/parcours.js',
  './js/friends/world/secrets/dormouse.js',
  './js/friends/world/secrets/dormouse-body.js',
  './js/friends/world/secrets/woodpecker.js',
  './js/friends/world/secrets/woodpecker-body.js',
  './js/friends/world/secrets/fossil.js',
  './js/friends/world/secrets/stone-wall.js',
  './js/friends/world/secrets/stag-beetle.js',
  './js/friends/world/secrets/beast.js',
  './js/friends/world/secrets/boar-body.js',
  './js/friends/world/secrets/wallow.js',
  './js/friends/world/secrets/windfall.js',
  './js/friends/world/secrets/towers.js',
  './js/friends/world/secrets/charcoal.js',
  './js/friends/world/secrets/boulder.js',
  './js/friends/world/secrets/red-deer-body.js',
  './js/friends/world/secrets/stag.js',
  './js/friends/world/secrets/ants.js',
  './js/friends/world/secrets/hare.js',
  './js/friends/world/secrets/balsam.js',
  './js/friends/world/secrets/salamander.js',
  './js/friends/world/secrets/butterfly.js',
  './js/friends/world/secrets/catchfly.js',
  './js/friends/world/secrets/mole.js','./js/friends/world/secrets/creature.js',
  './js/friends/world/secrets/web.js',
  './js/friends/world/secrets/snake.js',
  './js/friends/world/secrets/cattail.js',
  './js/friends/world/secrets/stone-circle.js',
  './js/friends/world/log-walk.js',
  './js/friends/world/panorama.js',
  './js/friends/world/swim.js',
  './js/friends/world/life.js',
  './js/friends/world/footprints.js',
  './js/friends/world/finds.js',
  './js/friends/world/near-grass.js',
  './js/friends/world/water-life.js',
  './js/friends/world/visits.js',
  './js/friends/world/spray.js',
  './js/friends/world/big/burrow.js',
  './js/friends/world/big/sett-room.js',
  './js/friends/world/big/lodge-room.js',
  './js/friends/world/big/high-seat.js',
  './js/friends/world/big/dwarfs.js',
  './js/friends/world/big/dwarf-factory.js',
  './js/friends/world/big/factory/plan.js',
  './js/friends/world/big/factory/works.js',
  './js/friends/world/big/factory/workers.js',
  './js/friends/world/big/factory/air.js',
  './js/friends/world/big/factory/window.js',
  './js/friends/works-sounds.js',
  './assets/factory/works.bin',
  './assets/factory/surfaces.webp',
  './js/friends/world/big/fall-cave.js',
  './js/friends/world/big/season.js',
  './js/friends/world/big/christmas.js',
  './js/friends/world/big/lookout.js',
  './js/friends/world/shadows.js',
  './js/friends/world/ambience.js',
  './js/friends/world/rain.js',
  './js/friends/world/big/well.js',
  './js/friends/world/big/wonders.js',
  './js/friends/world/tiles.js',
  './js/friends/world/landmarks.js',
  './js/friends/world/big/layout.js',
  './js/friends/world/big/terrain.js',
  './js/friends/world/big/index.js',
  './js/friends/world/big/nav.js',
  './js/friends/world/big/tiles.js',
  './js/friends/world/big/water.js',
  './js/friends/world/big/mirror.js',
  './js/friends/world/big/mountain.js',
  './js/friends/world/big/mountain-life.js',
  './js/friends/world/big/front-rock.js',
  './js/friends/world/big/spring.js',
  './js/friends/world/waves.js',
  './js/friends/world/big/atlas.js',
  './js/friends/world/big/decals.js',
  './js/friends/world/big/sites.js',
  './js/friends/world/big/cave.js',
  './js/friends/world/big/glimpse.js',
  './js/friends/world/haze.js',
  './js/friends/world/loose.js',
  './js/friends/world/big/cave-rock.js',
  './js/friends/world/big/cave-things.js',
  './js/friends/world/big/cave-paintings.js',
  './js/friends/world/big/cave-life.js',
  './js/friends/world/big/lantern.js',
  './js/friends/world/big/craft.js',
  './js/friends/world/big/old-tree.js',
  './js/friends/world/big/geode.js',
  './js/friends/world/big/beaver.js',
  './js/friends/world/big/sett.js',
  './js/friends/world/big/bats.js',
  './assets/characters/fox.glb',
  './assets/characters/squirrel.glb',
  './assets/characters/bird.glb',
  './assets/characters/owl.glb',
  './assets/characters/mouse.glb',
  './assets/characters/beaver.glb',
  './assets/characters/mailman.glb',
  './assets/characters/deer.glb',
  './assets/characters/frog.glb',
  './assets/characters/hedgehog.glb',
  './assets/characters/fish.glb',
  './assets/characters/kingfisher.glb',
  './assets/characters/badger.glb',
  './assets/characters/ibex.glb',
  './assets/characters/coats.bin',
  './vendor/three/addons/GLTFLoader.js',
  './vendor/three/addons/BufferGeometryUtils.js',
  './vendor/three/addons/SkeletonUtils.js',
  './vendor/meshoptimizer/meshopt_decoder.js',
  './js/friends/forest3d.js',
  './js/friends/characters3d.js',
  './js/friends/liveliness.js',
  './js/friends/faces.js',
  './js/friends/face-data.js',
  './js/friends/fur.js',
  './js/friends/gestures.js',
  './js/friends/fox-gear.js',
  './js/friends/audio.js',
  './js/friends/recordings.js',
  './js/friends/test-panel.js',
  './js/friends/speed-test.js',
  './js/friends/speed-parts.js',
  './js/friends/speed-live.js',
  './js/friends/picture.js',
  './js/friends/weather.js',
  './js/friends/soundscape.js',
  './js/friends/surround.js',
  './js/friends/game.js',
  './',
  './index.html',
  './css/base.css',
  './css/screens.css',
  './css/trace.css',
  './css/waldatelier.css',
  './vendor/three/three.module.js',
  './vendor/three/three.core.js',
  './js/learn/routes.js',
  './js/ui/waldatelier.js',
  './js/ui/waldatelier-icons.js',
  './assets/waldatelier/navigation.webp',
  './assets/waldatelier/animals.webp',
  './assets/waldatelier/creatures.webp',
  './assets/waldatelier/words-one.webp',
  './assets/waldatelier/words-two.webp',
  './assets/waldatelier/words-three.webp',
  './assets/waldatelier/discovery.webp',
  './assets/waldatelier/people.webp',
  './assets/waldatelier/alphabet.webp',
  './js/core/util.js',
  './js/core/store.js',
  './js/core/sound.js',
  './js/learn/glyphs.js',
  './js/ui/fx.js',
  './js/ui/parent-gate.js',
  './js/ui/ui.js',
  './js/ui/pictures.js',
  './js/screens/trace.js',
  './js/app.js',
  './fonts/andika-400.woff2',
  './fonts/andika-700.woff2',
  './fonts/baloo2.woff2',
  './manifest.webmanifest',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png',
  './js/ui/gestures.js',
  './js/scene/materials.js',
  './assets/forest-friends/character-portraits.webp',

];
// The first 16 hex digits of each file's SHA-256, written by tools/dev-version.cjs and checked by its test. A file that is
// already on the device with the same content is taken over instead of downloaded again.
const HASHES = {
  './assets/audio/credits.html':'4508df7a162ef48b',
  './assets/audio/blackbird.mp3':'b4711e27e014bdcd',
  './assets/audio/beds/canopy.mp3':'b96ee44b46b11187',
  './assets/audio/beds/cave.mp3':'f19859883873a136',
  './assets/audio/beds/crickets.mp3':'f56b220338b6fd8d',
  './assets/audio/beds/dawn.mp3':'c982cdda4a06d9af',
  './assets/audio/beds/day.mp3':'cd33b68ac6e1a369',
  './assets/audio/beds/drops.mp3':'ff39d2eaae20e4bf',
  './assets/audio/beds/frogs.mp3':'6c4d60a45f3991fd',
  './assets/audio/beds/meadow.mp3':'4d76d5e93814d574',
  './assets/audio/beds/needles.mp3':'04924bb2b5c2d507',
  './assets/audio/beds/rainmeadow.mp3':'ef183a3f3e5a4a0b',
  './assets/audio/beds/reeds.mp3':'d95f3d5ac37514d9',
  './assets/audio/beds/spaces.mp3':'85dbd638972d69bd',
  './assets/audio/beds/stream.mp3':'5f655d109985faaf',
  './assets/audio/beds/swamp.mp3':'30a6fe94e8ae6448',
  './assets/audio/beds/torrent.mp3':'35064d1fca1cc307',
  './assets/audio/blackcap.mp3':'cc93d450634d9abe',
  './assets/audio/blueTit.mp3':'e9a66d9a305eb953',
  './assets/audio/brook.mp3':'61f4fbb6ae6791f8',
  './assets/audio/chaffinch.mp3':'791d26536fc3e812',
  './assets/audio/coalTit.mp3':'e6962d2bbc9f7ebd',
  './assets/audio/cuckoo.mp3':'4a94398237d63475',
  './assets/audio/forest-sounds.mp3':'19843eba1b7a761d',
  './assets/audio/dwarf-works.mp3':'7491eb17652eab73',
  './assets/audio/greatTit.mp3':'e95c6b73b506b44c',
  './assets/audio/jay.mp3':'0d3672fc532d7cfb',
  './assets/audio/leaves.mp3':'8110c1f955f5cbca',
  './assets/audio/nuthatch.mp3':'5c85513b97cb0434',
  './assets/audio/dry-leaves.mp3':'153a5dbb50d4d610',
  './assets/audio/rain.mp3':'cdb1d26e2aa22594',
  './assets/audio/robin.mp3':'da61dee615603fc2',
  './assets/audio/thrush.mp3':'632b29a956fcabee',
  './assets/audio/waterfall.mp3':'570cddd526fe8c0f',
  './assets/audio/wren.mp3':'bb32f1a9826eadbd',
  './css/navigation.css':'39f2b25c4cafdebd',
  './assets/interface/navigation-symbols.webp':'f9c7c6974bd023d6',
  './assets/interface/navigation-back.webp':'0c877d86e21b9698',
  './assets/interface/navigation-close.webp':'307433ebddab0f5c',
  './css/map.css':'0792bd11fba657de',
  './js/friends/map-layout.js':'40e81fb5716a4558',
  './assets/interface/den-marker.webp':'312ae90927816cf4',
  './assets/interface/exit-symbol.webp':'e289f5e71d7e75ad',
  './assets/interface/letter-paper.webp':'1890da11074d1871',
  './js/core/channel.js':'8c2e86dabf28876e',
  './js/core/player.js':'6caafe25fe952c72',
  './js/core/adult.js':'17632b8795688ad2',
  './js/friends/released.js':'8b79002d03c6d3eb',
  './js/friends/review-repository.js':'92704103b8de5dc3',
  './js/ui/review-connection.js':'14224abb23c44634',
  './js/core/updates.js':'10f05398c7b077e1',
  './css/parents.css':'f50d853c5d1e2dae',
  './css/players.css':'5ef10d13f70ac056',
  './css/typography.css':'f9eb7a17595ae5b8',
  './js/friends/puzzle-rounds.js':'ea9a13ac7802fd34',
  './js/friends/puzzle-implementation.js':'0d75e27f1d078735',
  './js/friends/puzzle-catalogue.js':'da0be0fe968a29ef',
  './js/friends/puzzle-levels.js':'3d926d6a478193a0',
  './js/friends/choices.js':'c164765f4b10acdb',
  './js/friends/kindergarten.js':'768b5fe909222c08',
  './js/friends/puzzle-rating.js':'cc7de4bc590c5b69',
  './js/friends/child-stats.js':'dbb1e59b9537fd1e',
  './js/friends/lernweg.js':'36b3cc3e2b0af685',
  './js/friends/puzzle-review.js':'f47fd44cfc03830e',
  './js/screens/puzzle-review.js':'b5144ab9fd11543d',
  './js/screens/puzzle-gallery.js':'1249966ec786e596',
  './css/puzzle-review.css':'68a5400809e91605',
  './js/screens/puzzle.js':'53592621ae4c48bf',
  './css/puzzle-rounds.css':'8211321445a8867a',
  './assets/waldatelier/puzzle-vocabulary.webp':'f60a27e0c270e405',
  './assets/waldatelier/puzzle-flowers.webp':'78baf1dcf9409af9',
  './js/friends/puzzles.js':'4a65e67c6be044bb',
  './css/puzzles.css':'657c953202ae919f',
  './css/waldbuch.css':'052a62cae8a838a5',
  './js/ui/waldbuch.js':'df03f96113277323',
  './assets/forest-friends/puzzle-clearing.webp':'736f0b8ec0a8e892',
  './assets/forest-friends/puzzle-meadow.webp':'b08740ff78ef448c',
  './assets/forest-friends/puzzle-mountain.webp':'a93bcbd7c6fa2259',
  './assets/forest-friends/puzzle-swamp.webp':'6289a51f7435e278',
  './assets/forest-friends/puzzle-conifers.webp':'3991e3a7177fa786',
  './assets/forest-friends/puzzle-birches.webp':'c7bf27fcb9611724',
  './assets/forest-friends/puzzle-old-forest.webp':'0eb0f12bffdcda8b',
  './assets/forest-friends/puzzle-beaver-pond.webp':'288f5a275ae19a88',
  './assets/forest-friends/puzzle-stump.webp':'0fee25ac6fe1be20',
  './assets/forest-friends/puzzle-undergrowth.webp':'4f6028b72610b929',
  './assets/forest-friends/puzzle-waterfall-pool.webp':'52d274333065f7b9',
  './assets/forest-friends/puzzle-brook.webp':'554d81662b331d74',
  './assets/forest-friends/puzzle-badger-sett.webp':'4d519c622f30e169',
  './assets/waldatelier/forest-objects.webp':'ebccfde4ff973c07',
  './assets/waldatelier/review-nature.webp':'b1e6bd17fda1b913',
  './assets/waldatelier/puzzle-garden.webp':'ea3bc51d0772b62a',
  './assets/waldatelier/swiss-postbox.webp':'b3ae15b7a2a8ac38',
  './assets/waldatelier/expansion-spatial-relations.webp':'affcd07943e0be53',
  './assets/waldatelier/expansion-object-states.webp':'d09f8969fd74fe5d',
  './assets/waldatelier/expansion-making-sequences.webp':'890357e122bf1625',
  './assets/waldatelier/expansion-material-samples.webp':'ef2d3da681c27420',
  './assets/waldatelier/expansion-workshop-tools.webp':'25844e26c203cf92',
  './assets/waldatelier/expansion-outdoor-journeys.webp':'a3b57978d2a47387',
  './assets/waldatelier/expansion-animal-signs.webp':'2be849413d3554f6',
  './assets/waldatelier/expansion-nature-parts.webp':'6b950ea963f56a1a',
  './assets/waldatelier/expansion-counting-groups.webp':'c1c2776da2877715',
  './assets/waldatelier/expansion-patterns-seasons.webp':'8f7f6918fa7fb30f',
  './assets/waldatelier/expansion-woodland-birds.webp':'b08d662afd97fe3b',
  './assets/waldatelier/expansion-woodland-mammals.webp':'49013b2b2d36b572',
  './assets/waldatelier/expansion-undergrowth.webp':'d1d84025033542cb',
  './assets/waldatelier/expansion-meadow-flowers.webp':'c77ec9590d0a48f7',
  './assets/waldatelier/expansion-orchard-produce.webp':'788bcba3490ec631',
  './assets/waldatelier/expansion-woodland-crafts.webp':'5623628724e2e5a6',
  './assets/waldatelier/expansion-music-play.webp':'21f6af74ca161e50',
  './assets/waldatelier/expansion-kitchen-tools.webp':'f550a2cc09dd5a9a',
  './assets/waldatelier/expansion-woodland-household.webp':'09a4c0da650ae10d',
  './assets/waldatelier/expansion-animal-behaviours.webp':'f0872115ee9b8eda',
  './assets/waldatelier/expansion-woodland-trees.webp':'40687075bdee2a9f',
  './assets/waldatelier/expansion-woodland-finds.webp':'c2fc098a25f9ace3',
  './assets/waldatelier/expansion-meadow-pond.webp':'b89baa9f88098ad6',
  './assets/waldatelier/expansion-garden-harvest.webp':'76453daa32428d36',
  './assets/waldatelier/expansion-woodland-equipment.webp':'7cca5d019bd09f7e',
  './assets/waldatelier/expansion-picnic-home.webp':'def89c337accee1b',
  './assets/waldatelier/expansion-seasons-weather.webp':'40b3c510aff5b728',
  './assets/waldatelier/expansion-woodland-actions.webp':'05fca0ffabc21a06',
  './assets/waldatelier/expansion-nature-cycles.webp':'56fb344dcf6716a6',
  './assets/waldatelier/expansion-woodland-places.webp':'a72361022744521a',
  './assets/waldatelier/forest-actions.webp':'25e2c88dd8053e5b',
  './assets/waldatelier/forest-wildlife.webp':'36697977ce1391e1',
  './assets/waldatelier/forest-fox.webp':'e5958deb7111a6e7',
  './assets/waldatelier/rhyme-vocabulary.webp':'563825738c0c15d8',
  './assets/waldatelier/menu.webp':'789580134bc958fc',
  './js/friends/interface.js':'a0e1433fde38e94d',
  './js/friends/hud-art.js':'94a73bfaf53e1179',
  './js/friends/versions.js':'6144f903ea869fa5',
  './js/friends/settings.js':'e3b44507ee3ff71a',
  './js/friends/players.js':'694c877a5f140fb4',
  './assets/forest-friends/world-map.webp':'61046d79d4420e06',
  './assets/forest-friends/den-v2.webp':'64d409b3ec6da974',
  './css/friends.css':'7a97c1630378ccb2',
  './js/friends/content.js':'518ed08ce681e7e5',
  './js/friends/library.js':'9efdce57b886f9e2',
  './js/friends/state.js':'4ca52c5f6a24ca8e',
  './js/friends/play-log.js':'5223994b971861ed',
  './js/friends/world.js':'8ef8a02d482f7a9f',
  './js/friends/painted.js':'4ed06f53283cbca2',
  './js/friends/perf.js':'992c8ad0a5f05f5b',
  './js/friends/world/index.js':'99e47708a22017b3',
  './js/friends/world/noise.js':'b36ee9cea01a9c02',
  './js/friends/world/textures.js':'7c613fffb8b33a41',
  './js/friends/world/streamer.js':'c067cd1d56e694f0',
  './js/friends/world/fade.js':'a2ed6bbd291583f3',
  './js/friends/world/apple-tree.js':'8ce2c0f579332123',
  './js/friends/world/secrets/bark-boat.js':'7563492b26a5aca2',
  './js/friends/world/secrets/common.js':'1ada85040386d538',
  './js/friends/world/secrets/dandelion.js':'a2b4599dda83426e',
  './js/friends/world/secrets/drift.js':'271fe2a1dae377ac',
  './js/friends/world/secrets/flat-stone.js':'219fb527dc3f0b00',
  './js/friends/world/secrets/index.js':'e8aea9e233af06cb',
  './js/friends/world/secrets/leaf-pile.js':'b6f14f6955564fac',
  './js/friends/world/secrets/puddles.js':'809af29ee167a615',
  './js/friends/world/secrets/skipping.js':'cc58b6239346f062',
  './js/friends/world/secrets/snowball.js':'d753c652c7eb4cc9',
  './js/friends/world/secrets/tricks.js':'fb6865e55b04adf1',
  './js/friends/world/secrets/well.js':'158dfb3bed741d29',
  './js/friends/world/secrets/swing.js':'23a6a6de08c93910',
  './js/friends/world/secrets/parcours.js':'fe4c59a81a345c14',
  './js/friends/world/secrets/dormouse.js':'d45d0bc38b9fcae2',
  './js/friends/world/secrets/dormouse-body.js':'f17be267d4e43de2',
  './js/friends/world/secrets/woodpecker.js':'c7b6705c92af06cc',
  './js/friends/world/secrets/woodpecker-body.js':'f03471ece1f131e2',
  './js/friends/world/secrets/fossil.js':'2e18c76aee27b084',
  './js/friends/world/secrets/stone-wall.js':'c15d349ce93e5b41',
  './js/friends/world/secrets/stag-beetle.js':'d63fbdd46f72bc03',
  './js/friends/world/secrets/beast.js':'65465c6a353dbbab',
  './js/friends/world/secrets/boar-body.js':'65ef8b2a438322e0',
  './js/friends/world/secrets/wallow.js':'39911451e76ca7c7',
  './js/friends/world/secrets/windfall.js':'58d9aef9ef92ddfe',
  './js/friends/world/secrets/towers.js':'f20b7a6fa8fed257',
  './js/friends/world/secrets/charcoal.js':'215f7e0d0a0a3b09',
  './js/friends/world/secrets/boulder.js':'828bc3f5590a46e2',
  './js/friends/world/secrets/red-deer-body.js':'cd68eff88c22974d',
  './js/friends/world/secrets/stag.js':'fb09053042e8a414',
  './js/friends/world/secrets/ants.js':'0641ece1d28b84f5',
  './js/friends/world/secrets/hare.js':'40503565f6127bd2',
  './js/friends/world/secrets/balsam.js':'46fb58052bb3b145',
  './js/friends/world/secrets/salamander.js':'33d9811c4f32c030',
  './js/friends/world/secrets/butterfly.js':'bb19ecffa73e9787',
  './js/friends/world/secrets/catchfly.js':'0b3be92df1e20510',
  './js/friends/world/secrets/mole.js':'99e58225439bd73a',
  './js/friends/world/secrets/creature.js':'25da49853c7a9eb9',
  './js/friends/world/secrets/web.js':'50ff1561127fd443',
  './js/friends/world/secrets/snake.js':'a303bad7125b5a82',
  './js/friends/world/secrets/cattail.js':'f1e4819a12098309',
  './js/friends/world/secrets/stone-circle.js':'2bfecac3666eafb2',
  './js/friends/world/log-walk.js':'6af2f1392263b097',
  './js/friends/world/panorama.js':'e8b63e4f1825b82b',
  './js/friends/world/swim.js':'86c1905092b302bb',
  './js/friends/world/life.js':'140d3966063029e8',
  './js/friends/world/footprints.js':'a43408f2aa58e709',
  './js/friends/world/finds.js':'6130368adbacbf6d',
  './js/friends/world/near-grass.js':'016e98f1454b72c8',
  './js/friends/world/water-life.js':'acd953b22631d01d',
  './js/friends/world/visits.js':'a830cb99849d1986',
  './js/friends/world/spray.js':'91bd7eb7504843b5',
  './js/friends/world/big/burrow.js':'62f80a473556a834',
  './js/friends/world/big/sett-room.js':'36f3e8e1b92a4795',
  './js/friends/world/big/lodge-room.js':'74baf6551ed21ba8',
  './js/friends/world/big/high-seat.js':'f5e671f239e48f75',
  './js/friends/world/big/dwarfs.js':'196cbe942826716f',
  './js/friends/world/big/dwarf-factory.js':'71aefedcb2df99a3',
  './js/friends/world/big/factory/plan.js':'11a822617f1ff4a6',
  './js/friends/world/big/factory/works.js':'2ac068b1deb02826',
  './js/friends/world/big/factory/workers.js':'9764f7063ac37877',
  './js/friends/world/big/factory/air.js':'2846c0af818648e7',
  './js/friends/world/big/factory/window.js':'df1ace761fb3cc5d',
  './js/friends/works-sounds.js':'243cc0cce91bfce6',
  './assets/factory/works.bin':'6a3fc5c962b6ad5b',
  './assets/factory/surfaces.webp':'c451b18a894d5788',
  './js/friends/world/big/fall-cave.js':'538423df387c37da',
  './js/friends/world/big/season.js':'a3acee2e92b6bab2',
  './js/friends/world/big/christmas.js':'1386da99687cd42d',
  './js/friends/world/big/lookout.js':'361e3f9f78123de4',
  './js/friends/world/shadows.js':'69d69782ebf5fa91',
  './js/friends/world/ambience.js':'7e1d5beaa797bbde',
  './js/friends/world/rain.js':'8d883ee1555af1fa',
  './js/friends/world/big/well.js':'56128b24b8e4238b',
  './js/friends/world/big/wonders.js':'5167917064334e7a',
  './js/friends/world/tiles.js':'2a37fafe49336068',
  './js/friends/world/landmarks.js':'269700a1992ab8fa',
  './js/friends/world/big/layout.js':'2220c7b2bfaf6860',
  './js/friends/world/big/terrain.js':'ae9c17e3f3b4c11f',
  './js/friends/world/big/index.js':'a59b649d67bf29aa',
  './js/friends/world/big/nav.js':'84d35efb35ca8888',
  './js/friends/world/big/tiles.js':'37ca102bbe533512',
  './js/friends/world/big/water.js':'c67f2a5ad8405059',
  './js/friends/world/big/mirror.js':'27be026bceb30e9b',
  './js/friends/world/big/mountain.js':'ce5434468c0efd32',
  './js/friends/world/big/mountain-life.js':'dab8e3146e765d92',
  './js/friends/world/big/front-rock.js':'28b9cd9b8756492f',
  './js/friends/world/big/spring.js':'7bd2183ad6778e2b',
  './js/friends/world/waves.js':'850d8d243c1f837b',
  './js/friends/world/big/atlas.js':'f9df426e906fc017',
  './js/friends/world/big/decals.js':'e1c79728042f89c8',
  './js/friends/world/big/sites.js':'2a1e41c10cc51cac',
  './js/friends/world/big/cave.js':'f9b76ca95f6db22b',
  './js/friends/world/big/glimpse.js':'f7cd537c6f37760a',
  './js/friends/world/haze.js':'b82470ab5ddbea13',
  './js/friends/world/loose.js':'e384a9391a5f4414',
  './js/friends/world/big/cave-rock.js':'32022226cc41150b',
  './js/friends/world/big/cave-things.js':'b28c7a670541be21',
  './js/friends/world/big/cave-paintings.js':'c23d3bf944aaa3e4',
  './js/friends/world/big/cave-life.js':'20fe182e3f0b892c',
  './js/friends/world/big/lantern.js':'8a0324c71c0f9ee3',
  './js/friends/world/big/craft.js':'5f98a15c76b4ba97',
  './js/friends/world/big/old-tree.js':'a7786e98089a0342',
  './js/friends/world/big/geode.js':'772c39e681fb7b78',
  './js/friends/world/big/beaver.js':'800a268164afd5df',
  './js/friends/world/big/sett.js':'b14fb1a1f28cb48c',
  './js/friends/world/big/bats.js':'99502e616d3b3628',
  './assets/characters/fox.glb':'e8724cdd6daf2435',
  './assets/characters/squirrel.glb':'5d5cde6ad026b712',
  './assets/characters/bird.glb':'6a5b6fdd5d5536be',
  './assets/characters/owl.glb':'96aba372be8612dc',
  './assets/characters/mouse.glb':'62f31c0327b81069',
  './assets/characters/beaver.glb':'7017aa1a9543949e',
  './assets/characters/mailman.glb':'f10e38719cf7247c',
  './assets/characters/deer.glb':'76e76aa3032d6007',
  './assets/characters/frog.glb':'b6a8274bc00c7179',
  './assets/characters/hedgehog.glb':'41b00d11d6a45f5a',
  './assets/characters/fish.glb':'9eb791e073ea4054',
  './assets/characters/kingfisher.glb':'1d41be4f95bbe12e',
  './assets/characters/badger.glb':'ea9f79a06c406e88',
  './assets/characters/ibex.glb':'2fd27fe1eec1f7c5',
  './assets/characters/coats.bin':'034f2594c1d3febc',
  './vendor/three/addons/GLTFLoader.js':'647c7e2c2dcbc119',
  './vendor/three/addons/BufferGeometryUtils.js':'1c65f27ba43725df',
  './vendor/three/addons/SkeletonUtils.js':'6ed06893a413aea6',
  './vendor/meshoptimizer/meshopt_decoder.js':'10b313edaa0e322b',
  './js/friends/forest3d.js':'324c91fd483be032',
  './js/friends/characters3d.js':'4b8bd14ef2ca0ae9',
  './js/friends/liveliness.js':'06429087ba15926a',
  './js/friends/faces.js':'fd081f7db1c68c12',
  './js/friends/face-data.js':'97a146c6104765de',
  './js/friends/fur.js':'fd4a9ee508137f04',
  './js/friends/gestures.js':'4311018db6bba203',
  './js/friends/fox-gear.js':'412835b5a49029a6',
  './js/friends/audio.js':'53695bde6a86a660',
  './js/friends/recordings.js':'1189d089a5cd5100',
  './js/friends/test-panel.js':'398a54c0bdadcd7a',
  './js/friends/speed-test.js':'4aa01673e961bd0a',
  './js/friends/speed-parts.js':'842a2c823da303e3',
  './js/friends/speed-live.js':'dd216339eb9a9099',
  './js/friends/picture.js':'efda326e0e8cba24',
  './js/friends/weather.js':'93d0460f4638174b',
  './js/friends/soundscape.js':'2aa53104b1792b88',
  './js/friends/surround.js':'302252aa74fa768b',
  './js/friends/game.js':'131bf8ed29ffa9db',
  './':'acca70a5082c0f4b',
  './index.html':'acca70a5082c0f4b',
  './css/base.css':'a723c4997d939001',
  './css/screens.css':'06c5700bcd7af543',
  './css/trace.css':'c7fb22d1cb057ecf',
  './css/waldatelier.css':'2a1d8b943b0df010',
  './vendor/three/three.module.js':'104f561458997220',
  './vendor/three/three.core.js':'613e370f76638fde',
  './js/learn/routes.js':'414a0fc81da37b47',
  './js/ui/waldatelier.js':'203ebb7b2da84cf6',
  './js/ui/waldatelier-icons.js':'bae2b14e1b91e90a',
  './assets/waldatelier/navigation.webp':'41e6333c35fded3d',
  './assets/waldatelier/animals.webp':'bb44764718b87c28',
  './assets/waldatelier/creatures.webp':'f69145ea994e0aba',
  './assets/waldatelier/words-one.webp':'0e4ebd1508d7b037',
  './assets/waldatelier/words-two.webp':'2371914cdcdf4f3a',
  './assets/waldatelier/words-three.webp':'7583528cec5cc5e0',
  './assets/waldatelier/discovery.webp':'41b72e4e03b70976',
  './assets/waldatelier/people.webp':'f718a68c558c538d',
  './assets/waldatelier/alphabet.webp':'0d6613bbf5c54cbc',
  './js/core/util.js':'b41ee811d6d631fa',
  './js/core/store.js':'3b34e0a8b53de9e6',
  './js/core/sound.js':'9285b43ed456a155',
  './js/learn/glyphs.js':'ab725f1136abe9b5',
  './js/ui/fx.js':'11c0506b687acbdf',
  './js/ui/parent-gate.js':'b495aa304b94a6f9',
  './js/ui/ui.js':'e1869068975b6a5a',
  './js/ui/pictures.js':'7636dd8920d55c22',
  './js/screens/trace.js':'b712d7055ba47c91',
  './js/app.js':'226e105c48570d27',
  './fonts/andika-400.woff2':'50841fc9db96758f',
  './fonts/andika-700.woff2':'6b73917d10eda36a',
  './fonts/baloo2.woff2':'2e9420db49d01d76',
  './manifest.webmanifest':'000359a481d253d2',
  './icons/icon.svg':'8ca45cc39ee20a24',
  './icons/icon-192.png':'6afb49714c21bea6',
  './icons/icon-512.png':'d025959eea9a1d2b',
  './icons/icon-maskable-512.png':'31d9fc47f5be2240',
  './icons/apple-touch-icon.png':'ff16c4143eed30f2',
  './js/ui/gestures.js':'175c2afdce6abc91',
  './js/scene/materials.js':'2089e1466e993c9e',
  './assets/forest-friends/character-portraits.webp':'de4f63ab4d88b2d8',
};

// This copy's caches. One without the start page is an interrupted download: the start page is always stored last.
async function appCaches(){
  const result=[];
  for(const name of await caches.keys()){
    if(!name.startsWith('farbtupf-'))continue;
    const cache=await caches.open(name),complete=!!await cache.match(INDEX,{ignoreVary:true});
    if(complete||(await cache.keys()).some(r=>own(r.url)))result.push({name,complete,marked:!!await cache.match(ACTIVE_MARKER)});
  }
  return result;
}
async function removeAppCache(name){
  if(!await caches.has(name))return;
  const cache=await caches.open(name),requests=await cache.keys();
  // Other installations can share this origin. Remove only this app's URLs.
  await Promise.all(requests.filter(r=>own(r.url)).map(r=>cache.delete(r)));
  if(!(await cache.keys()).length)await caches.delete(name);
}
async function prepareCache(){
  const all=await appCaches(),entries=all.filter(e=>e.complete);
  // Legacy activation deleted every other cache, so its earliest complete cache
  // is the active one; later caches are abandoned waiting downloads. New releases
  // mark the active cache explicitly. Keep it until the replacement is complete.
  const marked=entries.filter(e=>e.marked);
  const active=self.registration.active?(marked[marked.length-1]?.name||entries[0]?.name):null;
  // What an interrupted download of this same release already stored stays and is continued.
  await Promise.all(all.filter(e=>e.name!==active&&e.name!==CACHE).map(e=>removeAppCache(e.name)));
  return active;
}
// Publishing puts this line in front of js/core/channel.js in the development copy (.github/workflows/pages.yml).
const DEV_LINE='window.WALDPOST_DEV_SITE = true;\n';
async function sameContent(response,path){
  const hash=HASHES[path];
  if(!response||!hash)return false;
  let content=await response.arrayBuffer();
  if(DEV&&path==='./js/core/channel.js'){
    const text=new TextDecoder().decode(content);
    if(text.startsWith(DEV_LINE))content=new TextEncoder().encode(text.slice(DEV_LINE.length));
  }
  const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',content));
  return Array.from(digest.subarray(0,8),b=>b.toString(16).padStart(2,'0')).join('')===hash;
}
// A weak connection may lose single files: each gets three tries, and one that hangs is given up after a minute.
// Shortly after a release the web server may still hand out an older copy of a file. One that does not belong to this
// release is asked for again under an address no cache knows, and never stored: rather no update than a mixed one.
async function download(path,url){
  for(let attempt=1;;attempt++){
    const stop=new AbortController(),timer=setTimeout(()=>stop.abort(),60000);
    try{
      const response=await fetch(new Request(attempt===1?url:url+'?v='+HASHES[path]+'-'+attempt,{cache:'reload',signal:stop.signal}));
      if(!response.ok)throw Object.assign(new TypeError(response.status+' '+url),{final:response.status===404});
      const body=await response.blob();
      const file=new Response(body,{headers:{'Content-Type':response.headers.get('Content-Type')||body.type}});
      if(!await sameContent(file.clone(),path))throw new TypeError('Not from this release: '+url);
      return file;
    }catch(error){
      if(error.final||attempt===3)throw error;
      await new Promise(resolve=>setTimeout(resolve,attempt*1500));
    }finally{clearTimeout(timer);}
  }
}
// Only what changed is downloaded (a few MB instead of the whole app), a few files at a time. Everything finished is kept,
// so an update that iOS stops half-way goes on from there at the next check.
async function fill(active){
  const cache=await caches.open(CACHE),before=active&&active!==CACHE?await caches.open(active):null;
  const store=async path=>{
    const url=new URL(path,SCOPE).href;
    if(await sameContent(await cache.match(url,{ignoreVary:true}),path))return;
    const kept=await before?.match(url,{ignoreVary:true});
    await cache.put(url,await sameContent(kept?.clone(),path)?kept:await download(path,url));
  };
  const queue=ASSETS.filter(path=>path!=='./index.html');let failure;
  await Promise.all(Array.from({length:6},async()=>{
    while(queue.length&&!failure)try{await store(queue.shift());}catch(error){failure=error;}
  }));
  if(failure)throw failure;
  await store('./index.html');
}
async function reportFailure(error){
  for(const client of await self.clients.matchAll({type:'window',includeUncontrolled:true})){
    if(own(client.url))client.postMessage({type:'farbtupf-update-error',name:error.name||'Error',message:error.message||'Update failed'});
  }
}

// Fully cache the release before activation. Legacy installed pages cannot ask a
// waiting worker to activate, so activation must not depend on their JavaScript.
// Current pages reload only on idle screens (updates.js), never during a task.
self.addEventListener('install', (event) => {
  event.waitUntil((async()=>{
    let active=CACHE;
    try{
      active=await prepareCache();
      await fill(active);
      await self.skipWaiting();
    }catch(error){
      if(active!==CACHE&&error.name==='QuotaExceededError')await removeAppCache(CACHE);
      await reportFailure(error);throw error;
    }
  })());
});

self.addEventListener('message', (event) => {
  if (event.data === 'activate') self.skipWaiting();
  if(event.data==='version')event.ports[0]?.postMessage({version:CACHE.match(/^farbtupf-v([^-]+)/)?.[1]||CACHE});
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    appCaches()
      .then(entries=>Promise.all(entries.filter(e=>e.name!==CACHE).map(e=>removeAppCache(e.name))))
      .then(()=>caches.open(CACHE)).then(cache=>cache.put(ACTIVE_MARKER,new Response(CACHE)))
      .then(() => self.clients.claim())
  );
});

// Safari asks for byte ranges even for short audio files. Supply them from the
// complete installed copy so a recording can start without a connection.
async function audioRange(hit, range) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(range);
  if (!match || (!match[1] && !match[2])) return hit;
  const blob = await hit.blob(), size = blob.size;
  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
  const end = match[1] && match[2] ? Math.min(size - 1, Number(match[2])) : size - 1;
  if (start > end) return new Response(null, {status:416, headers:{'Content-Range':'bytes */'+size}});
  return new Response(blob.slice(start, end + 1), {status:206, headers:{
    'Content-Type':blob.type || 'audio/mpeg', 'Accept-Ranges':'bytes',
    'Content-Length':String(end - start + 1), 'Content-Range':'bytes '+start+'-'+end+'/'+size
  }});
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin || !own(req.url)) return;
  // This small independent recovery page must remain reachable from old shells.
  if(new URL(req.url).pathname===new URL('update.html',SCOPE).pathname){event.respondWith(fetch(req,{cache:'no-store'}));return;}
  event.respondWith(
    caches.open(CACHE).then(c=>c.match(req, { ignoreSearch: true })).then((hit) => {
      if (hit) {
        const range = req.headers.get('Range');
        return range && new URL(req.url).pathname.endsWith('.mp3') ? audioRange(hit, range) : hit;
      }
      return fetch(req)
        .then((res) => {
          if (res.ok && res.status !== 206) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => (req.mode === 'navigate' ? caches.open(CACHE).then(c=>c.match('./index.html')) : Response.error()));
    })
  );
});
