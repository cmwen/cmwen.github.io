import * as T from "three";
import type { Position } from "./model";

// One texture atlas per scene keeps the small printed surfaces in one draw call.
export function panels(group: T.Group) {
  const tiles: {
    matrix: T.Matrix4;
    key: string;
    draw: (ctx: CanvasRenderingContext2D) => void;
  }[] = [];
  function add(
    origin: Position,
    key: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    draw: (ctx: CanvasRenderingContext2D) => void,
    angle = 0
  ) {
    const matrix = new T.Matrix4().makeRotationY(angle);
    matrix.scale(new T.Vector3(w, h, 1));
    matrix.setPosition(origin[0] + x, origin[1] + y, origin[2] + z);
    tiles.push({ matrix, key, draw });
  }
  function finish() {
    if (!tiles.length) return;
    const canvas = document.createElement("canvas");
    const side = Math.ceil(Math.sqrt(tiles.length));
    canvas.width = canvas.height = side * 256;
    const ctx = canvas.getContext("2d")!;
    const texture = new T.CanvasTexture(canvas);
    texture.colorSpace = T.SRGBColorSpace;
    const mesh = new T.InstancedMesh(
      new T.PlaneGeometry(),
      new T.MeshBasicMaterial({ map: texture }),
      tiles.length
    );
    const offsets = new Float32Array(tiles.length * 2);
    tiles.forEach(({ matrix, draw }, i) => {
      const x = i % side,
        y = Math.floor(i / side);
      ctx.save();
      ctx.translate(x * 256, y * 256);
      ctx.beginPath();
      ctx.rect(0, 0, 256, 256);
      ctx.clip();
      draw(ctx);
      ctx.restore();
      mesh.setMatrixAt(i, matrix);
      offsets.set([x / side, 1 - (y + 1) / side], i * 2);
    });
    mesh.geometry.setAttribute(
      "tile",
      new T.InstancedBufferAttribute(offsets, 2)
    );
    mesh.material.onBeforeCompile = shader => {
      shader.vertexShader =
        "attribute vec2 tile;\n" +
        shader.vertexShader.replace(
          "#include <uv_vertex>",
          `#include <uv_vertex>
 vMapUv = tile + (uv * 0.98 + 0.01) / ${side}.0;`
        );
    };
    mesh.material.customProgramCacheKey = () => "atlas" + side;
    mesh.userData.keys = tiles.map(t => t.key);
    group.add(mesh);
  }
  return { add, finish };
}
export function cover(title: string, color: string, index: number) {
  return (ctx: CanvasRenderingContext2D) => {
    ctx.fillStyle = "#101e34";
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, 256, 78);
    ctx.fillStyle = "#12233c";
    ctx.font = "bold 37px monospace";
    ctx.fillText(String(index + 1).padStart(2, "0"), 16, 54);
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.arc(177 + i * 11, 40, 32 - i * 2, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = "#fff";
    ctx.font = "bold 22px sans-serif";
    let row = "",
      y = 111;
    for (const word of title.split(/\s+|(?=[\u3400-\u9fff])/u)) {
      if (ctx.measureText(row + word).width > 222 && row) {
        ctx.fillText(row, 15, y, 222);
        row = "";
        y += 26;
      }
      if (y > 219) break;
      row += word + " ";
    }
    if (row) ctx.fillText(row, 15, y, 222);
    ctx.fillStyle = color;
    ctx.fillRect(16, 238, 65, 4);
  };
}
export function dashboard(chart: boolean) {
  return (ctx: CanvasRenderingContext2D) => {
    ctx.fillStyle = "#0b1b31";
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = "#25405e";
    ctx.fillRect(0, 0, 256, 32);
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = ["#ff9576", "#ffdf84", "#63e4af"][i];
      ctx.beginPath();
      ctx.arc(13 + i * 13, 16, 4, 0, 7);
      ctx.fill();
    }
    if (chart) {
      ctx.fillStyle = "#aff9ff";
      ctx.font = "bold 26px monospace";
      ctx.fillText("LIVE  42.8", 14, 72);
      ctx.strokeStyle = "#3a5676";
      for (let i = 0; i < 6; i++) ctx.strokeRect(10, 90 + i * 25, 236, 25);
      ctx.beginPath();
      ctx.strokeStyle = "#4affda";
      ctx.lineWidth = 5;
      for (let i = 0; i < 24; i++) {
        const h = 40 + i * 3 + Math.sin(i * 0.76) * 22 + Math.sin(i * 2) * 12;
        ctx.fillStyle = "#284e82";
        ctx.fillRect(12 + i * 10, 240 - h, 7, h);
        ctx.lineTo(15 + i * 10, 220 - h);
      }
      ctx.stroke();
    } else {
      for (let i = 0; i < 13; i++) {
        ctx.fillStyle = "#56768e";
        ctx.fillRect(9, 45 + i * 16, 9, 7);
        let x = 28 + (i % 4) * 9;
        for (let j = 0; j < 3; j++) {
          ctx.fillStyle = ["#e7a5ff", "#59d7fa", "#ffcc84", "#55ffd6"][
            (i + j) % 4
          ];
          const w = 18 + ((i * 29 + j * 13) % 42);
          ctx.fillRect(x, 45 + i * 16, w, 7);
          x += w + 6;
        }
      }
    }
  };
}
