import { motion } from "framer-motion";

/** Fades / lifts children into view once when scrolled to. */
export default function Reveal({
  as = "div",
  delay = 0,
  y = 32,
  className,
  children,
  ...rest
}) {
  const Comp = motion[as] ?? motion.div;
  return (
    <Comp
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -80px 0px" }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
      {...rest}
    >
      {children}
    </Comp>
  );
}
