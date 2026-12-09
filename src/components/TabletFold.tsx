import { useEffect, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Line, Text } from "@react-three/drei";
import { Quaternion, Vector3, type Group } from "three";
import { storyPlay } from "@/lib/story-play";

const INK = "#1A100E";
const CYAN = "#00E5FF";
const PALE = "#D7FBFF";
const FONT = "/fonts/FrankRuhlLibre-Bold.ttf";
const GOTHIC = "/fonts/GrenzeGotisch.ttf";
const MONO = "/fonts/IBMPlexMono-Regular.ttf";
const DIM = "#FFFFFF";
// Stroke sits up-left of the fill, same gap as the drawings: background shows on the top and left, fill bleeds past the ink on the bottom and right.
const STROKE = 0.04;
const SHIFT_X = -0.046;
const SHIFT_Y = 0.044;

const HALF_W = 1.2;
const HEIGHT = 2.4;
const DEPTH = 1.82;
const OPEN_ANGLE = (48 * Math.PI) / 180;
const SPREAD = 0.52;
const ROOT_PITCH = (-12 * Math.PI) / 180;
const COLUMN_PX = 34 * 16;
const TEXT_INSET_PX = 24;
const GAP_PX = 56;
const FACE_W = HALF_W + 0.06;
const INNER_EDGE: [number, number, number][] = [
  [FACE_W, HEIGHT / 2, DEPTH / 2],
  [FACE_W, -HEIGHT / 2, DEPTH / 2],
  [HALF_W, HEIGHT / 2, DEPTH / 2],
  [HALF_W, -HEIGHT / 2, DEPTH / 2],
  [HALF_W, HEIGHT / 2, -DEPTH / 2],
  [HALF_W, -HEIGHT / 2, -DEPTH / 2],
];

const RIGHT_LETTERS = ["א", "ב", "ג", "ד", "ה"];
const LEFT_LETTERS = ["ו", "ז", "ח", "ט", "י"];
const RIGHT_NUMBERS = ["6", "7", "8", "9", "10"];
const LEFT_NUMBERS = ["1", "2", "3", "4", "5"];

const CRACK_POINTS: [number, number][] = [
  [0, 1.18],
  [0, 0.18],
  [0.13, 0.04],
  [-0.12, -0.08],
  [0, -0.2],
  [0, -1.18],
];

const crackSegments = CRACK_POINTS.slice(1).map((point, index) => {
  const [x1, y1] = CRACK_POINTS[index];
  const [x2, y2] = point;
  return {
    points: [
      [x1, y1, 0],
      [x2, y2, 0],
    ] as [number, number, number][],
    at: index / (CRACK_POINTS.length - 1),
  };
});

const TOP_EDGE = HEIGHT / 2 + SHIFT_Y;
const BOTTOM_EDGE = -HEIGHT / 2 + SHIFT_Y;

// Short burst at the crack. All three sit clear of the frame. The vertical and the left ray read as an arch.
const TOP_SNAPS: [number, number, number][][] = [
  [
    [0.028, TOP_EDGE + 0.09, 0],
    [0.028, TOP_EDGE + 0.19, 0],
  ],
  [
    [-0.04, TOP_EDGE + 0.07, 0],
    [-0.08, TOP_EDGE + 0.145, 0],
  ],
  [
    [0.07, TOP_EDGE + 0.065, 0],
    [0.145, TOP_EDGE + 0.145, 0],
  ],
];

const SNAP_LINES = [
  ...TOP_SNAPS,
  ...TOP_SNAPS.map((segment) =>
    segment.map(([x, y, z]) => {
      const lift = y - TOP_EDGE;
      return [-x, BOTTOM_EDGE - lift, z] as [number, number, number];
    }),
  ),
];

type ProgressRef = { current: number };

const scratch = new Vector3();
const scratchParentQuat = new Quaternion();

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const faceTowardCamera = (sign: number, hingeX: number, yaw: number, camY: number, camZ: number) => {
  const c = Math.cos(yaw);
  const s = Math.sin(yaw);
  const ox = -sign * HALF_W;
  const x = ox * c + hingeX;
  const z = -ox * s;
  const cp = Math.cos(ROOT_PITCH);
  const sp = Math.sin(ROOT_PITCH);
  const wy = -z * sp;
  const wz = z * cp;
  const nx = -sign * c;
  const nz = sign * s;
  const vx = -x;
  const vy = camY - wy;
  const vz = camZ - wz;
  const len = Math.hypot(vx, vy, vz) || 1;
  return (nx * vx + -nz * sp * vy + nz * cp * vz) / len;
};

const screenXOf = (
  camera: { project: (point: Vector3) => Vector3 },
  width: number,
  hingeX: number,
  yaw: number,
  localX: number,
  localY: number,
  localZ: number,
) => {
  const cos = Math.cos(yaw);
  const sin = Math.sin(yaw);
  const x = localX * cos + localZ * sin + hingeX;
  const y = localY;
  const z = -localX * sin + localZ * cos;
  const cp = Math.cos(ROOT_PITCH);
  const sp = Math.sin(ROOT_PITCH);
  scratch.set(x, y * cp - z * sp, y * sp + z * cp);
  scratch.project(camera);
  return (scratch.x * 0.5 + 0.5) * width;
};

const smoothstep = (value: number) => {
  const t = clamp(value, 0, 1);
  return t * t * (3 - 2 * t);
};

const easeOutCubic = (value: number) => {
  const t = clamp(value, 0, 1);
  return 1 - (1 - t) ** 3;
};

// One flick: ease out to the side, ease across to a smaller counter-swing, ease back to rest.
const shakeCurve = (value: number) => {
  if (value <= 0 || value >= 1) return 0;
  if (value < 0.28) return easeOutCubic(value / 0.28);
  if (value < 0.62) return 1 - easeOutCubic((value - 0.28) / 0.34) * 1.4;
  return -0.4 * (1 - easeOutCubic((value - 0.62) / 0.38));
};

const range = (value: number, start: number, end: number) => clamp((value - start) / (end - start), 0, 1);

const pop = (value: number) => {
  if (value <= 0) return 0;
  if (value < 0.65) return (value / 0.65) * 1.14;
  return 1.14 - ((value - 0.65) / 0.35) * 0.14;
};

type PanelProps = {
  width: number;
  height: number;
  color: string;
  left?: boolean;
  right?: boolean;
  top?: boolean;
  bottom?: boolean;
  ink?: boolean;
};

const useStrokePx = () => {
  const size = useThree((state) => state.size);
  const camera = useThree((state) => state.camera);
  const fov = "fov" in camera ? camera.fov : 28;
  const visible = 2 * Math.tan((fov * Math.PI) / 360) * camera.position.length();
  return Math.max(2, (size.height / visible) * (18 / 1000) * HEIGHT);
};

const InkEdge = ({ points }: { points: [number, number, number][] }) => {
  const strokePx = useStrokePx();
  return <Line points={points} color={INK} lineWidth={strokePx} />;
};

const Panel = ({ width, height, color, left = true, right = true, top = true, bottom = true, ink = false }: PanelProps) => {
  const strokePx = useStrokePx();
  const halfW = width / 2;
  const halfH = height / 2;
  const ring: [number, number, number][] = [
    [-halfW + SHIFT_X, halfH + SHIFT_Y, 0.04],
    [halfW + SHIFT_X, halfH + SHIFT_Y, 0.04],
    [halfW + SHIFT_X, -halfH + SHIFT_Y, 0.04],
    [-halfW + SHIFT_X, -halfH + SHIFT_Y, 0.04],
  ];
  const flags = [top, right, bottom, left];
  const gap = flags.findIndex((flag) => !flag);
  const start = gap === -1 ? 0 : (gap + 1) % 4;
  const points: [number, number, number][] = [ring[start]];
  for (let step = 0; step < 4; step += 1) {
    const index = (start + step) % 4;
    if (!flags[index]) break;
    points.push(ring[(index + 1) % 4]);
  }

  if (ink) {
    if (points.length < 2) return null;
    return <Line points={points} color={INK} lineWidth={strokePx} />;
  }

  return (
    <mesh>
      <planeGeometry args={[width, height]} />
      <meshBasicMaterial color={color} />
    </mesh>
  );
};

type GlyphProps = {
  char: string;
  number: string;
  y: number;
  glyphRef: (node: Group | null) => void;
};

const Glyph = ({ char, number, y, glyphRef }: GlyphProps) => {
  const numberSize = number.length > 1 ? 0.22 : 0.28;
  return (
    <group ref={glyphRef} position={[0, y, 0.04]} visible={false}>
      <group>
        <Text
          font={FONT}
          fontSize={0.46}
          color="#FFFFFF"
          anchorX="center"
          anchorY="middle"
          position={[-0.028, -0.026, -0.001]}
          characters="אבגדהוזחטי"
        >
          {char}
        </Text>
        <Text font={FONT} fontSize={0.46} color={INK} anchorX="center" anchorY="middle" characters="אבגדהוזחטי">
          {char}
        </Text>
      </group>
      <group visible={false} scale={0.001}>
        <Text
          font={GOTHIC}
          fontWeight={400}
          fontSize={numberSize}
          color="#FFFFFF"
          anchorX="center"
          anchorY="middle"
          position={[-0.028, -0.026, -0.001]}
          characters="0123456789"
        >
          {number}
        </Text>
        <Text
          font={GOTHIC}
          fontWeight={400}
          fontSize={numberSize}
          color={INK}
          anchorX="center"
          anchorY="middle"
          characters="0123456789"
        >
          {number}
        </Text>
      </group>
    </group>
  );
};

type Vec3 = [number, number, number];

const vadd = (a: Vec3, b: Vec3, scale = 1): Vec3 => [a[0] + b[0] * scale, a[1] + b[1] * scale, a[2] + b[2] * scale];
const vlerp = (a: Vec3, b: Vec3, t: number): Vec3 => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];
const vsub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const vnorm = (a: Vec3): Vec3 => {
  const length = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / length, a[1] / length, a[2] / length];
};

const dimPlay = (clock: number, delay: number) => {
  if (clock < 0) return { draw: 0, on: false };
  if (clock >= 90) return { draw: 1, on: true };
  const local = clock - delay;
  if (local < 0) return { draw: 0, on: false };
  const draw = clamp(local / 0.42, 0, 1);
  const on = local < 0.09 || (local >= 0.17 && local < 0.28) || local >= 0.36;
  return { draw, on };
};

const faceLabel = (node: Group, camera: { quaternion: Quaternion }) => {
  if (!node.parent) return;
  node.parent.updateWorldMatrix(true, false);
  node.parent.getWorldQuaternion(scratchParentQuat);
  node.quaternion.copy(scratchParentQuat.invert()).multiply(camera.quaternion);
};

const DimLabel = ({ position, children }: { position: Vec3; children: string }) => {
  const ref = useRef<Group>(null);
  const { camera } = useThree();
  useFrame(() => {
    if (ref.current) faceLabel(ref.current, camera);
  });
  return (
    <group ref={ref} position={position}>
      <Text font={MONO} fontSize={0.11} color={DIM} anchorX="center" anchorY="middle">
        {children}
      </Text>
    </group>
  );
};

const Measure = ({
  from,
  to,
  offset,
  label,
  draw,
  on,
  labelAt,
}: {
  from: Vec3;
  to: Vec3;
  offset: Vec3;
  label: string;
  draw: number;
  on: boolean;
  labelAt?: Vec3;
}) => {
  const stroke = 1;
  if (!on || draw <= 0.001) return null;
  const start = vadd(from, offset);
  const end = vadd(to, offset);
  const mid = vlerp(start, end, 0.5);
  const grownA = vlerp(mid, start, draw);
  const grownB = vlerp(mid, end, draw);
  const dir = vnorm(vsub(end, start));
  const span = Math.hypot(end[0] - start[0], end[1] - start[1], end[2] - start[2]);
  const gap = Math.min(0.12, span * 0.16);
  const split = !labelAt && draw > 0.62 && span > 0.7;

  return (
    <group>
      {split ? (
        <>
          <Line points={[grownA, vadd(mid, dir, -gap)]} color={DIM} lineWidth={stroke} />
          <Line points={[vadd(mid, dir, gap), grownB]} color={DIM} lineWidth={stroke} />
        </>
      ) : (
        <Line points={[grownA, grownB]} color={DIM} lineWidth={stroke} />
      )}
      {draw > 0.62 && <DimLabel position={labelAt ?? mid}>{label}</DimLabel>}
    </group>
  );
};

const Dimensions = ({ clock }: { clock: number }) => {
  if (clock < 0) return null;
  const height = dimPlay(clock, 0);
  const width = dimPlay(clock, 0.14);
  const depth = dimPlay(clock, 0.28);

  return (
    <group>
      <Measure
        from={[-HALF_W, -HEIGHT / 2, -DEPTH / 2 - 0.16]}
        to={[-HALF_W, -HEIGHT / 2, DEPTH / 2 - 0.2]}
        offset={[0, -0.18, 0]}
        label="18"
        draw={width.draw}
        on={width.on}
      />
      <Measure
        from={[0, -HEIGHT / 2, DEPTH / 2]}
        to={[0, HEIGHT / 2, DEPTH / 2]}
        offset={[0.36, 0, 0.04]}
        label="18"
        draw={height.draw}
        on={height.on}
      />
      <Measure
        from={[-FACE_W, HEIGHT / 2, DEPTH / 2]}
        to={[0.06, HEIGHT / 2, DEPTH / 2]}
        offset={[0, 0.2, 0.02]}
        label="9"
        draw={depth.draw}
        on={depth.on}
      />
    </group>
  );
};

type HalfProps = {
  side: "left" | "right";
  ink?: boolean;
  hingeRef: (node: Group | null) => void;
  paleRef: (node: Group | null) => void;
  innerStrokeRef?: (node: Group | null) => void;
  glyphRefs?: (node: Group | null, index: number) => void;
  glyphOffset?: number;
  letters?: string[];
  numbers?: string[];
  dimClock?: number;
};

const TabletHalf = ({
  side,
  ink = false,
  hingeRef,
  paleRef,
  innerStrokeRef,
  glyphRefs,
  glyphOffset = 0,
  letters = [],
  numbers = [],
  dimClock = -1,
}: HalfProps) => {
  const isLeft = side === "left";
  const direction = isLeft ? 1 : -1;
  const faceW = HALF_W + 0.06;
  const innerX = isLeft ? faceW / 2 : -faceW / 2;

  return (
    <group ref={hingeRef} position={[isLeft ? -HALF_W : HALF_W, 0, 0]}>
      <group position={[direction * (faceW / 2), 0, DEPTH / 2]}>
        <Panel ink={ink} width={faceW} height={HEIGHT} color={CYAN} left={isLeft} right={!isLeft} />
        {ink && (
          <group ref={innerStrokeRef} visible={false}>
            <InkEdge
              points={[
                [innerX + SHIFT_X, HEIGHT / 2 + SHIFT_Y, 0.04],
                [innerX + SHIFT_X, -HEIGHT / 2 + SHIFT_Y, 0.04],
              ]}
            />
          </group>
        )}
      </group>
      <group ref={paleRef} visible={false} position={[direction * HALF_W, 0, DEPTH / 2]} rotation={[0, direction * (Math.PI / 2), 0]}>
        <group position={[direction * (DEPTH / 2), 0, 0]}>
          <Panel ink={ink} width={DEPTH} height={HEIGHT} color={PALE} left={!isLeft} right={isLeft} />
          {!ink &&
            letters.map((char, index) => (
              <Glyph
                key={char}
                char={char}
                number={numbers[index] ?? ""}
                y={0.86 - index * 0.43}
                glyphRef={(node) => glyphRefs?.(node, glyphOffset + index)}
              />
            ))}
        </group>
      </group>
      {!ink && (
        <group position={[direction * (HALF_W / 2), 0, -DEPTH / 2]} rotation={[0, Math.PI, 0]}>
          <Panel width={HALF_W} height={HEIGHT} color={CYAN} left={false} right={false} top={false} bottom={false} />
        </group>
      )}
      {!ink && side === "right" && <Dimensions clock={dimClock} />}
    </group>
  );
};

type SceneProps = {
  progressRef: ProgressRef;
  apartRef: ProgressRef;
  gatherRef: ProgressRef;
  dimensionsRef: ProgressRef;
  reduceMotionRef: ProgressRef;
};

export const TabletFold = ({ progressRef, apartRef, gatherRef, dimensionsRef, reduceMotionRef }: SceneProps) => {
  const rootRef = useRef<Group>(null);
  const leftRef = useRef<Group>(null);
  const rightRef = useRef<Group>(null);
  const leftInkRef = useRef<Group>(null);
  const rightInkRef = useRef<Group>(null);
  const leftPaleRef = useRef<Group>(null);
  const rightPaleRef = useRef<Group>(null);
  const leftInkPaleRef = useRef<Group>(null);
  const rightInkPaleRef = useRef<Group>(null);
  const leftStrokeRef = useRef<Group>(null);
  const rightStrokeRef = useRef<Group>(null);
  const crackRef = useRef<Group>(null);
  const snapRef = useRef<Group>(null);
  const barRefs = useRef<(Group | null)[]>([]);
  const glyphRefs = useRef<(Group | null)[]>([]);
  const shownRef = useRef(0);
  const shownApartRef = useRef(0);
  const shownGatherRef = useRef(0);
  const wobbleClockRef = useRef(0);
  const shakeStartRef = useRef(-1);
  const lastFrameRef = useRef(0);
  const dimClockRef = useRef(-1);
  const [dimClock, setDimClock] = useState(-1);
  const { gl, scene, camera, size } = useThree();

  const applyPose = (delta: number) => {
    const follow = reduceMotionRef.current > 0.5 ? 1 : 1 - Math.exp(-7 * delta);
    const progressGoal = storyPlay.active ? storyPlay.progress : progressRef.current;
    shownRef.current += (progressGoal - shownRef.current) * follow;

    const progress = shownRef.current;
    const crack = smoothstep(range(progress, 0.08, 0.26));
    const open = smoothstep(range(progress, 0.28, 0.62));
    const write = range(progress, 0.64, 1);
    wobbleClockRef.current += delta;
    if (crack < 0.5) shakeStartRef.current = -1;
    else if (shakeStartRef.current < 0 && crack > 0.9 && open < 0.01) shakeStartRef.current = wobbleClockRef.current;
    const sinceShake = shakeStartRef.current < 0 ? 1 : wobbleClockRef.current - shakeStartRef.current;
    const wobble = reduceMotionRef.current > 0.5 || open > 0.01 ? 0 : shakeCurve(sinceShake / 0.34) * 0.04;

    shownApartRef.current += (apartRef.current - shownApartRef.current) * follow;
    const apart = smoothstep(clamp(shownApartRef.current / 0.55, 0, 1));
    shownGatherRef.current += (gatherRef.current - shownGatherRef.current) * follow;
    const gather = shownGatherRef.current;
    const close = smoothstep(range(gather, 0, 0.34));
    const exit = smoothstep(range(gather, 0.72, 1));
    const spread = open * SPREAD;
    if (rootRef.current) {
      rootRef.current.rotation.x = (-12 * Math.PI) / 180;
      rootRef.current.rotation.z = wobble;
      rootRef.current.scale.setScalar(1);
      rootRef.current.position.y = exit * 5.1;
    }
    const poseHinge = (node: Group | null, sign: number) => {
      if (!node) return;
      const stopX = sign * (HALF_W + spread);
      const baseYaw = sign * open * OPEN_ANGLE;
      const goal = faceTowardCamera(sign, stopX, baseYaw, camera.position.y, camera.position.z);
      const yawAt = (hingeX: number) => {
        let faceOn = baseYaw;
        let edgeOn = baseYaw - sign * 1.2;
        for (let step = 0; step < 14; step += 1) {
          const mid = (faceOn + edgeOn) / 2;
          const tooFlat = faceTowardCamera(sign, hingeX, mid, camera.position.y, camera.position.z) > goal;
          if (tooFlat) faceOn = mid;
          else edgeOn = mid;
        }
        return (faceOn + edgeOn) / 2;
      };
      const column = Math.min(COLUMN_PX, size.width);
      const textEdge = (size.width - column) / 2 + TEXT_INSET_PX;
      const target = sign < 0 ? textEdge - GAP_PX : size.width - textEdge + GAP_PX;
      const edgeAt = (hingeX: number) => {
        let edge = sign < 0 ? -Infinity : Infinity;
        for (const [localX, localY, localZ] of INNER_EDGE) {
          const sx = screenXOf(camera, size.width, hingeX, yawAt(hingeX), localX * (sign < 0 ? 1 : -1), localY, localZ);
          edge = sign < 0 ? Math.max(edge, sx) : Math.min(edge, sx);
        }
        return edge;
      };
      let solved = stopX;
      const atStop = edgeAt(stopX);
      const alreadyClear = sign < 0 ? atStop <= target : atStop >= target;
      if (!alreadyClear) {
        let inner = stopX;
        let outer = stopX + sign * 6;
        for (let step = 0; step < 16; step += 1) {
          const mid = (inner + outer) / 2;
          const tooFar = sign < 0 ? edgeAt(mid) < target : edgeAt(mid) > target;
          if (tooFar) outer = mid;
          else inner = mid;
        }
        solved = (inner + outer) / 2;
      }
      const x = stopX + (solved - stopX) * apart * (1 - close);
      node.position.x = x;
      node.rotation.y = yawAt(x);
    };
    poseHinge(leftRef.current, -1);
    poseHinge(leftInkRef.current, -1);
    poseHinge(rightRef.current, 1);
    poseHinge(rightInkRef.current, 1);

    const showPale = open > 0.02;
    if (leftPaleRef.current) leftPaleRef.current.visible = showPale;
    if (rightPaleRef.current) rightPaleRef.current.visible = showPale;
    if (leftInkPaleRef.current) leftInkPaleRef.current.visible = showPale;
    if (rightInkPaleRef.current) rightInkPaleRef.current.visible = showPale;
    const showInner = open > 0.08;
    if (leftStrokeRef.current) leftStrokeRef.current.visible = showInner;
    if (rightStrokeRef.current) rightStrokeRef.current.visible = showInner;

    const showCrack = open < 0.01 && crack > 0.02;
    if (crackRef.current) crackRef.current.visible = showCrack;
    if (snapRef.current) snapRef.current.visible = showCrack && crack > 0.86;
    barRefs.current.forEach((bar, index) => {
      if (!bar) return;
      const spec = crackSegments[index];
      bar.visible = Boolean(spec) && showCrack && crack >= spec.at;
    });

    glyphRefs.current.forEach((glyph, index) => {
      if (!glyph) return;
      const letter = glyph.children[0] as Group | undefined;
      const numeral = glyph.children[1] as Group | undefined;
      const written = pop(smoothstep(range(write, index / 10, (index + 0.72) / 10)));
      const step = index >= 5 ? index - 5 : index + 5;
      const slot = 0.032;
      const swap = smoothstep(range(gather, 0.38 + step * slot, 0.38 + step * slot + slot * 0.72));
      const letterAmount = written * (1 - swap);
      const numberAmount = pop(swap);
      if (letter) {
        letter.visible = letterAmount > 0.02;
        letter.scale.setScalar(Math.max(letterAmount, 0.001));
      }
      if (numeral) {
        numeral.visible = numberAmount > 0.02 && written > 0.02;
        numeral.scale.setScalar(Math.max(numberAmount, 0.001));
      }
      glyph.visible = letterAmount > 0.02 || (numberAmount > 0.02 && written > 0.02);
    });

    const armed = dimensionsRef.current > 0.5 && progress > 0.95 && gather < 0.02;
    if (!armed) {
      if (dimClockRef.current !== -1) {
        dimClockRef.current = -1;
        setDimClock(-1);
      }
      return;
    }
    if (reduceMotionRef.current > 0.5) {
      if (dimClockRef.current < 90) {
        dimClockRef.current = 99;
        setDimClock(99);
      }
      return;
    }
    if (dimClockRef.current >= 1.15) return;
    dimClockRef.current = dimClockRef.current < 0 ? 0 : Math.min(1.15, dimClockRef.current + delta);
    setDimClock(dimClockRef.current);
  };

  useFrame((_, delta) => {
    camera.lookAt(0, 0, 0);
    lastFrameRef.current = performance.now();
    applyPose(delta);
  });

  useEffect(() => {
    const id = window.setInterval(() => {
      camera.lookAt(0, 0, 0);
      if (performance.now() - lastFrameRef.current < 80) return;
      applyPose(0.05);
      gl.render(scene, camera);
    }, 50);
    return () => window.clearInterval(id);
  }, [camera, gl, scene]);

  const setBar = (index: number) => (node: Group | null) => {
    barRefs.current[index] = node;
  };

  const setGlyph = (node: Group | null, index: number) => {
    glyphRefs.current[index] = node;
  };

  return (
    <group ref={rootRef}>
      <TabletHalf
        side="left"
        hingeRef={(node) => {
          leftRef.current = node;
        }}
        paleRef={(node) => {
          leftPaleRef.current = node;
        }}
        glyphRefs={setGlyph}
        glyphOffset={5}
        letters={LEFT_LETTERS}
        numbers={LEFT_NUMBERS}
      />
      <TabletHalf
        side="right"
        hingeRef={(node) => {
          rightRef.current = node;
        }}
        paleRef={(node) => {
          rightPaleRef.current = node;
        }}
        glyphRefs={setGlyph}
        glyphOffset={0}
        letters={RIGHT_LETTERS}
        numbers={RIGHT_NUMBERS}
        dimClock={dimClock}
      />
      <group>
        <TabletHalf
          ink
          side="left"
          hingeRef={(node) => {
            leftInkRef.current = node;
          }}
          paleRef={(node) => {
            leftInkPaleRef.current = node;
          }}
          innerStrokeRef={(node) => {
            leftStrokeRef.current = node;
          }}
        />
        <TabletHalf
          ink
          side="right"
          hingeRef={(node) => {
            rightInkRef.current = node;
          }}
          paleRef={(node) => {
            rightInkPaleRef.current = node;
          }}
          innerStrokeRef={(node) => {
            rightStrokeRef.current = node;
          }}
        />
      </group>
      <group ref={crackRef} position={[0, 0, DEPTH / 2 + 0.06]} visible={false}>
        {crackSegments.map((segment, index) => (
          <group key={`crack-${index}`} ref={setBar(index)} visible={false}>
            <InkEdge points={segment.points} />
          </group>
        ))}
      </group>
      <group ref={snapRef} position={[0, 0, DEPTH / 2 + 0.06]} visible={false}>
        {SNAP_LINES.map((points, index) => (
          <InkEdge key={`snap-${index}`} points={points} />
        ))}
      </group>
    </group>
  );
};
