import { VStack } from "@astryxdesign/core/VStack";

// A thin accent bar across the top of the window that fills as you read down the page.
// Pure CSS (a scroll-driven animation, see .scroll-progress in index.css); browsers
// without support, and people who prefer reduced motion, don't see it.
export default function ScrollProgress() {
  return <VStack aria-hidden className="scroll-progress pointer-events-none fixed inset-x-0 top-0 z-50 h-1 bg-accent-bg" />;
}
