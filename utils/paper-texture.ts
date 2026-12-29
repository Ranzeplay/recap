export interface PaperLine {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  weight: number;
  opacity: number;
}

/** A repeatable texture avoids a visual jump on theme changes and resize. */
export function createPaperLines(width: number, height: number): PaperLine[] {
  if (width <= 0 || height <= 0) return [];
  let seed = 7319;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const lines: PaperLine[] = [];
  const add = (
    x: number,
    y: number,
    angle: number,
    length: number,
    weight: number,
    opacity: number,
  ) => {
    const end = {
      x: x + Math.cos(angle) * length,
      y: y + Math.sin(angle) * length,
    };
    lines.push({ x1: x, y1: y, x2: end.x, y2: end.y, weight, opacity });
    return end;
  };

  // Long stems with paired, increasingly fine branches resemble window frost.
  const stems = Math.min(42, Math.max(14, Math.ceil((width * height) / 32000)));
  for (let i = 0; i < stems; i++) {
    const x = random() * width;
    const y = random() * height;
    const angle = random() * Math.PI * 2;
    const length = 240 + random() * 440;
    const breadth = 80 + random() * 120;
    const bend = (random() - 0.5) * length * 0.35;
    const position = (t: number) => ({
      x:
        x +
        Math.cos(angle) * length * t -
        Math.sin(angle) * Math.sin(t * Math.PI) * bend,
      y:
        y +
        Math.sin(angle) * length * t +
        Math.cos(angle) * Math.sin(t * Math.PI) * bend,
    });
    for (let j = 0; j < 24; j++) {
      const a = position(j / 24);
      const b = position((j + 1) / 24);
      add(
        a.x,
        a.y,
        Math.atan2(b.y - a.y, b.x - a.x),
        Math.hypot(b.x - a.x, b.y - a.y),
        1.1,
        0.4,
      );
    }
    const branches = Math.floor(length / 7);
    for (let j = 1; j < branches; j++) {
      const t = j / branches;
      const { x: bx, y: by } = position(t);
      const tangent =
        angle + Math.atan((Math.cos(t * Math.PI) * bend * Math.PI) / length);
      for (const side of [-1, 1]) {
        const branchAngle = tangent + side * (0.48 + random() * 0.22);
        const branchLength =
          Math.sin(t * Math.PI) ** 0.65 * breadth * (0.7 + random() * 0.3);
        add(bx, by, branchAngle, branchLength, 0.55, 0.22 + random() * 0.3);
        for (let k = 1; k < 7; k++) {
          const p = k / 7;
          add(
            bx + Math.cos(branchAngle) * branchLength * p,
            by + Math.sin(branchAngle) * branchLength * p,
            branchAngle + side * 0.62,
            branchLength * (1 - p) * 0.33,
            0.35,
            0.18,
          );
        }
      }
    }
  }

  // Short, scattered fibers keep the spaces between crystals from looking flat.
  const fibers = Math.min(8000, Math.ceil((width * height) / 220));
  for (let i = 0; i < fibers; i++) {
    add(
      random() * width,
      random() * height,
      random() * Math.PI,
      1 + random() * 8,
      0.3,
      0.06 + random() * 0.16,
    );
  }
  return lines;
}

interface PaperTextureOptions {
  width: number;
  height: number;
  dark: boolean;
  pixelRatio?: number;
}

/** Draw in CSS pixels, capping resolution to keep the decorative layer light. */
export function drawPaperTexture(
  canvas: HTMLCanvasElement,
  { width, height, dark, pixelRatio = 1 }: PaperTextureOptions,
) {
  const context = canvas.getContext("2d");
  if (!context) return;
  const ratio = Math.min(pixelRatio, 1.5);
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  context.clearRect(0, 0, width, height);
  const lines = createPaperLines(width, height);
  for (const line of lines) {
    // A dark groove and a shifted highlight give each fiber relief.
    context.lineWidth = line.weight;
    context.strokeStyle = dark
      ? `rgba(0,0,0,${line.opacity * 0.4})`
      : `rgba(83,91,100,${line.opacity * 0.22})`;
    context.beginPath();
    context.moveTo(line.x1 + 0.7, line.y1 + 0.7);
    context.lineTo(line.x2 + 0.7, line.y2 + 0.7);
    context.stroke();
    context.strokeStyle = `rgba(255,255,255,${line.opacity * (dark ? 0.3 : 0.85)})`;
    context.beginPath();
    context.moveTo(line.x1, line.y1);
    context.lineTo(line.x2, line.y2);
    context.stroke();
  }
}
