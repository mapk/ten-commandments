import { useEffect, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Line, Text } from "@react-three/drei";
import { Color, Quaternion, Vector3, type Group, type Material, type Object3D } from "three";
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
const PAIR_GAP_PX = 168;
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
const LEFT_VERSES = [
  "I am the LORD thy God.",
  "Thou shalt have no other gods before me. Thou shalt not make unto thee any graven image.",
  "Thou shalt not take the name of the LORD thy God in vain.",
  "Remember the sabbath day, to keep it holy.",
  "Honor father and mother.",
];
const RIGHT_VERSES = [
  "Thou shalt not murder.",
  "Thou shalt not commit adultery.",
  "Thou shalt not steal.",
  "Thou shalt not bear false witness against thy neighbor.",
  "Thou shalt not covet thy neighbor’s house, wife, servants, animals, or anything else.",
];
const VERSE_FONT = 0.108;
const VERSE_LEADING = 1.08;

const stackVerseY = (counts: number[]) => {
  const heights = counts.map((count) => count * VERSE_FONT * VERSE_LEADING);
  const gap = 0.05;
  const total = heights.reduce((sum, height) => sum + height, 0) + gap * (heights.length - 1);
  let cursor = total / 2;
  return heights.map((height) => {
    const center = cursor - height / 2;
    cursor -= height + gap;
    return Math.round(center * 1000) / 1000;
  });
};

const LEFT_VERSE_Y = stackVerseY([1, 5, 3, 2, 1]);
const RIGHT_VERSE_Y = stackVerseY([1, 2, 1, 3, 4]);
const HALF_CORNERS: [number, number, number][] = [
  [0, HEIGHT / 2, 0.05],
  [0, -HEIGHT / 2, DEPTH],
  [FACE_W, HEIGHT / 2, DEPTH / 2],
  [FACE_W, -HEIGHT / 2, DEPTH / 2],
  [HALF_W, HEIGHT / 2, DEPTH],
  [HALF_W, -HEIGHT / 2, 0.02],
  [HALF_W + DEPTH * 0.55, HEIGHT / 2, DEPTH / 2],
  [HALF_W + DEPTH * 0.55, -HEIGHT / 2, DEPTH / 2],
  [HALF_W, HEIGHT / 2, -DEPTH / 2],
  [HALF_W, -HEIGHT / 2, -DEPTH / 2],
  [0, HEIGHT / 2, -DEPTH / 2],
  [0, -HEIGHT / 2, -DEPTH / 2],
];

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
const projectScratch = new Vector3();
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

const VerseFace = ({
  lines,
  ys,
  onLine,
}: {
  lines: string[];
  ys: number[];
  onLine: (index: number, node: Group | null) => void;
}) => (
  <group>
    {lines.map((line, index) => (
      <group
        key={line.slice(0, 20)}
        ref={(node) => onLine(index, node)}
        position={[0, ys[index], 0.05]}
        visible={false}
        scale={0.001}
      >
        <Text
          font={GOTHIC}
          fontWeight={400}
          fontSize={VERSE_FONT}
          maxWidth={1.52}
          lineHeight={VERSE_LEADING}
          textAlign="center"
          anchorX="center"
          anchorY="middle"
          color="#FFFFFF"
          position={[-0.008, -0.008, -0.001]}
        >
          {line}
        </Text>
        <Text
          font={GOTHIC}
          fontWeight={400}
          fontSize={VERSE_FONT}
          maxWidth={1.52}
          lineHeight={VERSE_LEADING}
          textAlign="center"
          anchorX="center"
          anchorY="middle"
          color={INK}
        >
          {line}
        </Text>
      </group>
    ))}
  </group>
);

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
  verses?: string[];
  verseY?: number[];
  verseOffset?: number;
  verseRefs?: (index: number, node: Group | null) => void;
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
  verses,
  verseY,
  verseOffset = 0,
  verseRefs,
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
          {!ink && verses && verseY && verseRefs ? (
            <VerseFace lines={verses} ys={verseY} onLine={(index, node) => verseRefs(verseOffset + index, node)} />
          ) : null}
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
  reentryRef: ProgressRef;
  spreadRef: ProgressRef;
  pairRef: ProgressRef;
  dimensionsRef: ProgressRef;
  reduceMotionRef: ProgressRef;
};

export const TabletFold = ({ progressRef, apartRef, gatherRef, reentryRef, spreadRef, pairRef, dimensionsRef, reduceMotionRef }: SceneProps) => {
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
  const verseLineRefs = useRef<(Group | null)[]>([]);
  const strokeColorRef = useRef(INK);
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
    const reentry = reentryRef.current;
    // Lift clears the top. The side park is at mid height, so the return never travels the top corners.
    const offstage = reentry > 0.001;
    const parkT = offstage ? 1 : 0;
    const lowerT = offstage ? 1 : 0;
    const enterT = smoothstep(range(reentry, 0.08, 0.34));
    const verseAt = (step: number) => {
      const start = 0.4 + step * 0.056;
      return smoothstep(range(reentry, start, start + 0.048));
    };
    const spread = open * SPREAD;
    if (rootRef.current) {
      rootRef.current.rotation.x = (-12 * Math.PI) / 180;
      rootRef.current.rotation.z = wobble;
      rootRef.current.scale.setScalar(1);
      rootRef.current.position.y = exit * (1 - lowerT) * 5.1;
    }
    const spanScreen = (sign: number, hingeX: number, yaw: number) => {
      let minX = Infinity;
      let maxX = -Infinity;
      const flip = sign < 0 ? 1 : -1;
      for (const [localX, localY, localZ] of HALF_CORNERS) {
        const sx = screenXOf(camera, size.width, hingeX, yaw, localX * flip, localY, localZ);
        minX = Math.min(minX, sx);
        maxX = Math.max(maxX, sx);
      }
      return { minX, maxX };
    };
    const parkHinge = (sign: number, restX: number, yaw: number) => {
      let near = restX;
      let far = restX + sign * 24;
      for (let step = 0; step < 14; step += 1) {
        const mid = (near + far) / 2;
        const { minX, maxX } = spanScreen(sign, mid, yaw);
        const cleared = sign < 0 ? maxX < -24 : minX > size.width + 24;
        if (cleared) far = mid;
        else near = mid;
      }
      return far;
    };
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
      const restX = stopX + (solved - stopX) * apart * (1 - close);
      const restYaw = yawAt(restX);
      const parked = parkT > 0.001 ? parkHinge(sign, restX, restYaw) : restX;
      const home = restX + (parked - restX) * parkT * (1 - enterT);
      const part = smoothstep(clamp(spreadRef.current, 0, 1));
      const pairT = clamp(pairRef.current, 0, 1);
      const base = home + (solved - stopX) * part;
      let x = base;
      if (pairT > 0.001) {
        const targetEdge = edgeAt(base) + sign * (PAIR_GAP_PX / 2) * pairT;
        let inner = base;
        let outer = base + sign * 4;
        for (let step = 0; step < 14; step += 1) {
          const mid = (inner + outer) / 2;
          const edge = edgeAt(mid);
          const passed = sign < 0 ? edge < targetEdge : edge > targetEdge;
          if (passed) outer = mid;
          else inner = mid;
        }
        x = (inner + outer) / 2;
      }
      node.position.x = x;
      node.rotation.y = part > 0.001 || pairT > 0.001 ? yawAt(x) : parkT > 0.001 ? restYaw : yawAt(home);
    };
    poseHinge(leftRef.current, -1);
    poseHinge(leftInkRef.current, -1);
    poseHinge(rightRef.current, 1);
    poseHinge(rightInkRef.current, 1);

    const strokeColor = reentry > 0.02 ? CYAN : INK;
    if (strokeColor !== strokeColorRef.current) {
      strokeColorRef.current = strokeColor;
      const paintStroke = (node: Group | null) => {
        node?.traverse((child) => {
          const material = (child as { material?: Material | Material[] }).material;
          const materials = Array.isArray(material) ? material : material ? [material] : [];
          materials.forEach((entry) => {
            if ("color" in entry && entry.color instanceof Color) entry.color.set(strokeColor);
          });
        });
      };
      paintStroke(leftInkRef.current);
      paintStroke(rightInkRef.current);
    }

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
      const verse = verseAt(step);
      const letterAmount = written * (1 - swap);
      const numberAmount = pop(swap) * (1 - verse);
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

    verseLineRefs.current.forEach((node, step) => {
      if (!node) return;
      const verseScale = pop(verseAt(step));
      node.visible = verseScale > 0.02;
      node.scale.setScalar(Math.max(verseScale, 0.001));
    });

    rootRef.current?.updateWorldMatrix(true, true);
    const publishVerse = (step: number, node: Group | null) => {
      const key = `verse-${step}`;
      if (!node?.visible) {
        document.documentElement.style.setProperty(`--${key}-on`, "0");
        return;
      }
      let minX = Infinity;
      let maxX = -Infinity;
      let minY = Infinity;
      let maxY = -Infinity;
      node.updateWorldMatrix(true, true);
      node.traverse((child) => {
        const mesh = child as Object3D & {
          isMesh?: boolean;
          geometry?: { boundingBox: { min: Vector3; max: Vector3 } | null; computeBoundingBox: () => void };
        };
        if (!mesh.isMesh || !mesh.geometry) return;
        if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
        const box = mesh.geometry.boundingBox;
        if (!box) return;
        for (const x of [box.min.x, box.max.x]) {
          for (const y of [box.min.y, box.max.y]) {
            for (const z of [box.min.z, box.max.z]) {
              projectScratch.set(x, y, z);
              projectScratch.applyMatrix4(mesh.matrixWorld);
              projectScratch.project(camera);
              const sx = (projectScratch.x * 0.5 + 0.5) * size.width;
              const sy = (-projectScratch.y * 0.5 + 0.5) * size.height;
              minX = Math.min(minX, sx);
              maxX = Math.max(maxX, sx);
              minY = Math.min(minY, sy);
              maxY = Math.max(maxY, sy);
            }
          }
        }
      });
      if (!Number.isFinite(minX) || maxX - minX < 8) {
        document.documentElement.style.setProperty(`--${key}-on`, "0");
        return;
      }
      document.documentElement.style.setProperty(`--${key}-on`, "1");
      document.documentElement.style.setProperty(`--${key}-min-x`, minX.toFixed(1));
      document.documentElement.style.setProperty(`--${key}-max-x`, maxX.toFixed(1));
      document.documentElement.style.setProperty(`--${key}-min-y`, minY.toFixed(1));
      document.documentElement.style.setProperty(`--${key}-max-y`, maxY.toFixed(1));
    };
    verseLineRefs.current.forEach((node, step) => publishVerse(step, node));
    const publishAnchor = (name: string, node: Group | null, x: number, y: number) => {
      if (!node) return;
      projectScratch.set(x, y, 0.05);
      node.updateWorldMatrix(true, false);
      node.localToWorld(projectScratch);
      projectScratch.project(camera);
      const sx = (projectScratch.x * 0.5 + 0.5) * size.width;
      const sy = (-projectScratch.y * 0.5 + 0.5) * size.height;
      document.documentElement.style.setProperty(`--${name}-x`, sx.toFixed(1));
      document.documentElement.style.setProperty(`--${name}-y`, sy.toFixed(1));
    };
    const borderY = HEIGHT / 2 + SHIFT_Y;
    publishAnchor("tablet-left-top", leftPaleRef.current, DEPTH / 2, HEIGHT / 2);
    publishAnchor("tablet-left-top-a", leftPaleRef.current, SHIFT_X, borderY);
    publishAnchor("tablet-left-top-b", leftPaleRef.current, DEPTH + SHIFT_X, borderY);
    publishAnchor("tablet-left-bottom", leftPaleRef.current, DEPTH / 2, -HEIGHT / 2);
    publishAnchor("tablet-right-top", rightPaleRef.current, -DEPTH / 2, HEIGHT / 2);
    publishAnchor("tablet-right-top-a", rightPaleRef.current, -DEPTH + SHIFT_X, borderY);
    publishAnchor("tablet-right-top-b", rightPaleRef.current, SHIFT_X, borderY);
    publishAnchor("tablet-right-bottom", rightPaleRef.current, -DEPTH / 2, -HEIGHT / 2);
    const fov = "fov" in camera ? camera.fov : 28;
    const visible = 2 * Math.tan((fov * Math.PI) / 360) * camera.position.length();
    const strokePx = Math.max(2, (size.height / visible) * (18 / 1000) * HEIGHT);
    document.documentElement.style.setProperty("--tablet-stroke", strokePx.toFixed(2));
    const publishSpan = (name: string, node: Group | null) => {
      if (!node) return;
      let minX = Infinity;
      let maxX = -Infinity;
      let maxY = -Infinity;
      node.updateWorldMatrix(true, true);
      node.traverse((child) => {
        const geometry = (child as { geometry?: { type?: string; boundingBox: { min: Vector3; max: Vector3 } | null; computeBoundingBox: () => void } }).geometry;
        if (!geometry || geometry.type !== "PlaneGeometry") return;
        if (!geometry.boundingBox) geometry.computeBoundingBox();
        const box = geometry.boundingBox;
        if (!box) return;
        for (const x of [box.min.x, box.max.x]) {
          for (const y of [box.min.y, box.max.y]) {
            for (const z of [box.min.z, box.max.z]) {
              projectScratch.set(x, y, z);
              child.localToWorld(projectScratch);
              projectScratch.project(camera);
              const sx = (projectScratch.x * 0.5 + 0.5) * size.width;
              const sy = (-projectScratch.y * 0.5 + 0.5) * size.height;
              minX = Math.min(minX, sx);
              maxX = Math.max(maxX, sx);
              maxY = Math.max(maxY, sy);
            }
          }
        }
      });
      if (!Number.isFinite(minX)) return;
      document.documentElement.style.setProperty(`--${name}-min-x`, minX.toFixed(1));
      document.documentElement.style.setProperty(`--${name}-max-x`, maxX.toFixed(1));
      document.documentElement.style.setProperty(`--${name}-max-y`, maxY.toFixed(1));
    };
    publishSpan("tablet-left", leftRef.current);
    publishSpan("tablet-right", rightRef.current);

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

  const setVerseLine = (index: number, node: Group | null) => {
    verseLineRefs.current[index] = node;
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
        verses={LEFT_VERSES}
        verseY={LEFT_VERSE_Y}
        verseOffset={0}
        verseRefs={setVerseLine}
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
        verses={RIGHT_VERSES}
        verseY={RIGHT_VERSE_Y}
        verseOffset={5}
        verseRefs={setVerseLine}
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
