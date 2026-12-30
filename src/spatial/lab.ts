import { panels, cover, dashboard } from "./panels";
import * as T from "three";
import type { Diagram, Position } from "./model";

// All dimensions are in world units, relative to each station's floor.
export function build(view: Diagram, low: boolean) {
  const group = new T.Group();
  const prints = panels(group);
  const wood = "#b87c51",
    honey = "#e2ab72",
    brass = "#cf9e61",
    lamp = "#ffe4a6",
    steel = "#8095ad";
  type Shape = "box" | "drum" | "leaf";
  const parts: {
    shape: Shape;
    matrix: T.Matrix4;
    color: string;
    key: string;
    lit: boolean;
  }[] = [];
  const ink = "#15243c",
    slate = "#415572",
    white = "#c0d5e7",
    aqua = "#52ffdf";
  let origin: Position = [0, 0, 0],
    key = "";
  function box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: string,
    lit = false,
    turn = 0,
    shape: Shape = "box",
    tilt = 0
  ) {
    const matrix = new T.Matrix4().makeRotationFromEuler(
      new T.Euler(0, turn, tilt, "YXZ")
    );
    matrix.scale(new T.Vector3(w, h, d));
    matrix.setPosition(origin[0] + x, origin[1] + y, origin[2] + z);
    parts.push({ shape, matrix, color, key, lit });
  }
  function ring(
    x: number,
    y: number,
    z: number,
    r: number,
    color: string,
    vertical = false
  ) {
    const mesh = new T.Mesh(
      new T.TorusGeometry(r, 0.022, 5, low ? 24 : 64),
      new T.MeshBasicMaterial({ color })
    );
    mesh.rotation.x = vertical ? 0 : Math.PI / 2;
    mesh.position.set(origin[0] + x, origin[1] + y, origin[2] + z);
    mesh.userData.key = key;
    group.add(mesh);
  }
  function line(points: Position[], color: string, opacity = 0.6) {
    const geometry = new T.BufferGeometry().setFromPoints(
      points.map(p => new T.Vector3(...p))
    );
    group.add(
      new T.Line(
        geometry,
        new T.LineBasicMaterial({ color, transparent: true, opacity })
      )
    );
  }
  function orb(p: Position, r: number, color: string) {
    const sphere = new T.Mesh(
      new T.IcosahedronGeometry(r, 1),
      new T.MeshBasicMaterial({ color })
    );
    sphere.position.set(...p);
    sphere.userData.key = key;
    group.add(sphere);
  }
  function drum(
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
    color: string,
    lit = false
  ) {
    box(x, y, z, 2 * r, h, 2 * r, color, lit, 0, "drum");
  }
  function beam(
    a: Position,
    b: Position,
    r: number,
    color: string,
    lit = false
  ) {
    const start = new T.Vector3(...a),
      end = new T.Vector3(...b);
    const delta = end.clone().sub(start);
    const rotation = new T.Quaternion().setFromUnitVectors(
      new T.Vector3(0, 1, 0),
      delta.clone().normalize()
    );
    const matrix = new T.Matrix4().compose(
      start.lerp(end, 0.5).add(new T.Vector3(...origin)),
      rotation,
      new T.Vector3(2 * r, delta.length(), 2 * r)
    );
    parts.push({ key, color, lit, shape: "drum", matrix });
  }
  function plant(x: number, z: number) {
    drum(x, 0.235, z, 0.24, 0.44, "#eadac2");
    drum(x, 0.445, z, 0.265, 0.09, white);
    drum(x, 0.49, z, 0.235, 0.015, "#463933");
    drum(x, 0.1, z, 0.245, 0.035, brass);
    for (let i = 0; i < (low ? 6 : 15); i++) {
      const a = i * 2.4,
        t = i / 15;
      const r = 0.12 + t * 0.18;
      box(
        x + r * Math.cos(a),
        1.02 - t * 0.38,
        z - r * Math.sin(a),
        0.19,
        0.78 - t * 0.25,
        0.09,
        ["#68b97e", "#26856e", "#359977", "#94ce74"][i % 4],
        false,
        a,
        "leaf",
        -0.24 - t * 1.18
      );
    }
  }
  function architecture(accent: string, library: boolean) {
    // Raised foundation, edge lights, satin steel posts and timber wall ribs.
    for (const side of [-1, 1]) {
      for (let i = 0; i < 6; i++) {
        const z = 0.06 + i * 0.36;
        drum(side * 2.11, 0.37, z, 0.025, 0.72, steel);
        if (!low) drum(side * 2.11, 0.065, z, 0.054, 0.1, ink);
      }
      box(side * 2.11, 0.74, 0.96, 0.066, 0.07, 1.91, white);
      box(side * 2.11, 0.35, 0.96, 0.028, 0.025, 1.82, steel);
      box(side * 2.11, 0.68, 0.96, 0.028, 0.023, 1.82, lamp, true);
      for (let i = 0; i < 4; i++)
        box(
          side * (1.26 + i * 0.23),
          -0.35,
          1.884,
          0.145,
          0.047,
          0.024,
          accent,
          true
        );
      for (let i = 0; i < 5; i++)
        box(
          side * (1.65 + i * 0.102),
          1,
          -1.585,
          0.066,
          1.98,
          0.095,
          i % 2 ? wood : honey
        );
      box(side * 1.95, 1.92, -1.49, 0.125, 0.26, 0.13, ink);
      box(side * 1.95, 1.79, -1.49, 0.11, 0.05, 0.11, lamp, true);
    }
    box(0, 0.11, -1.58, 4.12, 0.16, 0.1, wood);
    box(0, 0.2, -1.52, 4.12, 0.032, 0.04, lamp, true);
    box(0, 2.06, -1.75, 4.42, 0.12, 0.34, ink);
    box(0, 2, -1.57, 4.32, 0.034, 0.04, lamp, true);
    if (!low) {
      for (let i = 0; i < 10; i++)
        box(-2 + 0.44 * i, -0.46, 1.874, 0.38, 0.025, 0.04, slate);
      for (let i = 0; i < 14; i++)
        box(
          -2.03,
          0.66,
          -1.6 + i * 0.16,
          0.085,
          1.25,
          0.07,
          i % 2 ? wood : honey
        );
    }
    if (library) {
      for (let i = 0; i < 8; i++)
        box(
          0,
          0.03,
          -1.46 + i * 0.435,
          4.1,
          0.018,
          0.426,
          ["#a67658", "#b58763", "#bc906f"][i % 3]
        );
    }
  }
  function desk(x: number, z: number, w: number) {
    for (const i of [-1, 1])
      box(x + i * (w / 2 - 0.13), 0.39, z, 0.13, 0.78, 0.68, slate);
    box(x, 0.8, z, w, 0.12, 0.83, honey);
    box(x, 0.735, z + 0.39, w, 0.035, 0.035, lamp, true);
    box(x, 0.41, z - 0.28, w - 0.23, 0.08, 0.08, ink);
  }
  function display(x: number, z: number, color: string) {
    box(x, 1.05, z, 0.14, 0.45, 0.15, slate);
    box(x, 1.45, z, 1.26, 0.78, 0.1, ink);
    prints.add(origin, key, x, 1.45, z + 0.055, 1.19, 0.7, dashboard(x < 0));
    box(x, 0.89, z + 0.34, 0.71, 0.05, 0.23, ink);
    box(x, 0.88, z, 0.39, 0.04, 0.22, slate);
    if (!low)
      for (let row = 0; row < 3; row++)
        for (let col = 0; col < 10; col++)
          box(
            x - 0.302 + col * 0.067,
            0.92,
            z + 0.27 + row * 0.066,
            0.055,
            0.018,
            0.05,
            row === 2 && col === 9 ? color : steel
          );
  }
  const points = new Map(view.markers.map(m => [m.key, m.position]));
  if (view.graph) {
    for (const [a, b] of view.edges) {
      const primary = a === view.center;
      line(
        [points.get(a)!, points.get(b)!],
        primary ? aqua : "#61baff",
        primary ? 0.67 : 0.32
      );
    }
    if (!low) {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 96;
      const ctx = canvas.getContext("2d")!;
      const glow = ctx.createRadialGradient(48, 48, 0, 48, 48, 48);
      glow.addColorStop(0, "white");
      glow.addColorStop(0.32, "rgba(255,255,255,.24)");
      glow.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, 96, 96);
      const texture = new T.CanvasTexture(canvas);
      for (const node of view.markers) {
        const halo = new T.Sprite(
          new T.SpriteMaterial({
            map: texture,
            color: node.color,
            blending: T.AdditiveBlending,
            depthWrite: false,
          })
        );
        halo.scale.setScalar(node.key === view.center ? 3 : 1.85);
        halo.position.set(...node.position);
        group.add(halo);
      }
    }
    const stars = [];
    for (let i = 1; i < 1200; i++)
      stars.push(
        Math.sin(i * 231) * 17,
        Math.sin(i * 377) * 11,
        Math.cos(i * 543) * 11
      );
    group.add(
      new T.Points(
        new T.BufferGeometry().setAttribute(
          "position",
          new T.Float32BufferAttribute(stars, 3)
        ),
        new T.PointsMaterial({ size: 0.035, color: "#91b3df" })
      )
    );
  } else {
    const grid = new T.GridHelper(48, 48, 0x324962, 0x273950);
    grid.position.y = -0.72;
    grid.material.transparent = true;
    grid.material.opacity = 0.5;
    group.add(grid);
    if (!view.focus) {
      for (const m of view.markers.filter(m => m.room)) {
        const [x, , z] = m.position;
        for (const offset of [-0.1, 0.1])
          line(
            [
              [x + offset, -0.26, z],
              [x + offset, -0.26, z / 2],
              [offset, -0.26, z / 2],
              [offset, -0.26, 0],
            ],
            m.color
          );
      }
      for (const r of [0.55, 0.75, 1]) ring(0, -0.12, 0, r, aqua);
      box(0, 0.55, 0, 0.75, 0.75, 0.75, aqua, true, Math.PI / 4);
    }
  }
  for (const m of view.markers) {
    origin = m.position;
    key = m.key;
    const c = m.color;
    if (view.graph) {
      if (m.key === view.center) {
        drum(0, -0.46, 0, 0.82, 0.14, ink);
        drum(0, -0.49, 0, 0.83, 0.026, brass, true);
        ring(0, -0.37, 0, 0.66, c);
        ring(0, -0.35, 0, 0.48, lamp);
      }
      orb(origin, m.key === view.center ? 0.29 : 0.18, c);
      ring(0, 0, 0, 0.31, c, true);
      if (!low) ring(0, 0, 0, 0.39, "#466683", true);
      continue;
    }
    if (!m.room) {
      const yaw = Math.atan(0.5);
      box(0, 0, 0, 1.42, 1.03, 0.13, ink, false, yaw);
      box(0.031, 0, 0.063, 1.34, 0.95, 0.03, c, true, yaw);
      prints.add(
        origin,
        key,
        0.042,
        0,
        0.084,
        1.26,
        0.88,
        cover(m.label, c, view.markers.indexOf(m) - 1),
        yaw
      );
      drum(0, -0.56, 0, 0.095, 0.19, steel);
      drum(0, -0.68, 0, 0.36, 0.075, ink);
      drum(0, -0.65, 0, 0.32, 0.025, c, true);
      continue;
    }
    box(0, -0.37, 0, 4.26, 0.45, 3.74, ink);
    box(0, -0.17, 0, 4.31, 0.055, 3.8, c, true);
    box(0, -0.08, 0, 4.37, 0.15, 3.85, slate);
    for (let i = -2; i <= 2; i++)
      for (let j = -2; j <= 2; j++)
        box(i * 0.86, 0, j * 0.76, 0.85, 0.035, 0.75, "#677c96");
    box(0, 1, -1.82, 4.32, 2, 0.13, ink);
    box(0, 2, -1.82, 4.37, 0.09, 0.17, c, true);
    box(-2.1, 0.66, -0.63, 0.12, 1.32, 2.45, slate);
    box(-2.1, 1.34, -0.63, 0.14, 0.045, 2.45, c, true);
    for (let i = -1; i <= 1; i++) {
      box(i * 1.31, 1.11, -1.73, 1.23, 1.45, 0.06, slate);
      box(i * 1.31, 1.11, -1.68, 1.13, 1.35, 0.04, "#213957");
      if (!low)
        for (let j = 0; j < 5; j++)
          box(
            i * 1.31 - 0.4 + j * 0.2,
            1.1,
            -1.64,
            0.018,
            1.29,
            0.04,
            "#375879",
            true
          );
    }
    architecture(c, m.room === "featured" || m.room === "recent");
    if (m.room === "about") {
      for (const i of [-1, 1]) {
        box(i * 0.82, 1.23, -1.26, 0.23, 2.46, 0.4, white);
        box(i * 0.82, 1.23, -1.04, 0.08, 2.45, 0.04, c, true);
        plant(i * 1.6, 0.85);
      }
      box(0, 2.46, -1.26, 1.87, 0.18, 0.4, white);
      ring(0, 1.55, -1.06, 0.42, c, true);
      for (let i = -1; i <= 1; i++)
        box(i * 0.17, 1.55, -1.03, 0.09, i ? 0.43 : 0.23, 0.06, c, true);
      box(0, 0.4, 0.05, 2.25, 0.8, 0.72, ink);
      box(0, 0.86, 0.05, 2.48, 0.15, 0.87, white);
      box(0, 0.57, 0.42, 2.24, 0.06, 0.03, c, true);
      for (let i = 0; i < 21; i++)
        box(
          -1.07 + i * 0.107,
          0.292,
          0.425,
          0.075,
          0.46,
          0.048,
          i % 2 ? honey : wood
        );
      box(0, 0.045, 1.22, 1.72, 0.03, 1.23, "#203750");
      for (const side of [-1, 1]) {
        box(side * 0.79, 0.065, 1.22, 0.026, 0.012, 1.2, c, true);
        for (let i = 0; i < 2; i++)
          box(
            side * 0.14,
            0.073,
            1.11 + i * 0.27,
            0.34,
            0.01,
            0.049,
            c,
            true,
            -side * 0.52
          );
        beam([side * 1.1, 0.71, 1.81], [side * 1.1, 0.27, 2.63], 0.037, brass);
        for (let i = 0; i < 3; i++)
          drum(
            side * 1.1,
            0.32 - i * 0.15,
            1.91 + i * 0.28,
            0.024,
            0.72,
            steel
          );
      }
      for (let i = 0; i < 3; i++)
        box(
          0,
          -0.06 - i * 0.15,
          2.116 + i * 0.28,
          2.24,
          0.034,
          0.02,
          lamp,
          true
        );
      for (let i = 0; i < 3; i++)
        box(
          -0.65,
          0.98 + i * 0.065,
          0.12,
          0.48,
          0.058,
          0.36,
          [wood, ink, aqua][i]
        );
      // Reception robot
      box(0.48, 1.13, 0.04, 0.39, 0.42, 0.34, slate);
      box(0.48, 1.52, 0.04, 0.67, 0.43, 0.47, white);
      box(0.48, 1.52, 0.28, 0.57, 0.28, 0.03, ink);
      drum(0.48, 1.84, 0.04, 0.02, 0.25, ink);
      drum(0.48, 1.99, 0.04, 0.052, 0.07, c, true);
      for (const side of [-1, 1]) {
        box(0.48 + side * 0.365, 1.53, 0.04, 0.09, 0.22, 0.23, brass);
        beam(
          [0.48 + side * 0.2, 1.21, 0.05],
          [0.48 + side * 0.35, 1.04, 0.25],
          0.07,
          white
        );
      }
      for (const x of [0.35, 0.61])
        box(x, 1.54, 0.31, 0.06, 0.1, 0.03, c, true);
      for (let i = 0; i < 3; i++)
        box(0, -0.09 - i * 0.15, 1.95 + i * 0.28, 2.3, 0.14, 0.32, white);
    } else if (m.room === "featured") {
      for (let i = -1; i <= 1; i++) {
        box(i * 1.24, 1.36, -1.37, 1, 1.35, 0.16, white);
        prints.add(
          origin,
          key,
          i * 1.24,
          1.36,
          -1.28,
          0.91,
          1.26,
          cover(
            m.covers?.[i + 1] ?? m.label,
            [c, "#ec715e", "#5dcbd9"][i + 1],
            i + 1
          )
        );
        box(i * 1.24, 2.13, -1.51, 0.06, 0.07, 0.58, ink);
        box(i * 1.24, 2.13, -1.18, 0.64, 0.09, 0.14, brass);
        box(i * 1.24, 2.07, -1.18, 0.58, 0.036, 0.115, lamp, true);
      }
      // Floor lamp and reading nook
      drum(1.7, 0.1, -0.56, 0.32, 0.11, ink);
      drum(1.7, 0.94, -0.56, 0.038, 1.73, brass);
      drum(1.7, 1.8, -0.56, 0.27, 0.42, lamp, true);
      for (const y of [1.59, 2.01]) drum(1.7, y, -0.56, 0.28, 0.036, brass);
      desk(-0.6, 0.27, 2);
      for (const i of [-1, 1])
        box(-0.6 + i * 0.26, 0.94, 0.27, 0.5, 0.13, 0.58, "#fff5cc");
      if (!low)
        for (const side of [-1, 1]) {
          for (let j = 0; j < 6; j++)
            box(
              -0.6 + side * 0.26,
              1.011,
              0.08 + j * 0.068,
              0.36,
              0.009,
              0.017,
              wood
            );
        }
      drum(-1.35, 1, 0.32, 0.102, 0.26, white);
      drum(-1.35, 1.134, 0.32, 0.085, 0.01, "#572710");
      for (const x of [-1.23, 0.05]) {
        for (const side of [-1, 1])
          box(x + side * 0.39, 0.66, 1.21, 0.11, 0.22, 0.6, wood);
        box(x, 0.64, 1.17, 0.65, 0.13, 0.53, "#213950");
        box(x, 0.895, 1.4, 0.68, 0.37, 0.13, "#305471");
        box(x, 0.33, 1.23, 0.87, 0.59, 0.61, "#ec8845");
        box(x, 0.74, 1.5, 0.87, 0.69, 0.15, c);
      }
      plant(1.57, 0.96);
    } else if (m.room === "recent") {
      for (const side of [-1, 1])
        box(side * 1.98, 1.16, -1.27, 0.12, 2.32, 0.73, wood);
      box(0, 2.33, -1.27, 4.09, 0.12, 0.74, honey);
      for (let j = 0; j < 4; j++) {
        box(0, 0.258 + j * 0.51, -0.943, 3.91, 0.085, 0.06, wood);
        box(0, 0.214 + j * 0.51, -0.946, 3.88, 0.018, 0.035, lamp, true);
        box(0, 0.25 + j * 0.51, -1.28, 3.91, 0.075, 0.65, white);
        for (let i = 0; i < 23; i++) {
          if (!low) {
            for (const y of [0.35, 0.5])
              box(
                -1.8 + i * 0.16,
                y + j * 0.51,
                -1.008,
                0.114,
                0.018,
                0.022,
                brass
              );
          }
          const h = 0.27 + ((i + j * 3) % 5) * 0.04;
          box(
            -1.8 + i * 0.16,
            0.29 + j * 0.51 + h / 2,
            -1.21,
            0.126,
            h,
            0.39,
            [c, white, ink, "#7583f2", "#59bebb"][(i * 3 + j) % 5]
          );
        }
      }
      for (let i = -1; i <= 1; i++) {
        box(i * 1.18, 0.43, 0.52, 0.81, 0.86, 0.76, ink);
        box(i * 1.18, 0.87, 0.52, 0.88, 0.07, 0.83, c, true);
        box(i * 1.18, 1.31, 0.52, 0.71, 0.84, 0.14, white);
        prints.add(
          origin,
          key,
          i * 1.18,
          1.31,
          0.598,
          0.65,
          0.77,
          cover(m.covers?.[i + 1] ?? m.label, c, i + 1)
        );
        box(i * 1.18, 0.64, 0.91, 0.46, 0.135, 0.035, brass);
        for (const side of [-1, 1])
          box(i * 1.18 + side * 0.35, 0.435, 0.91, 0.026, 0.82, 0.03, steel);
      }
    } else if (m.room === "portfolio") {
      desk(-0.33, -0.6, 3.18);
      display(-1.03, -0.71, c);
      display(0.4, -0.71, aqua);
      box(-0.3, 0.45, 0.38, 0.66, 0.12, 0.6, ink);
      box(-0.3, 0.8, 0.68, 0.66, 0.78, 0.13, slate);
      box(-0.3, 0.24, 0.38, 0.13, 0.48, 0.13, ink);
      box(1.29, 0.44, 0.93, 0.93, 0.88, 0.98, ink);
      box(1.29, 0.91, 0.93, 1, 0.08, 1, c, true);
      // Jointed manipulator with a two-finger gripper.
      drum(1.42, 1, 0.94, 0.31, 0.13, ink);
      drum(1.42, 1.1, 0.94, 0.25, 0.1, brass);
      const elbow: Position = [1.68, 1.93, 0.94],
        wrist: Position = [0.78, 2.23, 0.94];
      beam([1.42, 1.14, 0.94], elbow, 0.14, "#ff963b");
      beam(elbow, wrist, 0.12, "#ffae43");
      for (const [x, y, z] of [[1.42, 1.2, 0.94], elbow, wrist]) {
        beam([x, y, z - 0.185], [x, y, z + 0.185], 0.177, slate);
        beam([x, y, z + 0.185], [x, y, z + 0.204], 0.105, white);
        beam([x, y, z + 0.204], [x, y, z + 0.214], 0.055, ink);
      }
      drum(0.78, 1.97, 0.94, 0.088, 0.4, steel);
      for (const side of [-1, 1])
        beam([0.78, 1.82, 0.94], [0.78 + side * 0.105, 1.63, 0.94], 0.042, ink);
      // Circuit board and bench drawers.
      box(1.31, 1.013, 1.24, 0.68, 0.045, 0.34, "#147968");
      box(1.3, 1.07, 1.24, 0.21, 0.07, 0.21, ink);
      for (let i = 0; i < 9; i++)
        box(1.04 + i * 0.063, 1.05, 1.38, 0.025, 0.046, 0.058, brass);
      for (let i = 0; i < 3; i++) {
        box(1.29, 0.2 + i * 0.24, 1.43, 0.84, 0.213, 0.046, slate);
        box(1.29, 0.24 + i * 0.24, 1.47, 0.38, 0.039, 0.05, white);
      }
      for (let i = 0; i < 5; i++) {
        const a = (i * 2 * Math.PI) / 5;
        beam(
          [-0.3, 0.11, 0.38],
          [-0.3 + 0.41 * Math.cos(a), 0.067, 0.38 + 0.41 * Math.sin(a)],
          0.036,
          slate
        );
      }
      plant(-1.6, 1.28);
    } else {
      for (let i = -1; i <= 1; i++) {
        box(i * 1.16, 1, -0.86, 0.95, 2, 0.91, ink);
        const rack = i * 1.16;
        for (const side of [-1, 1])
          box(rack + side * 0.459, 1, -0.36, 0.041, 1.98, 0.09, steel);
        for (let j = 0; j < 6; j++)
          box(rack, 2.008, -1.16 + j * 0.105, 0.71, 0.025, 0.042, slate);
        box(rack, 0.027, 0.14, 0.11, 0.026, 0.76, ink);
        box(rack, 0.044, 0.14, 0.031, 0.014, 0.76, c, true);
        if (i < 1)
          for (let j = 0; j < 2; j++) {
            const path = new T.CatmullRomCurve3([
              new T.Vector3(0.21, 2, -0.92 + j * 0.22),
              new T.Vector3(0.32, 2.23, -0.92 + j * 0.22),
              new T.Vector3(0.8, 2.23, -0.92 + j * 0.22),
              new T.Vector3(0.94, 2, -0.92 + j * 0.22),
            ]);
            const cable = new T.Mesh(
              new T.TubeGeometry(path, 12, 0.031, 6, false),
              new T.MeshBasicMaterial({ color: j ? aqua : c })
            );
            cable.position.set(origin[0] + rack, origin[1], origin[2]);
            cable.userData.key = key;
            group.add(cable);
          }
        for (let j = 0; j < 8; j++) {
          if (!low)
            for (let k = 0; k < 5; k++)
              box(
                rack + 0.04 + k * 0.044,
                0.2 + j * 0.23,
                -0.347,
                0.024,
                0.11,
                0.026,
                ink
              );
          box(i * 1.16, 0.2 + j * 0.23, -0.39, 0.85, 0.18, 0.06, slate);
          box(
            i * 1.16 - 0.18,
            0.2 + j * 0.23,
            -0.35,
            0.36,
            0.035,
            0.03,
            j % 3 ? c : aqua,
            true
          );
          box(
            i * 1.16 + 0.31,
            0.2 + j * 0.23,
            -0.35,
            0.06,
            0.06,
            0.03,
            white,
            true
          );
        }
      }
      for (let i = -1; i <= 1; i++) {
        box(i * 1.16, 0.28, 0.93, 0.7, 0.56, 0.7, ink);
        for (let j = 0; j < 3; j++)
          box(
            i * 1.16,
            0.15 + j * 0.12,
            1.29,
            0.48,
            0.036,
            0.021,
            j === 2 ? c : steel,
            true
          );
        ring(i * 1.16, 0.59, 0.93, 0.3, c);
        orb([origin[0] + i * 1.16, 0.94, origin[2] + 0.93], 0.18, c);
      }
    }
  }
  prints.finish();
  for (const shape of ["box", "drum", "leaf"])
    for (const lit of [true, false]) {
      const batch = parts.filter(p => p.shape === shape && p.lit === lit);
      if (!batch.length) continue;
      const mesh = new T.InstancedMesh(
        shape === "drum"
          ? new T.CylinderGeometry(0.5, 0.5, 1, low ? 8 : 16)
          : shape === "leaf"
            ? new T.SphereGeometry(0.5, 8, 6)
            : new T.BoxGeometry(),
        lit ? new T.MeshBasicMaterial() : new T.MeshLambertMaterial(),
        batch.length
      );
      mesh.userData.keys = batch.map(p => p.key);
      batch.forEach((p, i) => {
        mesh.setMatrixAt(i, p.matrix);
        mesh.setColorAt(i, new T.Color(p.color));
      });
      mesh.castShadow = mesh.receiveShadow = !lit && !low;
      group.add(mesh);
    }
  return group;
}
