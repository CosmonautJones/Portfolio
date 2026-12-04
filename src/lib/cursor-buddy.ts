/**
 * Cursor Buddy: Travis's Windows voice + vision assistant.
 * The source repository is private; installers ship from the public releases repo.
 */
export const CURSOR_BUDDY = {
  title: "Cursor Buddy",
  tagline: "An AI buddy that lives by your cursor.",
  summary:
    "Hold Ctrl+Alt, ask out loud, and let go. Buddy looks at your screen, talks back, and points at or draws on the thing it is talking about.",
  platform: "Windows 10 and 11 desktop app",
  /** The build the download button serves today (the newest published release). */
  version: "0.7.0",
  releasesRepo: "https://github.com/CosmonautJones/cursor-buddy-releases",
  downloadUrl: "https://github.com/CosmonautJones/cursor-buddy-releases/releases/latest",
  pagePath: "/work/cursor-buddy",
  image: {
    src: "/projects/cursor-buddy.jpg",
    alt: "Cursor Buddy circling a work order, drawing an arrow to it, and sketching the work order flow beside a synthetic test table",
    width: 1600,
    height: 900,
  },
  highlights: [
    {
      title: "Push to talk anywhere",
      detail: "Hold Ctrl+Alt, speak, release. It captures a screenshot only when you let go.",
    },
    {
      title: "Points and draws",
      detail: "Circles, arrows, boxes, highlights, and whiteboard sketches, each timed to the sentence it belongs to.",
    },
    {
      title: "Acts only as far as you allow",
      detail: "Four access levels, from look only to autopilot. Send, delete, and pay wait for your OK, and it never types into password fields.",
    },
    {
      title: "Hands real work to agents",
      detail: "Delegates code and file chores to background Codex agents, each in its own git worktree, then checks the result against what you asked.",
    },
    {
      title: "Teaches step by step",
      detail: "Ask how to do something and it plans the steps, points at each one, watches you try, and corrects you.",
    },
    {
      title: "Local ears and voice",
      detail: "Whisper and Kokoro run on your GPU, so your audio never leaves the machine. No API key: it runs on your ChatGPT plan.",
    },
  ],
  gallery: [
    {
      src: "/projects/cursor-buddy-teach.jpg",
      alt: "Teach mode on a synthetic work order table: step 2 of 3 tells you to pick Open in the status filter",
      caption: "Teach mode walks you through each step",
      width: 1100,
      height: 717,
    },
    {
      src: "/projects/cursor-buddy-panel.jpg",
      alt: "The Cursor Buddy control panel with access level, mode, and recent conversation",
      caption: "Access level, mode, and history in one panel",
      width: 440,
      height: 704,
    },
    {
      src: "/projects/cursor-buddy-levels.jpg",
      alt: "Four buddy pointers with different outline rings for look, ask, plan, and auto access, each paired with a mode",
      caption: "The outline shows the access level and mode at a glance",
      width: 1070,
      height: 172,
    },
  ],
  requirements: [
    "Windows 10 or 11",
    "A ChatGPT plan (Plus, Pro, Business, and others)",
    "About 800 MB of one-time downloads for the Codex CLI and local speech models",
  ],
} as const;
