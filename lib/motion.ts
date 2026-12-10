export const motionTransition = { duration: 0.22, ease: "easeOut" as const };
export const pageVariants = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0, transition: motionTransition },
};
