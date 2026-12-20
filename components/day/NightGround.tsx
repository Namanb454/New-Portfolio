"use client";

import { useMotionValue } from "framer-motion";
import Meadow from "../cinema/Meadow";

/* The night counterpart of the marigold field: the glowing meadow, at rest. */
export default function NightGround() {
  const progress = useMotionValue(0);
  const mx = useMotionValue(0);
  return <Meadow progress={progress} mx={mx} />;
}
