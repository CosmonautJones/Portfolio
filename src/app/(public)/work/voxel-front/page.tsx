import type { Metadata } from "next";
import { CaseStudy } from "@/components/portfolio/case-study";
import { PROJECTS } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Voxel Front",
  description:
    "A tilt-shift miniature battle simulator on a destructible voxel engine: plan squads' routes, hold houses, and watch shells open walls and dig craters.",
};

const VOXEL_FRONT_PLAY_URL = "/voxel-front/index.html";
const VOXEL_FRONT_VERSION = PROJECTS.find((project) => project.title === "Voxel Front")?.version;

const GALLERY = [
  {
    src: "/projects/voxel-front.jpg",
    caption:
      "Ten seconds into a battle on the Farmland, twenty units a side, with barns already burning.",
    alt: "A tilt-shift view of farmland with red barns and brick houses, small blue and red voxel soldiers fighting between hedges and fires",
  },
  {
    src: "/projects/voxel-front-plans.jpg",
    caption:
      "Setup on the Village: both armies' plans drawn out, with squads sent round the flanks and into the houses nearest the middle.",
    alt: "The setup screen over a voxel village, with a deploy panel of unit cards, dotted route lines between houses and a Fight button",
  },
  {
    src: "/projects/voxel-front-line.jpg",
    caption:
      "Three rifle squads and a tank boxed together and sent on two legs in a line, each squad with its own numbered points.",
    alt: "Blue rifle squads and a tank in white rings, with dashed numbered routes leading past two brick buildings",
  },
  {
    src: "/projects/voxel-front-house.jpg",
    caption: "Blue riflemen holding a house, firing from its windows at red riflemen out on the lawn.",
    alt: "Two stone houses, with blue soldiers in an upstairs window and a tracer flying toward red soldiers on the grass",
  },
  {
    src: "/projects/voxel-front-craters.jpg",
    caption:
      "After a barrage: shell holes in the field and the road, with the fight still going on round them.",
    alt: "Scorched shell craters in a wheat field and a road beside brick houses, with an explosion against a wall",
  },
  {
    src: "/projects/voxel-front-night.jpg",
    caption: "A night battle on the Village under the light of a flare, with lamps lit in the houses.",
    alt: "A moonlit voxel village with warm-lit windows, small blue and red soldiers advancing across a field under a flare's glow",
  },
  {
    src: "/projects/voxel-front-smoke.jpg",
    caption: "A rifle squad running across the square under the smoke it threw at its marked waypoint.",
    alt: "A drifting white smoke cloud across a cobbled square beside a brick house, with blue soldiers running behind it",
  },
  {
    src: "/projects/voxel-front-breach.jpg",
    caption: "The moment an engineers' charge blows a doorway in an office wall; the riflemen waiting to go through it stand off to one side.",
    alt: "A flash and flying blocks at the foot of a red brick office, with blue engineers and riflemen gathered at a corner nearby",
  },
  {
    src: "/projects/voxel-front-cutaway.jpg",
    caption: "The cutaway (V): a house with blue riflemen in it is cut open at the window sills, so you can watch them hold it.",
    alt: "A stone house with its walls cut away at waist height, blue soldiers inside at the windows and red soldiers out on the grass",
  },
  {
    src: "/projects/voxel-front-path.jpg",
    caption: "A route drawn by dragging from a squad: three squads share the path and fan out at its end, with a dot where each man will stand.",
    alt: "Blue rifle squads in white rings with a dashed numbered route winding between houses, ending in rows of small blue dots",
  },
];

const SECTIONS = [
  {
    heading: "The idea",
    body:
      "A miniature war on a table top, seen through a tilt-shift lens. It runs on the Voxel Demolition engine, but instead of one player taking buildings apart, two armies fight through them. It begins as a battle simulator: you set out two armies, give them plans and press Fight. Economy and base building come later.",
  },
  {
    heading: "Plan, then let it play out",
    body:
      "• Six unit types: riflemen, rocket teams, tanks, howitzers, two-man sniper teams and three-man engineer squads, bought from a 2,000 to unlimited budget\n• Click a squad, then the map, to give it waypoints; click a building to send it in to hold it, or, for engineers, a wall to blow a doorway through\n• Click one of a squad's own waypoints to have it throw smoke there and run the next leg under it\n• Fight by day, at dusk, at night or in fog\n• Drag a box round several squads to send them together, fanned out across the march, and they keep pace on the way\n• Drag from a selected squad to draw its route down an alley in one go; small dots on the ground show where each man will stand\n• Press V to cut open the buildings your men are in and watch them at the windows\n• Auto-fill spends a side's budget on a mixed army with its own plans: some squads hold, some flank, and up to two take the houses nearest the middle\n• Squads without orders hunt the nearest enemy they know about\n• During the battle the speed runs from half to four times, and a director camera follows the fighting",
  },
  {
    heading: "Everything is made of blocks",
    body:
      "The board is a 96 m table on a 480² voxel grid, and every wall, hedge, car and soldier is built from blocks the engine can break. Shells and rockets open holes in walls, tanks ram through hedges and houses, and a building that loses enough of itself comes down under the engine's structural solver. Heavy shells dig craters that deepen where they overlap, and churned ground slows everyone. Soldiers come apart into the blocks they are made of.",
  },
  {
    heading: "Soldiers who use the ground",
    body:
      "Everyone fires only on what they can see, and bullets are real projectiles that hit whatever is in the way. Riflemen look for a wall, hedge or car between them and the enemy, and a man lying in a crater is hidden from fire at ground level. Infantry sent into a building go in through the door, take the windows facing the enemy and move to other windows when the enemy comes round the side. Snipers pick a spot in cover and go for rocket teams first.",
  },
  {
    heading: "Night, fog, smoke and suppression",
    body:
      "Rounds that crack past a man and blasts close by wear his nerve down until he is pinned flat, and a squad with half its men pinned holds where it is. Smoke grenades block sight for about twenty seconds: you mark them on a squad's route, and a squad under fire it can't see throws one by itself. At night men see 15 m, except what fires and flares light; a muzzle flash gives a man away for a second, and a squad hit by fire it can't see sends up a flare. Fog cuts sight to 18 m and fades the board into haze. Engineers walk to a wall you pick, set a charge, pull back and blow a doorway that becomes a door of the building, and an assault squad waits off to one side to go in through it. If neither side has seen the other for a minute or more, the stronger one leaves its houses and goes looking.",
  },
  {
    heading: "How it's built",
    body:
      "Plain ES modules with Three.js r160 as the only dependency, and no build step. The voxel engine (world grid, structural solver, rigid-body physics, effects and audio) is the one from Voxel Demolition, used unchanged but for two hooks (one for the night lighting, one for the cutaway's shader cut); the game sits on top in its own modules for units, navigation, routes, buildings, terrain and the interface. Units route on a 1 m flow field that is rebuilt as walls fall. The tilt-shift is a two-pass blur whose radius grows with distance from a focus band, and it narrows as the camera pulls out so the wide view reads as the smallest model. Bloom and a colour grade go on top. Sound effects were made with ElevenLabs, with Web Audio synthesis playing until each clip arrives. About 200 in-browser checks, driven through Playwright, cover sight lines, routing, drawn paths, building occupation, the cutaway, craters, formations, suppression, smoke, night and fog, breaching, stand-offs and a performance budget per frame.",
  },
  {
    heading: "What's next",
    body:
      "Next comes the rest of the strategy game: an economy and base building, a computer opponent to play skirmishes against, and a campaign.",
  },
];

export default function VoxelFrontCasePage() {
  return (
    <CaseStudy
      title="Voxel Front"
      lede="A tilt-shift miniature battle simulator on a destructible voxel engine. Plan your squads' routes, send them into houses, and watch walls fall. Plays in the browser with a mouse and keyboard."
      tags={["Three.js", "Voxel physics", "Pathfinding", "Web Audio", "ES modules"]}
      githubUrl="https://github.com/CosmonautJones/voxel-front"
      playUrl={VOXEL_FRONT_PLAY_URL}
      playLabel="Play Voxel Front"
      version={VOXEL_FRONT_VERSION}
      gallery={GALLERY}
      sections={SECTIONS}
    />
  );
}
