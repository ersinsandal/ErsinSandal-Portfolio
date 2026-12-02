import { forwardRef, useSyncExternalStore } from 'react';
import { motion as animated } from 'framer-motion';

const subscribe = () => () => {};
const ready = () => true;
const server = () => false;

// Server HTML and the first hydration pass must be readable even if JS fails.
// Later navigations retain entrance animations; scroll reveals never hide text.
function contentElement(tag) {
  const Component = animated[tag];
  return forwardRef(function ContentMotion({ initial, whileInView, ...props }, ref) {
    const hydrated = useSyncExternalStore(subscribe, ready, server);
    const visibleInitial = whileInView && initial && typeof initial === 'object'
      ? { ...initial, opacity: 1 } : initial;
    return <Component ref={ref} {...props} whileInView={whileInView} initial={hydrated ? visibleInitial : false} />;
  });
}

export const motion = Object.fromEntries(['div', 'h1', 'h2', 'p', 'section', 'article'].map(tag => [tag, contentElement(tag)]));
