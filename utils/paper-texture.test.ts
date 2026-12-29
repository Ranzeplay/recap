import assert from "node:assert/strict";
import test, { mock } from "node:test";
import { createPaperLines, drawPaperTexture } from "./paper-texture.ts";

function createCanvas() {
  let path: number[] = [];
  const strokes: [string, number, ...number[]][] = [];
  const context = {
    lineWidth: 0,
    strokeStyle: "",
    setTransform: mock.fn(),
    clearRect() {},
    beginPath() {
      path = [];
    },
    moveTo(x: number, y: number) {
      path.push(x, y);
    },
    lineTo(x: number, y: number) {
      path.push(x, y);
    },
    stroke() {
      strokes.push([this.strokeStyle, this.lineWidth, ...path]);
    },
  };
  const canvas = {
    width: 0,
    height: 0,
    getContext: () => context,
  } as unknown as HTMLCanvasElement;
  return { canvas, context, strokes };
}

test("paper geometry is repeatable and valid", () => {
  const lines = createPaperLines(1280, 720);
  assert.deepEqual(lines, createPaperLines(1280, 720));
  assert.ok(lines.length > 3000);
  assert.equal(
    lines.find(
      (line) =>
        !Object.values(line).every(Number.isFinite) ||
        line.opacity <= 0 ||
        line.opacity > 1 ||
        line.weight <= 0,
    ),
    undefined,
  );
});

test("paper geometry stays bounded at 8K", () => {
  assert.ok(createPaperLines(7680, 4320).length < 80000);
});

for (const [width, height] of [
  [0, 720],
  [1280, 0],
  [-1, 720],
  [1280, -1],
]) {
  test(`paper geometry is empty for ${width} × ${height}`, () => {
    assert.deepEqual(createPaperLines(width, height), []);
  });
}

for (const [theme, dark, color, groove, highlight] of [
  ["light", false, "83,91,100", 0.22, 0.85],
  ["dark", true, "0,0,0", 0.4, 0.3],
] as const) {
  test(`paper rendering draws paired strokes in ${theme} mode`, () => {
    const { canvas, strokes } = createCanvas();
    const lines = createPaperLines(360, 780);
    const { x1, y1, x2, y2, weight, opacity } = lines[0];
    drawPaperTexture(canvas, { width: 360, height: 780, dark });
    assert.equal(strokes.length, lines.length * 2);
    assert.deepEqual(strokes.slice(0, 2), [
      [
        `rgba(${color},${opacity * groove})`,
        weight,
        x1 + 0.7,
        y1 + 0.7,
        x2 + 0.7,
        y2 + 0.7,
      ],
      [`rgba(255,255,255,${opacity * highlight})`, weight, x1, y1, x2, y2],
    ]);
  });
}

test("paper rendering resets canvas size and transform on resize", () => {
  const { canvas, context } = createCanvas();
  for (const [width, height, pixelRatio, pixels, transform] of [
    [360, 780, undefined, [360, 780], [1, 0, 0, 1, 0, 0]],
    [361, 781, 1.25, [451, 976], [1.25, 0, 0, 1.25, 0, 0]],
    [1280, 720, 3, [1920, 1080], [1.5, 0, 0, 1.5, 0, 0]],
  ] as const) {
    drawPaperTexture(canvas, { width, height, pixelRatio, dark: false });
    assert.deepEqual([canvas.width, canvas.height], pixels);
    assert.deepEqual(
      context.setTransform.mock.calls.at(-1)?.arguments,
      transform,
    );
  }
});

test("paper rendering tolerates an unavailable canvas context", () => {
  const canvas = { getContext: () => null } as unknown as HTMLCanvasElement;
  assert.doesNotThrow(() =>
    drawPaperTexture(canvas, { width: 360, height: 780, dark: false }),
  );
});
