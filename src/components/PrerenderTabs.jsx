import { AnimatePresence } from 'framer-motion';

// Include inactive tab content in the initial HTML without changing the
// interactive tab layout or its existing enter/exit animations.
export default function PrerenderTabs({ activeKey, children }) {
  const panels = Array.isArray(children) ? children.flat().filter(Boolean) : [children];
  return (
    <>
      <AnimatePresence mode="wait">
        {panels.filter(panel => panel.key === activeKey)}
      </AnimatePresence>
      <div hidden data-static-panels="true">
        {panels.filter(panel => panel.key !== activeKey)}
      </div>
    </>
  );
}
