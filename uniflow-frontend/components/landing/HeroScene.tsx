"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

const PIGIER_BLUE = "#2E7BB8";
const PIGIER_BLUE_DARK = "#1E4D8C";
const PIGIER_YELLOW = "#FFD700";
const ease = [0.25, 0.1, 0.25, 1] as const;

export function HeroScene() {
  const reducedMotion = useReducedMotion();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || reducedMotion) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed top-24 right-6 md:top-28 md:right-10 lg:right-16"
      style={{ zIndex: 9999 }}
    >
      <motion.div
        initial={{ opacity: 0, y: -16, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.7, ease }}
      >
        <motion.div
          animate={{
            y: [0, -8, 0, -5, 0],
            rotate: [0, 0.8, 0, -0.8, 0],
          }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
        >
          <Scene />
        </motion.div>
      </motion.div>

      <Sparkle x={-20} y={-10} delay={0} />
      <Sparkle x={170} y={20} delay={0.8} />
      <Sparkle x={-10} y={90} delay={1.6} />
      <Sparkle x={160} y={100} delay={2.2} />
      <Sparkle x={75} y={-18} delay={3} />
    </div>
  );
}

function Sparkle({ x, y, delay }: { x: number; y: number; delay: number }) {
  return (
    <motion.div
      className="absolute"
      style={{ left: x, top: y }}
      animate={{
        opacity: [0, 1, 0],
        scale: [0, 1.2, 0],
        rotate: [0, 180, 360],
      }}
      transition={{
        duration: 2.2,
        delay,
        repeat: Infinity,
        repeatDelay: 2,
        ease: "easeInOut",
      }}
    >
      <svg width={14} height={14} viewBox="0 0 14 14">
        <path
          d="M7 0 L8.2 5.8 L14 7 L8.2 8.2 L7 14 L5.8 8.2 L0 7 L5.8 5.8 Z"
          fill={PIGIER_YELLOW}
        />
      </svg>
    </motion.div>
  );
}

function Scene() {
  return (
    <svg
      width={160}
      height={120}
      viewBox="0 0 160 120"
      fill="none"
      style={{ overflow: "visible", display: "block" }}
    >
      <defs>
        <linearGradient id="screenBg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#0f172a" />
          <stop offset="100%" stopColor={PIGIER_BLUE_DARK} />
        </linearGradient>
      </defs>

      <motion.ellipse
        cx={80}
        cy={112}
        rx={58}
        ry={3.2}
        fill="#0f172a"
        animate={{ opacity: [0.08, 0.16, 0.08], rx: [55, 62, 55] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
      />

      <motion.g
        initial={{ opacity: 0, x: -20, rotate: -6 }}
        animate={{ opacity: 1, x: 0, rotate: -2 }}
        transition={{ duration: 0.7, delay: 0.15, ease }}
      >
        <motion.g
          animate={{ rotate: [-2, -1, -2] }}
          transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
          style={{ transformOrigin: "35px 80px" }}
        >
          <g transform="translate(10, 76)">
            <rect x={0} y={12} width={48} height={9} rx={1.2} fill="#dc2626" />
            <rect x={0} y={12} width={48} height={2} fill="#991b1b" opacity={0.5} />
            <rect x={46} y={13} width={1.3} height={7} fill="#fecaca" opacity={0.6} />
            <rect x={4} y={16} width={17} height={1.1} rx={0.3} fill="#fff" opacity={0.8} />
            <rect x={4} y={18} width={11} height={0.8} rx={0.25} fill="#fff" opacity={0.55} />
          </g>

          <g transform="translate(6, 62)">
            <rect x={0} y={0} width={52} height={10} rx={1.2} fill={PIGIER_BLUE} />
            <rect x={0} y={0} width={52} height={2.2} fill={PIGIER_BLUE_DARK} opacity={0.6} />
            <rect x={50} y={1.5} width={1.5} height={7.5} fill={PIGIER_YELLOW} />
            <rect x={4} y={3.5} width={19} height={1.3} rx={0.3} fill={PIGIER_YELLOW} />
            <rect x={4} y={5.5} width={15} height={0.9} rx={0.25} fill="#fff" opacity={0.75} />
            <rect x={4} y={7.2} width={11} height={0.7} rx={0.2} fill="#fff" opacity={0.55} />
          </g>

          <g transform="translate(14, 50)">
            <rect x={0} y={0} width={44} height={9} rx={1.2} fill={PIGIER_YELLOW} />
            <rect x={0} y={0} width={44} height={1.8} fill="#f59e0b" opacity={0.45} />
            <rect x={42} y={1.2} width={1.2} height={7} fill="#fde047" />
            <rect x={3} y={3.2} width={14} height={1.1} rx={0.25} fill={PIGIER_BLUE_DARK} />
            <rect x={3} y={5.3} width={10} height={0.8} rx={0.2} fill={PIGIER_BLUE_DARK} opacity={0.75} />
          </g>
        </motion.g>

        <motion.g
          animate={{
            y: [0, -3, 0, -2, 0],
            rotate: [-4, 2, -4],
          }}
          transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
          style={{ transformOrigin: "35px 42px" }}
        >
          <g transform="translate(20, 30)">
            <rect x={0} y={0} width={30} height={22} rx={1} fill="#fff" stroke="#cbd5e1" strokeWidth={0.7} />
            <line x1={3} y1={5} x2={27} y2={5} stroke="#94a3b8" strokeWidth={0.5} />
            <line x1={3} y1={9} x2={25} y2={9} stroke="#94a3b8" strokeWidth={0.5} />
            <line x1={3} y1={13} x2={22} y2={13} stroke="#94a3b8" strokeWidth={0.5} />
            <line x1={3} y1={17} x2={20} y2={17} stroke="#94a3b8" strokeWidth={0.5} />
            <rect x={3} y={18.5} width={14} height={1.6} fill={PIGIER_YELLOW} opacity={0.5} />
          </g>
        </motion.g>
      </motion.g>

      <motion.g
        initial={{ opacity: 0, x: 20, rotate: 5 }}
        animate={{ opacity: 1, x: 0, rotate: 0 }}
        transition={{ duration: 0.8, delay: 0.3, ease }}
        style={{ transformOrigin: "110px 85px" }}
      >
        <motion.g
          animate={{ y: [0, -4, 0, -3, 0] }}
          transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
        >
          <g transform="translate(62, 30)">
            <rect
              x={0}
              y={0}
              width={88}
              height={54}
              rx={3.5}
              fill="#0f172a"
              stroke="#1e293b"
              strokeWidth={1.2}
            />
            <rect x={3} y={3.5} width={82} height={47} rx={2} fill="url(#screenBg)" />

            <motion.rect
              x={8}
              y={9}
              width={16}
              height={1.8}
              rx={0.4}
              fill={PIGIER_YELLOW}
              animate={{ opacity: [0.7, 1, 0.7] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            />
            <rect x={8} y={13} width={24} height={1.2} rx={0.3} fill="#fff" opacity={0.75} />
            <rect x={8} y={16} width={20} height={1.2} rx={0.3} fill="#fff" opacity={0.55} />
            <motion.rect
              x={29}
              y={16}
              width={1.2}
              height={1.4}
              fill="#fff"
              animate={{ opacity: [1, 0, 1] }}
              transition={{ duration: 1.1, repeat: Infinity, ease: "linear" }}
            />

            <rect
              x={8}
              y={22}
              width={32}
              height={20}
              rx={1.2}
              fill="#fff"
              opacity={0.07}
              stroke="#fff"
              strokeWidth={0.3}
              strokeOpacity={0.2}
            />
            <motion.rect
              x={11}
              y={35}
              width={3.5}
              rx={0.3}
              fill={PIGIER_YELLOW}
              animate={{ height: [4, 13, 7, 15, 9, 4], y: [38, 29, 35, 27, 33, 38] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.rect
              x={16}
              y={31}
              width={3.5}
              rx={0.3}
              fill="#38bdf8"
              animate={{ height: [9, 5, 13, 7, 11, 9], y: [33, 37, 29, 35, 31, 33] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut", delay: 0.3 }}
            />
            <motion.rect
              x={21}
              y={27}
              width={3.5}
              rx={0.3}
              fill="#fff"
              opacity={0.85}
              animate={{ height: [13, 8, 15, 11, 9, 13], y: [29, 34, 27, 31, 33, 29] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut", delay: 0.6 }}
            />
            <motion.rect
              x={26}
              y={33}
              width={3.5}
              rx={0.3}
              fill={PIGIER_YELLOW}
              animate={{ height: [7, 14, 5, 12, 10, 7], y: [35, 28, 37, 30, 32, 35] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut", delay: 0.9 }}
            />
            <motion.rect
              x={31}
              y={29}
              width={3.5}
              rx={0.3}
              fill="#38bdf8"
              animate={{ height: [11, 9, 7, 15, 13, 11], y: [31, 33, 35, 27, 29, 31] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut", delay: 1.2 }}
            />

            <rect
              x={44}
              y={22}
              width={34}
              height={20}
              rx={1.2}
              fill="#fff"
              opacity={0.07}
              stroke="#fff"
              strokeWidth={0.3}
              strokeOpacity={0.2}
            />
            <motion.path
              d="M 46 38 L 50 32 L 54 34 L 58 28 L 62 31 L 66 25 L 70 29 L 76 23"
              stroke={PIGIER_YELLOW}
              strokeWidth={1.4}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: [0, 1, 1, 0] }}
              transition={{
                duration: 5,
                times: [0, 0.4, 0.8, 1],
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
            <motion.circle
              cx={76}
              cy={23}
              r={1.3}
              fill={PIGIER_YELLOW}
              animate={{ scale: [1, 1.4, 1], opacity: [1, 0.6, 1] }}
              transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
            />
          </g>

          <path d="M 57 84 L 151 84 L 145 90 L 63 90 Z" fill="#0f172a" />
          <rect x={98} y={85.2} width={12} height={1.2} rx={0.6} fill="#475569" />
        </motion.g>
      </motion.g>

      <motion.g
        initial={{ opacity: 0, scale: 0, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ delay: 1.2, duration: 0.5, ease }}
      >
        <motion.g
          animate={{ y: [0, -4, 0], rotate: [-3, 3, -3] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          style={{ transformOrigin: "138px 25px" }}
        >
          <g transform="translate(122, 10)">
            <rect x={0} y={0} width={32} height={18} rx={4} fill="#fff" stroke={PIGIER_BLUE} strokeWidth={1} />
            <path d="M 8 18 L 10 22 L 13 18 Z" fill="#fff" stroke={PIGIER_BLUE} strokeWidth={1} strokeLinejoin="round" />
            <motion.circle
              cx={9}
              cy={9}
              r={1.3}
              fill={PIGIER_BLUE}
              animate={{ opacity: [0.3, 1, 0.3] }}
              transition={{ duration: 1.2, repeat: Infinity, delay: 0 }}
            />
            <motion.circle
              cx={15}
              cy={9}
              r={1.3}
              fill={PIGIER_BLUE}
              animate={{ opacity: [0.3, 1, 0.3] }}
              transition={{ duration: 1.2, repeat: Infinity, delay: 0.3 }}
            />
            <motion.circle
              cx={21}
              cy={9}
              r={1.3}
              fill={PIGIER_BLUE}
              animate={{ opacity: [0.3, 1, 0.3] }}
              transition={{ duration: 1.2, repeat: Infinity, delay: 0.6 }}
            />
          </g>
        </motion.g>
      </motion.g>

      <motion.g
        initial={{ opacity: 0, x: -30 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 1.4, duration: 0.6, ease }}
      >
        <motion.g
          animate={{ y: [0, -5, 0, -3, 0], rotate: [-15, -10, -15] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          style={{ transformOrigin: "-5px 20px" }}
        >
          <g transform="translate(-8, 10) rotate(-12)">
            <rect x={0} y={0} width={3} height={30} rx={1.2} fill={PIGIER_YELLOW} />
            <rect x={0} y={0} width={3} height={4} rx={1.2} fill={PIGIER_BLUE} />
            <path d="M 0 30 L 1.5 34 L 3 30 Z" fill="#1e1b0f" />
            <rect x={0.5} y={4} width={2} height={0.6} fill="#f59e0b" />
          </g>
        </motion.g>
      </motion.g>

      <motion.g
        animate={{ y: [-6, 6, -6], rotate: [0, 12, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      >
        <motion.g
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.9, 0.9, 0] }}
          transition={{ duration: 6, times: [0, 0.2, 0.8, 1], repeat: Infinity, repeatDelay: 1 }}
        >
          <g transform="translate(140, 50)">
            <circle cx={0} cy={0} r={4.5} fill="#fff" stroke={PIGIER_BLUE} strokeWidth={0.7} />
            <path
              d="M -2.5 -1 L -2.5 1.5 M 2.5 -1 L 2.5 1.5 M -1.5 -0.5 L 1.5 -0.5"
              stroke={PIGIER_BLUE}
              strokeWidth={0.6}
              fill="none"
              strokeLinecap="round"
            />
            <circle cx={0} cy={2} r={0.5} fill={PIGIER_YELLOW} />
          </g>
        </motion.g>
      </motion.g>
    </svg>
  );
}
