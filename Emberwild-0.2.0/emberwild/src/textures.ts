import {
  CanvasTexture,
  Color,
  MeshLambertMaterial,
  NearestFilter,
  SRGBColorSpace,
  type Material,
} from "three";
import { BLOCKS, BlockId, type TextureStyle } from "./content";
import { hash2 } from "./noise";

export type BlockMaterial = Material | Material[];
type TextureFace = "side" | "top" | "bottom";

function tint(hex: string, amount: number): string {
  const color = new Color(hex);
  color.offsetHSL(0, 0, amount);
  return `#${color.getHexString()}`;
}

function pixel(ctx: CanvasRenderingContext2D, x: number, y: number, color: string, size = 2): void {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, size, size);
}

function baseColor(id: BlockId, face: TextureFace): string {
  const definition = BLOCKS[id];
  if (face === "top" && definition.topColor) return definition.topColor;
  if (face === "bottom" && definition.bottomColor) return definition.bottomColor;
  return definition.color;
}

function addNoise(ctx: CanvasRenderingContext2D, id: BlockId, color: string, strength = 0.07): void {
  for (let y = 0; y < 64; y += 2) {
    for (let x = 0; x < 64; x += 2) {
      const roll = hash2(x + id * 37, y - id * 19, 0xa37d);
      if (roll > 0.63) pixel(ctx, x, y, tint(color, (roll - 0.77) * strength * 3), roll > 0.92 ? 3 : 2);
    }
  }
}

function drawStone(ctx: CanvasRenderingContext2D, id: BlockId, color: string): void {
  addNoise(ctx, id, color, 0.1);
  ctx.strokeStyle = tint(color, -0.12);
  ctx.globalAlpha = 0.38;
  ctx.lineWidth = 2;
  for (let index = 0; index < 7; index += 1) {
    const x = Math.floor(hash2(index, id, 13) * 58);
    const y = Math.floor(hash2(index, id, 27) * 58);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 4, y + 3);
    ctx.lineTo(x + 1, y + 8);
    ctx.lineTo(x + 7, y + 12);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function drawSoil(ctx: CanvasRenderingContext2D, id: BlockId, color: string): void {
  addNoise(ctx, id, color, 0.14);
  for (let index = 0; index < 45; index += 1) {
    const x = Math.floor(hash2(index, id, 91) * 62);
    const y = Math.floor(hash2(index, id, 117) * 62);
    pixel(ctx, x, y, index % 3 === 0 ? tint(color, 0.1) : tint(color, -0.12), 2);
  }
}

function drawSurface(ctx: CanvasRenderingContext2D, id: BlockId, face: TextureFace): void {
  const definition = BLOCKS[id];
  const top = definition.topColor ?? definition.color;
  const soil = definition.bottomColor ?? tint(definition.color, -0.2);
  if (face === "side") {
    ctx.fillStyle = soil;
    ctx.fillRect(0, 0, 64, 64);
    drawSoil(ctx, id, soil);
    ctx.fillStyle = top;
    ctx.fillRect(0, 0, 64, 13);
    for (let x = 0; x < 64; x += 4) {
      const depth = 2 + Math.floor(hash2(x, id, 181) * 9);
      ctx.fillRect(x, 10, 4, depth);
    }
  } else {
    ctx.fillStyle = face === "top" ? top : soil;
    ctx.fillRect(0, 0, 64, 64);
    addNoise(ctx, id, face === "top" ? top : soil, 0.12);
    if (face === "top") {
      for (let index = 0; index < 26; index += 1) {
        const x = Math.floor(hash2(index, id, 201) * 62);
        const y = Math.floor(hash2(index, id, 219) * 62);
        pixel(ctx, x, y, index % 4 === 0 ? definition.accent : tint(top, -0.1), 2);
      }
    }
  }
}

function drawWood(ctx: CanvasRenderingContext2D, id: BlockId, color: string, face: TextureFace): void {
  if (face !== "side") {
    ctx.strokeStyle = BLOCKS[id].accent;
    ctx.globalAlpha = 0.6;
    ctx.lineWidth = 2;
    [8, 17, 27].forEach((radius) => {
      ctx.beginPath();
      ctx.ellipse(32, 32, radius, radius * 0.82, 0, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.globalAlpha = 1;
    return;
  }
  addNoise(ctx, id, color, 0.08);
  ctx.strokeStyle = BLOCKS[id].accent;
  ctx.globalAlpha = 0.5;
  ctx.lineWidth = 2;
  for (let x = 5; x < 64; x += 10) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.bezierCurveTo(x - 4, 18, x + 5, 42, x, 64);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function drawPlanks(ctx: CanvasRenderingContext2D, id: BlockId, color: string): void {
  addNoise(ctx, id, color, 0.07);
  ctx.strokeStyle = tint(color, -0.18);
  ctx.lineWidth = 2;
  [16, 32, 48].forEach((y, row) => {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(64, y);
    ctx.stroke();
    const joint = row % 2 === 0 ? 22 : 43;
    ctx.beginPath();
    ctx.moveTo(joint, y - 16);
    ctx.lineTo(joint, y);
    ctx.stroke();
  });
  ctx.globalAlpha = 0.45;
  ctx.strokeStyle = BLOCKS[id].accent;
  for (let y = 8; y < 64; y += 16) {
    ctx.beginPath();
    ctx.moveTo(3, y);
    ctx.bezierCurveTo(20, y - 3, 40, y + 3, 61, y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function drawBrick(ctx: CanvasRenderingContext2D, id: BlockId, color: string): void {
  addNoise(ctx, id, color, 0.055);
  ctx.strokeStyle = tint(color, -0.17);
  ctx.lineWidth = 2;
  for (let y = 0; y <= 64; y += 16) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(64, y);
    ctx.stroke();
  }
  for (let row = 0; row < 4; row += 1) {
    const offset = row % 2 === 0 ? 0 : 16;
    for (let x = offset; x < 64; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, row * 16);
      ctx.lineTo(x, row * 16 + 16);
      ctx.stroke();
    }
  }
  if (id === BlockId.Mosaic || id === BlockId.CraftedStone) {
    ctx.strokeStyle = BLOCKS[id].accent;
    ctx.globalAlpha = 0.78;
    ctx.beginPath();
    ctx.moveTo(32, 7);
    ctx.lineTo(44, 23);
    ctx.lineTo(58, 32);
    ctx.lineTo(44, 41);
    ctx.lineTo(32, 57);
    ctx.lineTo(20, 41);
    ctx.lineTo(6, 32);
    ctx.lineTo(20, 23);
    ctx.closePath();
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
}

function drawOre(ctx: CanvasRenderingContext2D, id: BlockId, color: string): void {
  drawStone(ctx, id, color);
  const accent = BLOCKS[id].accent;
  ctx.fillStyle = accent;
  ctx.shadowBlur = 6;
  ctx.shadowColor = accent;
  for (let index = 0; index < 13; index += 1) {
    const x = 4 + Math.floor(hash2(index, id, 313) * 54);
    const y = 4 + Math.floor(hash2(index, id, 337) * 54);
    ctx.fillRect(x, y, index % 3 === 0 ? 6 : 4, index % 4 === 0 ? 5 : 3);
  }
  ctx.shadowBlur = 0;
}

function drawLeaf(ctx: CanvasRenderingContext2D, id: BlockId): void {
  ctx.clearRect(0, 0, 64, 64);
  const definition = BLOCKS[id];
  for (let y = 0; y < 64; y += 4) {
    for (let x = 0; x < 64; x += 4) {
      const roll = hash2(x, y, id);
      if (roll > 0.17) {
        ctx.globalAlpha = 0.72 + roll * 0.28;
        pixel(ctx, x, y, roll > 0.72 ? definition.accent : roll > 0.42 ? definition.color : tint(definition.color, -0.1), 4);
      }
    }
  }
  ctx.globalAlpha = 1;
}

function drawTransparent(ctx: CanvasRenderingContext2D, id: BlockId, color: string, style: TextureStyle): void {
  ctx.clearRect(0, 0, 64, 64);
  const definition = BLOCKS[id];
  const water = style === "water";
  ctx.globalAlpha = water ? 0.72 : 0.55;
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 64, 64);
  ctx.globalAlpha = 0.64;
  ctx.strokeStyle = definition.accent;
  ctx.lineWidth = 2;
  if (water) {
    for (let y = 8; y < 64; y += 12) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(16, y - 4, 36, y + 4, 64, y);
      ctx.stroke();
    }
  } else {
    ctx.strokeRect(3, 3, 58, 58);
    ctx.beginPath();
    ctx.moveTo(4, 48);
    ctx.lineTo(24, 13);
    ctx.lineTo(60, 29);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function makeBlockTexture(id: BlockId, face: TextureFace): CanvasTexture {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) throw new Error("Canvas 2D ist nicht verfügbar.");
  const definition = BLOCKS[id];
  const color = baseColor(id, face);
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, size, size);

  switch (definition.style) {
    case "surface":
      drawSurface(ctx, id, face);
      break;
    case "soil":
    case "sand":
      drawSoil(ctx, id, color);
      break;
    case "stone":
      drawStone(ctx, id, color);
      break;
    case "wood":
      drawWood(ctx, id, color, face);
      break;
    case "plank":
      drawPlanks(ctx, id, color);
      break;
    case "brick":
      drawBrick(ctx, id, color);
      break;
    case "ore":
      drawOre(ctx, id, color);
      break;
    case "leaf":
      drawLeaf(ctx, id);
      break;
    case "water":
      drawTransparent(ctx, id, color, "water");
      break;
    case "crystal":
    case "ice":
      drawTransparent(ctx, id, color, definition.style);
      break;
    case "metal":
      addNoise(ctx, id, color, 0.04);
      ctx.strokeStyle = definition.accent;
      ctx.globalAlpha = 0.5;
      ctx.lineWidth = 3;
      ctx.strokeRect(4, 4, 56, 56);
      [[8, 8], [52, 8], [8, 52], [52, 52]].forEach(([x, y]) => {
        ctx.fillStyle = tint(color, 0.17);
        ctx.fillRect(x, y, 4, 4);
      });
      ctx.globalAlpha = 1;
      break;
    case "organic":
      addNoise(ctx, id, color, 0.1);
      ctx.strokeStyle = definition.accent;
      ctx.globalAlpha = 0.55;
      ctx.lineWidth = 3;
      for (let x = 7; x < 64; x += 12) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, 64);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      break;
  }

  const texture = new CanvasTexture(canvas);
  texture.magFilter = NearestFilter;
  texture.minFilter = NearestFilter;
  texture.colorSpace = SRGBColorSpace;
  texture.generateMipmaps = false;
  texture.needsUpdate = true;
  return texture;
}

function materialFor(id: BlockId, face: TextureFace): MeshLambertMaterial {
  const definition = BLOCKS[id];
  const material = new MeshLambertMaterial({
    map: makeBlockTexture(id, face),
    transparent: Boolean(definition.transparent),
    opacity: id === BlockId.Water ? 0.7 : definition.style === "crystal" || definition.style === "ice" ? 0.82 : 1,
    alphaTest: definition.style === "leaf" ? 0.18 : 0,
    depthWrite: id !== BlockId.Water,
    emissive: definition.emissive ? new Color(definition.color).multiplyScalar(0.38) : new Color(0x000000),
    vertexColors: true,
  });
  material.name = `block-${definition.key}-${face}`;
  return material;
}

export function createBlockMaterials(): Map<BlockId, BlockMaterial> {
  const materials = new Map<BlockId, BlockMaterial>();
  for (const rawId of Object.keys(BLOCKS)) {
    const id = Number(rawId) as BlockId;
    if (id === BlockId.Air) continue;
    const definition = BLOCKS[id];
    if (definition.style === "surface" || definition.style === "wood") {
      const side = materialFor(id, "side");
      const top = materialFor(id, "top");
      const bottom = materialFor(id, "bottom");
      materials.set(id, [side, side, top, bottom, side, side]);
    } else {
      materials.set(id, materialFor(id, "side"));
    }
  }
  return materials;
}

export function disposeBlockMaterials(materials: Map<BlockId, BlockMaterial>): void {
  const disposed = new Set<Material>();
  materials.forEach((entry) => {
    const list = Array.isArray(entry) ? entry : [entry];
    list.forEach((material) => {
      if (disposed.has(material)) return;
      disposed.add(material);
      const mapped = material as MeshLambertMaterial;
      mapped.map?.dispose();
      material.dispose();
    });
  });
  materials.clear();
}
