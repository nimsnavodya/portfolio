"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

type GameStatus = "idle" | "running" | "gameover";

export type ObstacleKind =
  | "database"
  | "bar-chart"
  | "magnifying-glass"
  | "filter-funnel"
  | "line-chart";

type Obstacle = {
  id: number;
  kind: ObstacleKind;
  x: number;
  width: number;
  height: number;
};

type GroundDash = {
  x: number;
  yOffset: number;
  width: number;
};

const CANVAS_W = 640;
const CANVAS_H = 384;
const GROUND_Y = 306;
const DINO_X = 76;
const DINO_W = 36;
const DINO_H = 44;

const GRAVITY = 2150;
const JUMP_VELOCITY = -730;
const BASE_SPEED = 275;
const MAX_SPEED = 450;
const SPEED_RAMP = 3.2;

const ALL_OBSTACLE_KINDS: readonly ObstacleKind[] = [
  "database",
  "bar-chart",
  "magnifying-glass",
  "filter-funnel",
  "line-chart",
];

const OBSTACLE_DIMENSIONS: Record<ObstacleKind, { width: number; height: number }> = {
  database: { width: 36, height: 44 },
  "bar-chart": { width: 42, height: 42 },
  "magnifying-glass": { width: 40, height: 44 },
  "filter-funnel": { width: 40, height: 42 },
  "line-chart": { width: 46, height: 42 },
};

const INITIAL_DASHES: GroundDash[] = [
  { x: 48, yOffset: 9, width: 14 },
  { x: 118, yOffset: 16, width: 6 },
  { x: 184, yOffset: 10, width: 18 },
  { x: 262, yOffset: 17, width: 10 },
  { x: 338, yOffset: 9, width: 12 },
  { x: 416, yOffset: 15, width: 8 },
  { x: 492, yOffset: 10, width: 20 },
  { x: 568, yOffset: 16, width: 10 },
];

function stepRandom(seed: number): { seed: number; value: number } {
  const next = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return { seed: next, value: next / 4294967296 };
}

function createShuffledBag(seed: number): { bag: ObstacleKind[]; seed: number } {
  const bag = [...ALL_OBSTACLE_KINDS];
  let currentSeed = seed;
  for (let i = bag.length - 1; i > 0; i--) {
    const r = stepRandom(currentSeed);
    currentSeed = r.seed;
    const j = Math.floor(r.value * (i + 1));
    [bag[i], bag[j]] = [bag[j], bag[i]];
  }
  return { bag, seed: currentSeed };
}

function drawDino(
  ctx: CanvasRenderingContext2D,
  x: number,
  bottomY: number,
  legFrame: number,
  isAirborne: boolean,
  isDead: boolean,
) {
  const topY = bottomY - DINO_H;
  ctx.fillStyle = "#000000";

  // Tail (upward-left geometric step)
  ctx.fillRect(x, topY + 18, 6, 12);
  ctx.fillRect(x + 4, topY + 21, 6, 13);

  // Torso
  ctx.fillRect(x + 9, topY + 15, 16, 19);

  // Neck + rounded-block head
  ctx.fillRect(x + 15, topY + 2, 19, 14);
  ctx.fillRect(x + 17, topY, 15, 3);
  // Jaw cutout under snout reveals screen background cleanly
  ctx.clearRect(x + 27, topY + 11, 7, 3);

  // Eye (white square normally; open cross look on collision)
  ctx.fillStyle = "#ffffff";
  if (isDead) {
    ctx.fillRect(x + 20, topY + 4, 5, 5);
    ctx.fillStyle = "#000000";
    ctx.fillRect(x + 22, topY + 6, 1, 1);
  } else {
    ctx.fillRect(x + 20, topY + 4, 3, 3);
  }

  // Front arm
  ctx.fillStyle = "#000000";
  ctx.fillRect(x + 25, topY + 19, 6, 3);
  ctx.fillRect(x + 29, topY + 19, 2, 6);

  // Legs (two alternating run frames, tucked when jumping)
  if (isAirborne) {
    ctx.fillRect(x + 11, bottomY - 12, 4, 9);
    ctx.fillRect(x + 11, bottomY - 5, 6, 3);
    ctx.fillRect(x + 20, bottomY - 12, 4, 8);
    ctx.fillRect(x + 20, bottomY - 6, 6, 3);
  } else if (legFrame === 0) {
    ctx.fillRect(x + 11, bottomY - 10, 4, 10);
    ctx.fillRect(x + 11, bottomY - 2, 7, 2);
    ctx.fillRect(x + 20, bottomY - 10, 4, 5);
  } else {
    ctx.fillRect(x + 11, bottomY - 10, 4, 5);
    ctx.fillRect(x + 20, bottomY - 10, 4, 10);
    ctx.fillRect(x + 20, bottomY - 2, 7, 2);
  }
}

function drawObstacle(ctx: CanvasRenderingContext2D, obstacle: Obstacle, groundY: number) {
  const { kind, x, width, height } = obstacle;
  const topY = groundY - height;
  ctx.save();
  ctx.strokeStyle = "#000000";
  ctx.fillStyle = "#000000";
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  if (kind === "database") {
    const cx = x + width / 2;
    const rx = width / 2 - 2;
    const ry = 6.5;
    const bodyTop = topY + ry;
    const bodyBottom = groundY - ry;

    // Solid black cylinder trunk + bottom ellipse
    ctx.beginPath();
    ctx.ellipse(cx, bodyBottom, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(cx - rx, bodyTop, rx * 2, bodyBottom - bodyTop);

    // Top white ellipse with bold black rim
    ctx.beginPath();
    ctx.ellipse(cx, bodyTop, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Two crisp white tier divider arcs
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2.5;
    for (const bandY of [topY + height * 0.44, topY + height * 0.71]) {
      ctx.beginPath();
      ctx.ellipse(cx, bandY, rx - 0.5, 4.8, 0, 0.12, Math.PI - 0.12);
      ctx.stroke();
    }
  } else if (kind === "bar-chart") {
    const axX = x + 3;
    const axY = groundY - 2;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(axX, topY + 2);
    ctx.lineTo(axX, axY);
    ctx.lineTo(x + width - 1, axY);
    ctx.stroke();

    const barW = 8;
    const gap = 4;
    const bars = [14, 24, 34];
    bars.forEach((h, i) => {
      const bx = axX + 5 + i * (barW + gap);
      ctx.fillRect(bx, axY - h - 1, barW, h);
    });
  } else if (kind === "magnifying-glass") {
    const r = 12.5;
    const cx = x + r + 3;
    const cy = topY + r + 2;

    // Thick diagonal handle down to ground line
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(cx + r * 0.68, cy + r * 0.68);
    ctx.lineTo(x + width - 3, groundY - 2);
    ctx.stroke();

    // White lens interior + bold black ring
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#000000";
    ctx.stroke();

    // Crisp monochrome curved highlight arc inside lens
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, r - 5, Math.PI * 1.1, Math.PI * 1.5);
    ctx.stroke();
  } else if (kind === "filter-funnel") {
    const left = x + 2;
    const right = x + width - 2;
    const midLeft = x + width / 2 - 4.5;
    const midRight = x + width / 2 + 4.5;
    const neckY = topY + height * 0.56;

    // Solid black funnel polygon
    ctx.beginPath();
    ctx.moveTo(left, topY + 2);
    ctx.lineTo(right, topY + 2);
    ctx.lineTo(midRight, neckY);
    ctx.lineTo(midRight, groundY);
    ctx.lineTo(midLeft, groundY);
    ctx.lineTo(midLeft, neckY);
    ctx.closePath();
    ctx.fill();

    // Crisp white horizontal band inside upper mouth so funnel silhouette reads instantly
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(x + 9, topY + 8, width - 18, 3.5);
  } else {
    // Connected data points / line chart
    const axX = x + 3;
    const axY = groundY - 2;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(axX, topY + 2);
    ctx.lineTo(axX, axY);
    ctx.lineTo(x + width - 2, axY);
    ctx.stroke();

    const pts = [
      { px: axX + 6, py: axY - 10 },
      { px: axX + 16, py: axY - 24 },
      { px: axX + 27, py: axY - 14 },
      { px: axX + 37, py: axY - 33 },
    ];
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    pts.forEach((p, idx) => {
      if (idx === 0) ctx.moveTo(p.px, p.py);
      else ctx.lineTo(p.px, p.py);
    });
    ctx.stroke();

    for (const p of pts) {
      ctx.beginPath();
      ctx.arc(p.px, p.py, 4, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff";
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = "#000000";
      ctx.stroke();
    }
  }

  ctx.restore();
}

function drawRestartGlyph(ctx: CanvasRenderingContext2D, cx: number, cy: number) {
  ctx.save();
  ctx.strokeStyle = "#000000";
  ctx.fillStyle = "#000000";
  ctx.lineWidth = 2.2;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(cx, cy, 8, Math.PI * 0.25, Math.PI * 1.82);
  ctx.stroke();

  // Arrowhead
  const tipX = cx + 8 * Math.cos(Math.PI * 1.82);
  const tipY = cy + 8 * Math.sin(Math.PI * 1.82);
  ctx.beginPath();
  ctx.moveTo(tipX + 2, tipY + 4);
  ctx.lineTo(tipX + 3.5, tipY - 3);
  ctx.lineTo(tipX - 3.5, tipY - 1);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function checkCollision(dinoYOffset: number, obstacles: Obstacle[]): boolean {
  const dinoLeft = DINO_X + 7;
  const dinoRight = DINO_X + DINO_W - 6;
  const dinoBottom = GROUND_Y + dinoYOffset - 2;
  const dinoTop = dinoBottom - DINO_H + 6;

  for (const ob of obstacles) {
    const obLeft = ob.x + 6;
    const obRight = ob.x + ob.width - 6;
    const obTop = GROUND_Y - ob.height + 5;
    const obBottom = GROUND_Y;
    if (dinoRight > obLeft && dinoLeft < obRight && dinoBottom > obTop && dinoTop < obBottom) {
      return true;
    }
  }
  return false;
}

function formatScore(value: number) {
  return String(Math.min(99999, Math.max(0, value))).padStart(5, "0");
}

export function LaptopDinoGame() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [status, setStatus] = useState<GameStatus>("idle");
  const [score, setScore] = useState(0);
  const [seenObstacles, setSeenObstacles] = useState<ObstacleKind[]>([]);

  const statusRef = useRef<GameStatus>("idle");
  const dinoYRef = useRef(0);
  const dinoVyRef = useRef(0);
  const obstaclesRef = useRef<Obstacle[]>([]);
  const dashesRef = useRef<GroundDash[]>(INITIAL_DASHES.map((d) => ({ ...d })));
  const distanceRef = useRef(0);
  const scoreRef = useRef(0);
  const highScoreRef = useRef(0);
  const legTimerRef = useRef(0);
  const legFrameRef = useRef(0);
  const bagRef = useRef<ObstacleKind[]>([...ALL_OBSTACLE_KINDS]);
  const rngSeedRef = useRef(0x9e3779b9);
  const nextObstacleGapRef = useRef(180);
  const nextObstacleIdRef = useRef(1);
  const seenSetRef = useRef<Set<ObstacleKind>>(new Set());
  const canRestartRef = useRef(true);
  const restartTimerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastFrameRef = useRef<number | null>(null);
  const reducedMotionRef = useRef(false);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const renderFrame = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.round(CANVAS_W * dpr);
    const targetH = Math.round(CANVAS_H * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    ctx.save();
    ctx.scale(dpr, dpr);

    // Transparent canvas so the laptop display shows exact CSS var(--paper) background
    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

    // Crisp monochrome ground baseline + scrolling dashes
    ctx.strokeStyle = "#000000";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(22, GROUND_Y);
    ctx.lineTo(CANVAS_W - 22, GROUND_Y);
    ctx.stroke();

    ctx.fillStyle = "#000000";
    for (const dash of dashesRef.current) {
      if (dash.x + dash.width > 22 && dash.x < CANVAS_W - 22) {
        const sx = Math.max(22, dash.x);
        const ex = Math.min(CANVAS_W - 22, dash.x + dash.width);
        ctx.fillRect(sx, GROUND_Y + dash.yOffset, ex - sx, 2);
      }
    }

    // Score HUD (pure black top-right)
    ctx.fillStyle = "#000000";
    ctx.font = '600 16px "Inter", Arial, sans-serif';
    ctx.textAlign = "right";
    ctx.textBaseline = "top";
    const hudText =
      highScoreRef.current > 0
        ? `HI ${formatScore(highScoreRef.current)}   ${formatScore(scoreRef.current)}`
        : formatScore(scoreRef.current);
    ctx.fillText(hudText, CANVAS_W - 26, 24);

    // Obstacles
    for (const ob of obstaclesRef.current) {
      drawObstacle(ctx, ob, GROUND_Y);
    }

    // Dinosaur
    const isDead = statusRef.current === "gameover";
    const isAirborne = dinoYRef.current < -0.5;
    drawDino(ctx, DINO_X, GROUND_Y + dinoYRef.current, legFrameRef.current, isAirborne, isDead);

    // Minimal start or restart overlay
    if (statusRef.current === "idle") {
      ctx.fillStyle = "#000000";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = '600 18px "Inter", Arial, sans-serif';
      ctx.fillText("PRESS SPACE OR TAP TO PLAY", CANVAS_W / 2, 134);
      ctx.font = '500 12px "Inter", Arial, sans-serif';
      ctx.fillText("SPACE  ·  UP ARROW  ·  CLICK OR TAP TO JUMP", CANVAS_W / 2, 162);
    } else if (statusRef.current === "gameover") {
      const boxW = 308;
      const boxH = 88;
      const bx = (CANVAS_W - boxW) / 2;
      const by = 92;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(bx, by, boxW, boxH);
      ctx.strokeStyle = "#000000";
      ctx.lineWidth = 2;
      ctx.strokeRect(bx, by, boxW, boxH);

      ctx.fillStyle = "#000000";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = '700 16px "Inter", Arial, sans-serif';
      ctx.fillText("GAME OVER", CANVAS_W / 2, by + 26);

      drawRestartGlyph(ctx, CANVAS_W / 2 - 120, by + 60);
      ctx.font = '600 12px "Inter", Arial, sans-serif';
      ctx.fillText("PRESS SPACE OR TAP TO RESTART", CANVAS_W / 2 + 12, by + 60);
    }

    ctx.restore();
  };

  const stopLoop = () => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    lastFrameRef.current = null;
  };

  const clearRestartTimer = () => {
    if (restartTimerRef.current !== null) {
      window.clearTimeout(restartTimerRef.current);
      restartTimerRef.current = null;
    }
  };

  const stepLoop = (now: number) => {
    if (statusRef.current !== "running") return;

    const prev = lastFrameRef.current ?? now;
    lastFrameRef.current = now;
    const rawDt = Math.min(0.05, Math.max(0, (now - prev) / 1000));
    const speedScale = reducedMotionRef.current ? 0.65 : 1;
    const dt = rawDt * speedScale;

    const currentScore = scoreRef.current;
    const speed = Math.min(MAX_SPEED, BASE_SPEED + currentScore * SPEED_RAMP);

    // Distance & score update
    distanceRef.current += speed * rawDt;
    const nextScore = Math.floor(distanceRef.current / 14);
    if (nextScore !== scoreRef.current) {
      scoreRef.current = nextScore;
      setScore(nextScore);
    }

    // Running leg cadence
    legTimerRef.current += rawDt;
    if (legTimerRef.current >= (reducedMotionRef.current ? 0.2 : 0.1)) {
      legTimerRef.current = 0;
      legFrameRef.current = legFrameRef.current === 0 ? 1 : 0;
    }

    // Scroll ground dashes
    for (const dash of dashesRef.current) {
      dash.x -= speed * dt;
      if (dash.x + dash.width < 16) {
        const r = stepRandom(rngSeedRef.current);
        rngSeedRef.current = r.seed;
        dash.x = CANVAS_W - 12 + r.value * 48;
      }
    }

    // Dino vertical jump physics
    dinoVyRef.current += GRAVITY * dt;
    dinoYRef.current += dinoVyRef.current * dt;
    if (dinoYRef.current >= 0) {
      dinoYRef.current = 0;
      dinoVyRef.current = 0;
    }

    // Move obstacles & cycle all five data-analytics obstacle types
    const moved = obstaclesRef.current
      .map((ob) => ({ ...ob, x: ob.x - speed * dt }))
      .filter((ob) => ob.x + ob.width > -12);

    const lastOb = moved[moved.length - 1];
    const rightGap = lastOb ? CANVAS_W - (lastOb.x + lastOb.width) : CANVAS_W;
    if (rightGap >= nextObstacleGapRef.current) {
      if (bagRef.current.length === 0) {
        const shuffled = createShuffledBag(rngSeedRef.current);
        bagRef.current = shuffled.bag;
        rngSeedRef.current = shuffled.seed;
      }
      const kind = bagRef.current.shift() ?? "database";
      const dims = OBSTACLE_DIMENSIONS[kind];
      moved.push({
        id: nextObstacleIdRef.current++,
        kind,
        x: CANVAS_W + 14,
        width: dims.width,
        height: dims.height,
      });
      if (!seenSetRef.current.has(kind)) {
        seenSetRef.current.add(kind);
        setSeenObstacles(Array.from(seenSetRef.current));
      }
      const rGap = stepRandom(rngSeedRef.current);
      rngSeedRef.current = rGap.seed;
      nextObstacleGapRef.current = 250 + rGap.value * 90;
    }
    obstaclesRef.current = moved;

    // Collision check
    if (checkCollision(dinoYRef.current, moved)) {
      statusRef.current = "gameover";
      setStatus("gameover");
      if (scoreRef.current > highScoreRef.current) {
        highScoreRef.current = scoreRef.current;
      }
      canRestartRef.current = false;
      clearRestartTimer();
      restartTimerRef.current = window.setTimeout(() => {
        canRestartRef.current = true;
        restartTimerRef.current = null;
      }, 180);
      stopLoop();
      renderFrame();
      return;
    }

    renderFrame();
    rafRef.current = window.requestAnimationFrame(stepLoop);
  };

  const startRun = () => {
    stopLoop();
    clearRestartTimer();
    canRestartRef.current = true;
    statusRef.current = "running";
    setStatus("running");

    // Guaranteed order on the first cycle so all 5 obstacles appear cleanly, then shuffled bags.
    bagRef.current = [...ALL_OBSTACLE_KINDS];
    const firstKind = bagRef.current.shift() ?? "database";
    const firstDims = OBSTACLE_DIMENSIONS[firstKind];
    obstaclesRef.current = [
      {
        id: nextObstacleIdRef.current++,
        kind: firstKind,
        x: CANVAS_W - 64,
        width: firstDims.width,
        height: firstDims.height,
      },
    ];
    seenSetRef.current = new Set([firstKind]);
    setSeenObstacles([firstKind]);

    dashesRef.current = INITIAL_DASHES.map((d) => ({ ...d }));
    dinoYRef.current = 0;
    dinoVyRef.current = 0;
    distanceRef.current = 0;
    scoreRef.current = 0;
    setScore(0);
    legTimerRef.current = 0;
    legFrameRef.current = 0;
    nextObstacleGapRef.current = 260;
    lastFrameRef.current = null;

    renderFrame();
    rafRef.current = window.requestAnimationFrame(stepLoop);
  };

  const triggerAction = () => {
    const current = statusRef.current;
    if (current === "idle") {
      startRun();
      return;
    }
    if (current === "gameover") {
      if (canRestartRef.current) startRun();
      return;
    }
    if (dinoYRef.current >= -1) {
      dinoVyRef.current = JUMP_VELOCITY;
    }
  };

  useEffect(() => {
    const rmQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedMotionRef.current = rmQuery.matches;
    const handleRmChange = (event: MediaQueryListEvent) => {
      reducedMotionRef.current = event.matches;
      renderFrame();
    };
    rmQuery.addEventListener("change", handleRmChange);

    const canvas = canvasRef.current;
    const ro = canvas ? new ResizeObserver(() => renderFrame()) : null;
    if (ro && canvas) ro.observe(canvas);

    renderFrame();
    return () => {
      rmQuery.removeEventListener("change", handleRmChange);
      ro?.disconnect();
      stopLoop();
      clearRestartTimer();
    };
  }, []);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const isJumpKey =
      event.key === " " ||
      event.key === "Spacebar" ||
      event.code === "Space" ||
      event.key === "ArrowUp";
    if (!isJumpKey) return;
    event.preventDefault();
    if (event.repeat) return;
    triggerAction();
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "touch") {
      touchStartRef.current = { x: event.clientX, y: event.clientY };
      return;
    }
    if (event.button !== 0) return;
    containerRef.current?.focus({ preventScroll: true });
    triggerAction();
  };

  const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "touch") return;
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start) return;
    if (Math.hypot(event.clientX - start.x, event.clientY - start.y) >= 12) return;
    containerRef.current?.focus({ preventScroll: true });
    triggerAction();
  };

  return (
    <div className="laptop-screen-layer">
      <div
        ref={containerRef}
        className="laptop-screen dino-screen"
        tabIndex={0}
        role="application"
        aria-label="Playable monochrome data endless runner game. Focus and press Space, Up Arrow, or tap to start and jump."
        data-game-state={status}
        data-score={score}
        data-obstacles-seen={seenObstacles.join(",")}
        onKeyDown={handleKeyDown}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
      >
        <canvas ref={canvasRef} className="dino-canvas" width={CANVAS_W} height={CANVAS_H} />
      </div>
    </div>
  );
}
