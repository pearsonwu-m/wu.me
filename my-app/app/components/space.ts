import * as THREE from "three";
import { Font } from "three/addons/loaders/FontLoader.js";
import { FullScreenQuad } from "three/addons/postprocessing/Pass.js";
import outlines from "../fonts/absans-title.json";
import { holes } from "../holes";

// absans-title.json holds the Absans outlines for the letters in
// "I am Pearson" only. To write anything else, it needs more letters.
const font = new Font(outlines);

// Use the hex colors exactly as written, with no conversions on the way.
THREE.ColorManagement.enabled = false;

const PAPER = "#ffffff";
const INK = "#171717";

// Sizes in the scene are measured in letters: 1 is the font size.
const CENTER = { x: 1.92, y: 0.72 }; // the middle of the two rows of text
const ROOM = { width: 4.6, height: 3.3 }; // what must always fit on screen
const ROW = 0.95; // how far "I am" sits above "Pearson"

const ZOOM_MS = 1200; // longer = more steps = smoother
const SPEED_UP = 0.4; // the part of the zoom spent getting up to speed

const BLUR_STEPS = 16; // the most colors to mix for one blurred pixel

const LABEL_SPACE = 40; // pixels under a letter for its label

export type Space = ReturnType<typeof createSpace>;

// `inside` is the hole to start in, or -1 to start with the whole title.
export function createSpace(
  container: HTMLElement,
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

  // "I am" on top, "Pearson" below. Each letter comes back as one shape, and
  // each shape knows its own holes.
  const top = font.generateShapes("I am", 1);
  const name = font.generateShapes("Pearson", 1);
  scene.add(makeFlat(top, INK, 2, ROW), makeFlat(name, INK, 2));

  // Fill three of the holes with color and remember where they are.
  const doors = holes.map(({ letter, color }) => {
    const shape = name["Pearson".indexOf(letter)];
    const hole = new THREE.Shape(shape.holes[0].getPoints(24));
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
      center.x + (CENTER.x - center.x) * slide,
      center.y + (CENTER.y - center.y) * slide,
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
    home = Math.max(ROOM.height, ROOM.width / camera.aspect) / viewHeight;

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

    const pixels = height / (viewHeight * home); // pixels per letter size
    doors.forEach(({ letter }, i) => {
      const style = links[i].style;
      style.left = `${width / 2 + (letter.min.x - CENTER.x) * pixels}px`;
      style.top = `${height / 2 - (letter.max.y - CENTER.y) * pixels}px`;
      style.width = `${(letter.max.x - letter.min.x) * pixels}px`;
      style.height = `${letter.max.y * pixels + LABEL_SPACE}px`;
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
function makeFlat(shapes: THREE.Shape[], color: string, order: number, y = 0) {
  const mesh = new THREE.Mesh(
    new THREE.ShapeGeometry(shapes, 24),
    new THREE.MeshBasicMaterial({ color, depthTest: false }),
  );
  mesh.position.y = y;
  mesh.renderOrder = order;
  return mesh;
}

function boxOf(shape: THREE.Shape) {
  return new THREE.Box2().setFromPoints(shape.getPoints(24));
}
