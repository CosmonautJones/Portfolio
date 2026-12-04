export type SelectedProjectStory = {
  id: string;
  title: string;
  kind: string;
  /** Honest stage, shown in the card's lamp color. */
  status: string;
  /** One plain line on why the project exists. */
  hook: string;
  problem: string;
  role: string;
  evidence: string;
  scope: string;
  href: string;
  linkLabel: string;
  awardUrl?: string;
  accent: "blue" | "green" | "red";
};

export const SELECTED_PROJECT_STORIES: readonly SelectedProjectStory[] = [
  {
    id: "m-local",
    title: "M-Local",
    kind: "Team hackathon project",
    status: "Award-winning prototype · release candidate",
    hook: "Local offers for U-M students, redeemed with a QR code at the counter.",
    problem: "Help U-M students find local business offers and redeem one in person.",
    role: "Built the UI and the QR redemption flow on a four-person, 24-hour team, then carried most of the hardening after the event.",
    evidence: "Local Impact Grand Prize at JacHacks a2Tech, awarded to the team and recorded on Devpost.",
    scope: "Not live yet: main is a release candidate and a public rollout hasn't been approved. The original prototype was a team effort.",
    href: "/work/m-local",
    linkLabel: "Read the M-Local story",
    awardUrl: "https://devpost.com/software/m-local",
    accent: "blue",
  },
  {
    id: "mcp-cobol-bridge",
    title: "MCP-to-COBOL bridge",
    kind: "Production contribution / synthetic illustration",
    status: "Production work · shown with synthetic code",
    hook: "Let QA and Support ask questions of COBOL business rules without touching the code.",
    problem: "Help QA, Support, and engineering investigate business behavior held in COBOL.",
    role: "Built a security-filtered, read-only MCP interface at Global Shop Solutions, with training and documentation.",
    evidence: "The public companion checks a fictional rule lookup and rejects an unknown rule ID.",
    scope: "Public code, data, and architecture examples are synthetic. They illustrate the problem; the original implementation remains private.",
    href: "/work/mcp-cobol-bridge",
    linkLabel: "Read the synthetic bridge case study",
    accent: "green",
  },
  {
    id: "travos",
    title: "TravOS",
    kind: "Engineering prototype",
    status: "Prototype · v0.1.0 · private repo",
    hook: "A coding agent saying “done” isn't proof. TravOS waits for the checks.",
    problem: "Coding agents report success the work doesn't always back up. I want a kernel that accepts a task only once independent checks prove the output exists and passes.",
    role: "Building it in Python: it freezes each task's contract, runs a bounded worker, verifies the exact output, then delivers it to a local Git branch. Every dispatch, rejection, and correction is kept as a receipt.",
    evidence: "Governed execution v1 merged in November 2026 with 1,801 tests passing on Windows and Linux CI. Its first live run that month finished two parallel tasks and a synthesis on the happy path.",
    scope: "The public demo uses scripted workers, and the repo is private. Its own readiness check still says not ready for autonomy; next is running more real missions before any learning features.",
    href: "/work/travos",
    linkLabel: "Inspect the TravOS prototype",
    accent: "red",
  },
];
