import * as THREE from "three";
import { Font } from "three/addons/loaders/FontLoader.js";
import { FullScreenQuad } from "three/addons/postprocessing/Pass.js";
import absans from "../fonts/absans-title.json";
import noto from "../fonts/noto-title.json";
import { holes } from "../holes";
import type { Title } from "../i18n";

// These files only hold the outlines of the letters in the titles in i18n.ts:
// Absans for the Latin letters, Noto Sans for the Chinese ones. To write
// anything else, they need more letters.
const font = new Font({
  ...absans,
  glyphs: { ...absans.glyphs, ...noto.glyphs },
});

// Use the hex colors exactly as written, with no conversions on the way.
THREE.ColorManagement.enabled = false;

const PAPER = "#ffffff";
const INK = "#171717";

// Sizes in the scene are measured in letters: 1 is the font size.
const AIR = 1; // the space above and below the text, together
const LIFT = 0.1; // the text sits this much above the middle, for the labels

const ZOOM_MS = 1200; // longer = more steps = smoother
const SPEED_UP = 0.4; // the part of the zoom spent getting up to speed

const BLUR_STEPS = 16; // the most colors to mix for one blurred pixel

const LABEL_SPACE = 40; // pixels under (or over) a letter for its label

export type Space = ReturnType<typeof createSpace>;

// `inside` is the hole to start in, or -1 to start with the whole title.
export function createSpace(
  container: HTMLElement,
  title: Title,
  links: HTMLElement[],
  inside: number,
) {
  const renderer = new THREE.WebGLRenderer();
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // no conversions
  renderer.domElement.className = "absolute inset-0 -z-10";
  container.append(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(PAPER);
  const camera = new THREE.PerspectiveCamera(50, 1, 0.01, 100);

  // Letters come back as shapes, and each shape knows its own holes.
  const name = font.generateShapes(title.name, 1);
  scene.add(makeFlat(name, INK, 2));

  // The rows above the name. Every letter has a little space on its left, some
  // more than others. Take that out, so all the rows start on one line.
  title.top.forEach((words, i) => {
    const shapes = font.generateShapes(words, 1);
    const row = makeFlat(shapes, INK, 2);
    row.position.x = boxOf(...name).min.x - boxOf(...shapes).min.x;
    row.position.y = title.row * (title.top.length - i);
    scene.add(row);
  });
  const text = new THREE.Box3().setFromObject(scene);

  // The spot in the scene that is in the middle of the window. resize() works
  // out `x`, because the text sits on the left.
  const middle = { x: 0, y: (text.min.y + text.max.y) / 2 - LIFT };

  // Fill three of the holes with color and remember where they are.
  const nameHoles = name.flatMap((shape) =>
    shape.holes.map((hole) => ({ shape, hole })),
  );
  const doors = holes.map(({ color }, i) => {
    const { shape, hole: outline } = nameHoles[title.doors[i]];
    const hole = new THREE.Shape(outline.getPoints(24));
    scene.add(makeFlat([hole], color, 1));
    const center = boxOf(hole).getCenter(new THREE.Vector2());
    // Points all along the edge of the hole, measured from its center.
    const edge = hole.getSpacedPoints(200).map((point) => point.sub(center));
    return { letter: boxOf(shape), center, edge, fill: 1 };
  });

  // The scene is drawn into `photo` first, where `samples` smooths the edges of
  // the letters. Then `smear` puts it on screen, with motion blur if it moves.
  const photo = new THREE.WebGLRenderTarget(1, 1, {
    samples: 4,
    depthBuffer: false,
  });
  const smear = makeSmear(photo.texture);
  const smearQuad = new FullScreenQuad(smear);

  // Where the camera is: `zoom` goes from 0 (the whole title) to 1 (inside
  // hole number `door`).
  let door = Math.max(inside, 0);
  let zoom = inside < 0 ? 0 : 1;
  let home = 1; // how far back the camera must be to see the whole title
  // Each door's `fill` is how close it must be for the hole to fill the
  // window. resize() works out both.

  function cameraAt(zoom: number) {
    const { center, fill } = doors[door];
    // Get closer by the same percentage each step, not the same amount.
    // That is what makes a zoom look steady.
    const distance = home * (fill / home) ** zoom;
    // Meanwhile slide the hole to the middle of the screen.
    const slide = (distance / home) * (1 - zoom);
    return new THREE.Vector3(
      center.x + (middle.x - center.x) * slide,
      center.y + (middle.y - center.y) * slide,
      distance,
    );
  }

  // `before` is what `zoom` was one frame ago. Sharp edges that jump 30 pixels
  // at a time look like stutter, even when no frame is late. Smearing them over
  // the jump fills the gaps, like film does. Without a `before` nothing moved,
  // and the picture is sharp.
  function draw(before = zoom) {
    // Take the photo from the farther of the two spots: it shows everything
    // that the nearer one does.
    const [far, near] = [cameraAt(before), cameraAt(zoom)].sort(
      (a, b) => b.z - a.z,
    );
    camera.position.copy(far);
    renderer.setRenderTarget(photo);
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);

    // Which part of that photo the nearer spot sees: how big, and how far off
    // the middle. 1 is the whole photo.
    const height = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * far.z;
    smear.uniforms.size.value = near.z / far.z;
    smear.uniforms.shift.value.set(
      (near.x - far.x) / (height * camera.aspect),
      (near.y - far.y) / height,
    );
    smearQuad.render(renderer);
  }

  // Fit the text to the window, then lay each link over its letter.
  function resize() {
    const { clientWidth: width, clientHeight: height } = container;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    photo.setSize(renderer.domElement.width, renderer.domElement.height);

    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    // How tall the view is when the camera is 1 away from the text.
    const viewHeight = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));

    // Make the text as big as fits, starting at the same place on the left as
    // "Back" does in Room.tsx.
    const margin = width < 640 ? 24 : 40;
    // `pixels` is how many pixels one letter size gets.
    const pixels = Math.min(
      height / (text.max.y - text.min.y + AIR),
      (width - 2 * margin) / (text.max.x - text.min.x),
    );
    home = height / (viewHeight * pixels);
    middle.x = text.min.x + (width / 2 - margin) / pixels;

    // The window must fit between the edges of the hole, so the closest edge
    // point decides. 0.9 goes a touch further, to be safe.
    const halfHeight = viewHeight / 2;
    const halfWidth = halfHeight * camera.aspect;
    for (const it of doors) {
      const reach = it.edge.map(({ x, y }) =>
        Math.max(Math.abs(x) / halfWidth, Math.abs(y) / halfHeight),
      );
      it.fill = 0.9 * Math.min(...reach);
    }

    doors.forEach(({ letter }, i) => {
      // The label goes under the text. The top box of 品 has two more boxes
      // under it, so there the label goes on top, between the two rows.
      const above = letter.min.y > 0.1;
      const bottom = above ? letter.min.y : text.min.y;
      const gap = (title.row + text.min.y - letter.max.y) * pixels;
      const space = above ? Math.min(LABEL_SPACE, gap) : LABEL_SPACE;
      const top = height / 2 - (letter.max.y - middle.y) * pixels;

      const style = links[i].style;
      style.left = `${width / 2 + (letter.min.x - middle.x) * pixels}px`;
      style.top = `${above ? top - space : top}px`;
      style.width = `${(letter.max.x - letter.min.x) * pixels}px`;
      style.height = `${(letter.max.y - bottom) * pixels + space}px`;
      // On top, center the label in its space.
      style.alignItems = above ? "start" : "end";
      style.lineHeight = above ? `${space}px` : "";
    });

    draw();
  }

  let nextFrame = 0;

  // Going out is going in, played backwards.
  function play(direction: "in" | "out", done: () => void) {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let played = 0;
    let last = 0;

    // The browser passes in its own frame clock, which ticks evenly.
    function step(now: number) {
      // If a frame comes late, carry on from where we were, don't jump ahead.
      if (last) played += Math.min(now - last, 34);
      last = now;

      const time = still ? 1 : Math.min(played / ZOOM_MS, 1);
      const before = zoom;
      zoom = ease(direction === "in" ? time : 1 - time);
      if (time < 1) {
        draw(before);
        nextFrame = requestAnimationFrame(step);
      } else {
        draw();
        done();
      }
    }
    nextFrame = requestAnimationFrame(step);
  }

  resize();
  window.addEventListener("resize", resize);

  return {
    zoomIn(i: number, done: () => void) {
      door = i;
      play("in", done);
    },

    zoomOut(done: () => void) {
      play("out", done);
    },

    destroy() {
      cancelAnimationFrame(nextFrame);
      window.removeEventListener("resize", resize);
      scene.traverse((thing) => {
        if (thing instanceof THREE.Mesh) {
          thing.geometry.dispose();
          thing.material.dispose();
        }
      });
      photo.dispose();
      smear.dispose();
      smearQuad.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}

// Speed up gently, then hold that speed. Never racing ahead keeps the jumps
// between frames small.
function ease(time: number) {
  const distance =
    time < SPEED_UP ? time ** 2 / (2 * SPEED_UP) : time - SPEED_UP / 2;
  return distance / (1 - SPEED_UP / 2);
}

// The motion blur. For every pixel, walk from where it was in the photo to where
// it is now, and take the average of the colors on the way. Pixels that hardly
// move need only a step or two, which saves a lot of work.
function makeSmear(photo: THREE.Texture) {
  return new THREE.ShaderMaterial({
    uniforms: {
      photo: { value: photo },
      size: { value: 1 },
      shift: { value: new THREE.Vector2() },
    },
    vertexShader: `
      varying vec2 spot;
      void main() {
        spot = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }`,
    fragmentShader: `
      uniform sampler2D photo;
      uniform float size;
      uniform vec2 shift;
      varying vec2 spot;
      void main() {
        vec2 end = (spot - 0.5) * size + 0.5 + shift;
        float pixels = length((end - spot) * vec2(textureSize(photo, 0)));
        float steps = clamp(ceil(pixels / 3.0), 1.0, ${BLUR_STEPS}.0);
        vec3 sum = vec3(0.0);
        for (float i = 0.0; i < steps; i++) {
          sum += texture2D(photo, mix(spot, end, (i + 0.5) / steps)).rgb;
        }
        gl_FragColor = vec4(sum / steps, 1.0);
      }`,
    depthTest: false,
    depthWrite: false,
  });
}

// Flat shapes in one color. Higher `order` is painted later, so on top.
function makeFlat(shapes: THREE.Shape[], color: string, order: number) {
  const mesh = new THREE.Mesh(
    new THREE.ShapeGeometry(shapes, 24),
    new THREE.MeshBasicMaterial({ color, depthTest: false }),
  );
  mesh.renderOrder = order;
  return mesh;
}

function boxOf(...shapes: THREE.Shape[]) {
  return new THREE.Box2().setFromPoints(
    shapes.flatMap((shape) => shape.getPoints(24)),
  );
}
