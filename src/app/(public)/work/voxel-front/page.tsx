import type { Metadata } from "next";
import { CaseStudy } from "@/components/portfolio/case-study";
import { PROJECTS } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Voxel Front",
  description:
    "A tilt-shift miniature RTS on a destructible voxel engine: lead one company through an eight-mission campaign, take supply flags and build a base against a red commander, or plan a pure battle and watch shells open walls.",
};

const VOXEL_FRONT_PLAY_URL = "/voxel-front/index.html";
const VOXEL_FRONT_VERSION = PROJECTS.find((project) => project.title === "Voxel Front")?.version;

const GALLERY = [
  {
    src: "/projects/voxel-front.jpg",
    caption: "The opening seconds on Farmland. The first impacts leave fires between the fields.",
    alt: "Blue infantry and a tank move past smoke and fires beside a farmhouse.",
  },
  {
    src: "/projects/voxel-front-plans.jpg",
    caption: "The Village before the first move. Follow the dotted lines to compare the two armies’ routes.",
    alt: "A village between blue and red deployment zones with unit cards along the bottom.",
  },
  {
    src: "/projects/voxel-front-line.jpg",
    caption: "A single order gives each squad its own destination.",
    alt: "Three infantry squads and a tank with separate numbered paths through the fields.",
  },
  {
    src: "/projects/voxel-front-house.jpg",
    caption: "A village house shelters a squad as the fight reaches its walls.",
    alt: "Smoke rises outside a stone house in a narrow village street.",
  },
  {
    src: "/projects/voxel-front-craters.jpg",
    caption: "The ground keeps the marks left by each impact.",
    alt: "Scorched ground, craters and smoke near the road across Farmland.",
  },
  {
    src: "/projects/voxel-front-night.jpg",
    caption: "At night, the lights in the village make it easier to follow the fight.",
    alt: "Lit windows and smoke above a village at night.",
  },
  {
    src: "/projects/voxel-front-smoke.jpg",
    caption: "Smoke screens the squad as it crosses the road.",
    alt: "Blue soldiers running beside a smoke cloud between two houses.",
  },
  {
    src: "/projects/voxel-front-breach.jpg",
    caption: "The engineers have pulled back as the doorway opens.",
    alt: "Three blue engineers facing a flash at the base of a brick building.",
  },
  {
    src: "/projects/voxel-front-cutaway.jpg",
    caption: "Press V to see where the squad is standing inside a building.",
    alt: "A cutaway stone house with blue infantry at the windows.",
  },
  {
    src: "/projects/voxel-front-path.jpg",
    caption: "Drag from a selected squad to draw a path for the group.",
    alt: "Three selected squads with a dotted route across farmland.",
  },
  {
    src: "/projects/voxel-front-skirmish.jpg",
    caption: "The two HQs earn supply. The five flags between them are worth extra income.",
    alt: "A village between two headquarters with orange circles around supply flags.",
  },
  {
    src: "/projects/voxel-front-build.jpg",
    caption: "Select engineers to open the build tray while you watch the base take shape.",
    alt: "Engineers beside a blue barracks with three construction choices below.",
  },
  {
    src: "/projects/voxel-front-campaign.jpg",
    caption: "The Long Week keeps the missions along the left edge and the company along the bottom.",
    alt: "A mission list, company strength and recruitment cards over a village.",
  },
  {
    src: "/projects/voxel-front-briefing.jpg",
    caption: "Lights Out takes the company into Old Town at night.",
    alt: "A briefing beside a dark town with lighted windows and a gold Deploy button.",
  },
  {
    src: "/projects/voxel-front-mission.jpg",
    caption: "In The Long Field the company has to survive successive waves of reinforcements.",
    alt: "Blue squads advancing through wheat fields with a survival timer in the corner.",
  },
];

const SECTIONS = [
  {
    heading: "The idea",
    body:
      "A miniature war on a table top, seen through a tilt-shift lens. It runs on the Voxel Demolition engine, but instead of one player taking buildings apart, two armies fight through them. It plays two ways. As a battle simulator, you set out two armies, give them plans and press Fight. As a skirmish, it is a real-time strategy game: supply, flags to take, a base your engineers put up block by block, and a red commander on the other side.",
  },
  {
    heading: "Plan, then let it play out",
    body:
      "• Six unit types: riflemen, rocket teams, tanks, howitzers, two-man sniper teams and three-man engineer squads, bought from a 2,000 to unlimited budget\n• Click a squad, then the map, to give it waypoints; click a building to send it in to hold it, or, for engineers, a wall to blow a doorway through\n• Click one of a squad's own waypoints to have it throw smoke there and run the next leg under it\n• Fight by day, at dusk, at night or in fog\n• Drag a box round several squads to send them together, fanned out across the march, and they keep pace on the way\n• Drag from a selected squad to draw its route down an alley in one go; small dots on the ground show where each man will stand\n• Press V to cut open the buildings your men are in and watch them at the windows\n• Auto-fill spends a side's budget on a mixed army with its own plans: some squads hold, some flank, and up to two take the houses nearest the middle\n• Squads without orders hunt the nearest enemy they know about\n• During the battle the speed runs from half to four times, and a director camera follows the fighting",
  },
  {
    heading: "Skirmish: supply, bases and a red commander",
    body:
      "• Each side starts with an HQ, two rifle squads, engineers and 600 supply; the HQ earns 4 a second and every one of the five supply flags your infantry holds earns 3 more\n• Engineers put up a barracks (rocket teams, snipers), a motor pool (tanks) and gun pits (a howitzer each), in your zone or near a flag you hold; a footprint shows green where it fits\n• Buildings are paid for when placed and rise layer by layer, as real blocks, while an engineer works beside them; shells stop them going up and can bring them down\n• Click a building to buy from it, five in the queue at most, and set where its units gather\n• Orders work during the battle: select squads and send them, and they drop what they were doing and go\n• Red is a commander that thinks once a second: it builds, buys against what it has seen, sends pairs to the flags, guards its buildings and attacks when it is half as strong again as what it knows of you\n• Destroy the enemy HQ or hold it uncontested for 20 seconds. A side with no units and too little supply for a squad loses after 30 seconds.",
  },
  {
    heading: "Campaign: The Long Week",
    body:
      "• Eight missions over one week, each with a short briefing, an order to carry out and two stars to earn: hold out against waves, take and keep flags, blow up a depot or a battery of guns, keep a church tower or the clock tower standing\n• One company fights all of them: squads that survive earn experience and rise from Private to Veteran, firing straighter and steadier with each rank\n• Losses carry over; requisition earned from each win tops squads back up or recruits new ones, from the types each mission unlocks\n• Waves arrive on a timetable, warned three seconds ahead by red chevrons where they will come in\n• Three difficulties set red's numbers and aim; a mission can be retried from its briefing with the company as it was\n• Progress is saved in the browser, so the week can be played over several sittings",
  },
  {
    heading: "Everything is made of blocks",
    body:
      "The board is a 96 m table on a 480² voxel grid, and every wall, hedge, car and soldier is built from blocks the engine can break. Shells and rockets open holes in walls, tanks ram through hedges and houses, and a building that loses enough of itself comes down under the engine's structural solver. Heavy shells dig craters that deepen where they overlap, and churned ground slows everyone. Soldiers come apart into the blocks they are made of.",
  },
  {
    heading: "Soldiers who use the ground",
    body:
      "Select squads and click an enemy to follow it. A red triangle marks the target until it falls. Squads duck behind cover between shots and briefly fire at the last place they saw an enemy. Riflemen look for a wall, hedge or car between them and the enemy, and a man lying in a crater is hidden from fire at ground level. Infantry sent into a building go in through the door, take the windows facing the enemy and move to other windows when the enemy comes round the side. Snipers pick a spot in cover and go for rocket teams first.",
  },
  {
    heading: "Night, fog, smoke and suppression",
    body:
      "Rounds that crack past a man and blasts close by wear his nerve down until he is pinned flat, and a squad with half its men pinned holds where it is. Smoke grenades block sight for about twenty seconds: you mark them on a squad's route, and a squad under fire it can't see throws one by itself. At night men see 15 m, except what fires and flares light; a muzzle flash gives a man away for a second, and a squad hit by fire it can't see sends up a flare. Fog cuts sight to 18 m and fades the board into haze. Engineers walk to a wall you pick, set a charge, pull back and blow a doorway that becomes a door of the building, and an assault squad waits off to one side to go in through it. If neither side has seen the other for a minute or more, the stronger one leaves its houses and goes looking.",
  },
  {
    heading: "How it's built",
    body:
      "Plain ES modules with Three.js r160 as the only dependency, and no build step. The voxel engine (world grid, structural solver, rigid-body physics, effects and audio) is the one from Voxel Demolition, used unchanged but for two hooks (one for the night lighting, one for the cutaway's shader cut); the game sits on top in its own modules for units, navigation, routes, buildings, terrain, supply, bases, the commander, the campaign and the interface. Units route on a 1 m flow field that is rebuilt as walls fall. The tilt-shift is a two-pass blur whose radius grows with distance from a focus band, and it narrows as the camera pulls out so the wide view reads as the smallest model. Bloom and a colour grade go on top. Sound effects were made with ElevenLabs, with Web Audio synthesis playing until each clip arrives. Browser checks, driven through Playwright, cover sight lines, routing, drawn paths, building occupation, the cutaway, craters, formations, suppression, smoke, night and fog, breaching, stand-offs, supply, building, production, orders in battle, the commander, every campaign mission and a performance budget per frame.",
  },
  {
    heading: "What's next",
    body:
      "Next comes depth for the skirmish (commanders with their own styles, upgrades, more maps, alerts and a minimap), then a pass of visual polish.",
  },
];

export default function VoxelFrontCasePage() {
  return (
    <CaseStudy
      title="Voxel Front"
      lede="A tilt-shift miniature RTS on a destructible voxel engine. Lead one company through a week-long campaign, take supply flags and build a base against a red commander, or plan a pure battle and watch walls fall. Plays in the browser with a mouse and keyboard."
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
