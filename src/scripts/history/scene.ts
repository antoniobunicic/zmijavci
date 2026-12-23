import { clamp, multiply, perspective, smoothstep, viewMatrix, type Vec3 } from './math';
import { cameraZ, pathX, placements, SPACING, skyAt, stationZ, VIEW_DISTANCE } from './route';
import { dustShader, pictureShader, skyShader, threadShader } from './shaders';

const DUST = 420;
const MAX_LOADING = 3;
const FADE_IN = 0.8; // sekunde

export interface PictureSource {
  key: string;
  stop: number;
  url: string;
  ratio: number;
  /** Koliki dio širine cijele slike prikazuje ovaj izrez. */
  share: number;
}

interface Picture {
  key: string;
  stop: number;
  position: Vec3;
  size: [number, number];
  turn: [number, number];
  mark?: [number, number];
  feather?: [number, number];
  /** Stoji iza teksta, pa se pojavi tek kad se kamera približi. */
  isBehindText?: boolean;
  isInk: boolean;
  url?: string;
  bitmap?: ImageBitmap;
  video?: HTMLVideoElement;
  hasNewFrame?: boolean;
  texture?: WebGLTexture;
  texels: [number, number];
  state: 'waiting' | 'loading' | 'loaded' | 'ready' | 'failed';
  shown: number;
}

/** Položaj donjeg lijevog ugla slike na zaslonu, za potpis ispod nje. */
export interface Corner {
  x: number;
  y: number;
  depth: number;
}

function createProgram(gl: WebGL2RenderingContext, source: { vertex: string; fragment: string }) {
  const program = gl.createProgram()!;
  for (const [type, text] of [[gl.VERTEX_SHADER, source.vertex], [gl.FRAGMENT_SHADER, source.fragment]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, text);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const log = gl.getAttachedShaders(program)!.map((shader) => gl.getShaderInfoLog(shader)).join('\n');
    throw new Error(log || gl.getProgramInfoLog(program) || 'shader');
  }
  const uniforms: Record<string, WebGLUniformLocation> = {};
  const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS) as number;
  for (let i = 0; i < count; i++) {
    const { name } = gl.getActiveUniform(program, i)!;
    uniforms[name] = gl.getUniformLocation(program, name)!;
  }
  return { program, uniforms };
}

function createMesh(gl: WebGL2RenderingContext, program: WebGLProgram, attribute: string, data: number[], size: number) {
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
  const location = gl.getAttribLocation(program, attribute);
  gl.enableVertexAttribArray(location);
  gl.vertexAttribPointer(location, size, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null);
  return { vao, count: data.length / size };
}

/** Godina kao golema natpisna slika koja stoji iza glavnog prizora. */
async function drawYear(text: string) {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d')!;
  const font = '500 360px "Familjen Grotesk Variable", system-ui, sans-serif';
  context.font = font;
  const width = Math.ceil(context.measureText(text).width) + 60;
  canvas.width = width;
  canvas.height = 420;
  context.font = font;
  context.fillStyle = '#fff';
  context.textBaseline = 'middle';
  context.fillText(text, 24, 214);
  return createImageBitmap(canvas);
}

export function createScene(canvas: HTMLCanvasElement, sources: PictureSource[], years: string[]) {
  const context = canvas.getContext('webgl2', { alpha: false, antialias: true, depth: false, powerPreference: 'high-performance' });
  if (!context) throw new Error('WebGL2');
  const gl = context;

  const skyPass = createProgram(gl, skyShader);
  const picturePass = createProgram(gl, pictureShader);
  const threadPass = createProgram(gl, threadShader);
  const dustPass = createProgram(gl, dustShader);

  const quad = createMesh(gl, skyPass.program, 'a_uv', [0, 0, 1, 0, 0, 1, 1, 1], 2);
  // Slika je podijeljena na okomite trake da se može blago saviti.
  const strips = Array.from({ length: 17 }, (_, i) => [i / 16, 0, i / 16, 1]).flat();
  const plane = createMesh(gl, picturePass.program, 'a_uv', strips, 2);
  const thread = createMesh(
    gl,
    threadPass.program,
    'a_point',
    Array.from({ length: Math.ceil((years.length + 2) * SPACING * 2) }, (_, i) => {
      const z = VIEW_DISTANCE + 4 - i / 2;
      return [pathX(z) - 0.7, 0, z, -0.7, pathX(z) + 0.7, 0, z, 0.7];
    }).flat(),
    4,
  );
  const dust = createMesh(gl, dustPass.program, 'a_seed', Array.from({ length: DUST * 4 }, () => Math.random()), 4);

  const anisotropic = gl.getExtension('EXT_texture_filter_anisotropic');
  let isNarrow = false;
  let isLost = false;
  let ratio = 1;
  let quality = 1;
  let matrix: Float32Array = new Float32Array(16);
  let lastPosition = 0;
  let speed = 0;

  const pictures: Picture[] = sources.map(({ key, stop, url }) => ({
    key, stop, url, position: [0, 0, 0], size: [1, 1], turn: [0, 0], isInk: false, texels: [1, 1], state: 'waiting', shown: 0,
  }));
  const formats = new Map(sources.map((source) => [source.key, source]));
  const yearPictures: Picture[] = years.map((_, index) => ({
    key: '', stop: index + 1, position: [0, 0, 0], size: [1, 1], turn: [0, 0], isInk: true, texels: [1, 1], state: 'loading', shown: 0,
  }));
  const everything = [...yearPictures, ...pictures];
  void document.fonts.load('500 360px "Familjen Grotesk Variable"', '0').then(() =>
    years.forEach(async (year, index) => {
      yearPictures[index].bitmap = await drawYear(year);
      yearPictures[index].state = 'loaded';
      place();
    }),
  );

  /** Glavne slike idu naizmjence desno i lijevo, a tekst je uvijek na suprotnoj strani. */
  const sideOf = (stop: number) => (stop % 2 ? 1 : -1);

  const tanHalf = () => (isNarrow ? 0.56 : 0.42);

  function place() {
    for (const picture of pictures) {
      const base = placements[picture.key];
      const spot = isNarrow ? { ...base, ...base.narrow } : base;
      const side = sideOf(picture.stop);
      const z = stationZ(picture.stop) + spot.z;
      picture.position = [pathX(stationZ(picture.stop) + VIEW_DISTANCE) + spot.x * side, spot.y, z];
      const { ratio: shape, share } = formats.get(picture.key)!;
      picture.size = [spot.width * share, spot.width / shape];
      if (picture.stop === 0) {
        // Početni kadar mora prekriti cijeli zaslon, i najširi, uz zalihu jer kamera gleda malo ustranu.
        const needed = 2 * tanHalf() * (VIEW_DISTANCE - spot.z) * (canvas.clientWidth / canvas.clientHeight) + 1.6;
        const scale = Math.max(1, needed / picture.size[0]);
        picture.size = [picture.size[0] * scale, picture.size[1] * scale];
      }
      picture.turn = [(spot.yaw ?? 0) * side * (isNarrow ? 0.4 : 1), spot.pitch ?? 0];
      picture.mark = spot.mark;
      picture.feather = spot.feather;
      picture.isBehindText = base.x < 0;
    }
    for (const year of yearPictures) {
      const z = stationZ(year.stop) - 4.2;
      const height = isNarrow ? 2.3 : 4;
      const wide = year.bitmap ? year.bitmap.width / year.bitmap.height : year.texels[0] / year.texels[1];
      const width = Math.min(height * wide, isNarrow ? 5.2 : 13);
      year.position = [pathX(z + 9) + sideOf(year.stop) * (isNarrow ? 0 : wide > 4 ? -0.4 : -1.9), isNarrow ? 4 : 2.5, z];
      year.size = [width, width / wide];
    }
  }

  function resize() {
    const { clientWidth, clientHeight } = canvas;
    isNarrow = window.matchMedia('(max-aspect-ratio: 5/4)').matches; // isti uvjet kao u time-flight.css
    ratio = Math.min(window.devicePixelRatio, isNarrow ? 2 : 1.75) * quality;
    canvas.width = Math.round(clientWidth * ratio);
    canvas.height = Math.round(clientHeight * ratio);
    place();
  }

  async function load(picture: Picture) {
    picture.state = 'loading';
    try {
      const response = await fetch(picture.url!);
      if (!response.ok) throw new Error(String(response.status));
      picture.bitmap = await createImageBitmap(await response.blob());
      picture.state = 'loaded';
    } catch {
      picture.state = 'failed'; // let ide dalje i bez jedne slike
    }
  }

  function upload(picture: Picture) {
    const bitmap = picture.bitmap!;
    picture.texture = gl.createTexture()!;
    picture.texels = [bitmap.width, bitmap.height];
    gl.bindTexture(gl.TEXTURE_2D, picture.texture);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bitmap);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (anisotropic) gl.texParameterf(gl.TEXTURE_2D, anisotropic.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    bitmap.close();
    picture.bitmap = undefined;
    picture.state = 'ready';
  }

  function uploadFrame(picture: Picture) {
    const video = picture.video!;
    picture.hasNewFrame = false;
    picture.texels = [video.videoWidth, video.videoHeight];
    gl.bindTexture(gl.TEXTURE_2D, picture.texture!);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video);
    gl.generateMipmap(gl.TEXTURE_2D);
  }

  /** Učitavaju se samo slike oko mjesta na kojem je kamera, najbliže prve; jedna po sličici zaslona. */
  function stream(position: number) {
    const near = (picture: Picture) => Math.abs(picture.stop + 0.4 - position);
    const loading = pictures.filter((picture) => picture.state === 'loading').length;
    const next = pictures.filter((picture) => picture.state === 'waiting' && near(picture) < 2.6).sort((a, b) => near(a) - near(b))[0];
    if (next && loading < MAX_LOADING) void load(next);
    const waiting = everything.filter((picture) => picture.state === 'loaded').sort((a, b) => near(a) - near(b))[0];
    if (waiting) upload(waiting);
  }

  function render(position: number, seconds: number, step: number, look: [number, number]) {
    if (isLost) return;
    stream(position);
    speed += ((position - lastPosition) / Math.max(step, 0.001) - speed) * Math.min(1, step * 6);
    lastPosition = position;

    const aspect = canvas.width / canvas.height;
    const z = cameraZ(position);
    const heading = (pathX(z - 5) - pathX(z)) / 5;
    const camera: Vec3 = [pathX(z) + look[0] * 0.35, 0.1 - look[1] * 0.18, z];
    const yaw = heading * 0.35 + look[0] * 0.02;
    const roll = clamp(heading * speed * 0.05, -0.05, 0.05);
    const lens = tanHalf();
    matrix = multiply(perspective(lens, aspect, 0.1, 90), viewMatrix(camera, yaw, look[1] * 0.01, roll));

    const colours = skyAt(position);
    const horizon: [number, number] = [0.5 + (heading * 0.65) / (2 * lens * aspect), isNarrow ? 0.62 : 0.52];
    const setSky = (uniforms: Record<string, WebGLUniformLocation>) => {
      gl.uniform3fv(uniforms.u_top, colours[0]);
      gl.uniform3fv(uniforms.u_bottom, colours[1]);
      gl.uniform3fv(uniforms.u_glow, colours[2]);
      gl.uniform2f(uniforms.u_resolution, canvas.width, canvas.height);
      gl.uniform2fv(uniforms.u_horizon, horizon);
    };

    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.disable(gl.BLEND);
    gl.useProgram(skyPass.program);
    setSky(skyPass.uniforms);
    gl.bindVertexArray(quad.vao);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, quad.count);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    // Nit vremena leži ispod kamere, a slike stoje iznad nje.
    gl.useProgram(threadPass.program);
    const below = isNarrow ? -1.1 : -2.05;
    const lowered = matrix.slice();
    for (let row = 0; row < 4; row++) lowered[12 + row] += matrix[4 + row] * below;
    gl.uniformMatrix4fv(threadPass.uniforms.u_viewProjection, false, lowered);
    gl.uniform1f(threadPass.uniforms.u_time, seconds);
    gl.uniform1f(threadPass.uniforms.u_spacing, SPACING);
    gl.bindVertexArray(thread.vao);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, thread.count);

    gl.useProgram(picturePass.program);
    setSky(picturePass.uniforms);
    const { uniforms } = picturePass;
    gl.uniformMatrix4fv(uniforms.u_viewProjection, false, matrix);
    gl.uniform1i(uniforms.u_picture, 0);
    gl.uniform1f(uniforms.u_focus, VIEW_DISTANCE);
    gl.bindVertexArray(plane.vao);
    const visible = everything
      .filter((picture) => picture.state === 'ready' && z - picture.position[2] > 0.3 && z - picture.position[2] < 46)
      .sort((a, b) => a.position[2] - b.position[2]);
    for (const picture of visible) {
      picture.shown = Math.min(1, picture.shown + step / FADE_IN);
      const depth = z - picture.position[2];
      const near = picture.isInk ? smoothstep(2.5, 7, depth) : smoothstep(0.6, isNarrow ? 4.2 : 2.6, depth);
      const far = picture.isBehindText ? smoothstep(isNarrow ? 14 : 10, isNarrow ? 9 : 7, depth) : smoothstep(46, 34, depth);
      const alpha = near * far * picture.shown;
      if (alpha < 0.004) continue;
      if (picture.hasNewFrame) uploadFrame(picture);
      gl.bindTexture(gl.TEXTURE_2D, picture.texture!);
      gl.uniform3fv(uniforms.u_position, picture.position);
      gl.uniform2fv(uniforms.u_size, picture.size);
      gl.uniform2fv(uniforms.u_turn, picture.turn);
      gl.uniform2fv(uniforms.u_texels, picture.texels);
      gl.uniform1f(uniforms.u_bend, picture.isInk ? 0 : clamp(Math.abs(speed) * 0.35, 0, 0.45));
      gl.uniform1f(uniforms.u_alpha, alpha * (picture.isInk ? 0.8 : 1));
      gl.uniform2fv(uniforms.u_feather, picture.feather ?? [0, 0]);
      gl.uniform1f(uniforms.u_ink, picture.isInk ? 1 : 0);
      const drawn = picture.mark ? smoothstep(11, 7.8, depth) : 0;
      gl.uniform4f(uniforms.u_mark, picture.mark?.[0] ?? 0, picture.mark?.[1] ?? 0, 0.062, drawn);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, plane.count);
    }

    gl.useProgram(dustPass.program);
    gl.uniformMatrix4fv(dustPass.uniforms.u_viewProjection, false, matrix);
    gl.uniform3fv(dustPass.uniforms.u_camera, camera);
    gl.uniform1f(dustPass.uniforms.u_time, seconds);
    gl.uniform1f(dustPass.uniforms.u_scale, canvas.height / lens);
    gl.bindVertexArray(dust.vao);
    gl.drawArrays(gl.POINTS, 0, dust.count);
    gl.bindVertexArray(null);
  }

  const shownPictures = new Map(pictures.map((picture) => [picture.key, picture]));

  /** Snimka preuzme mjesto slike čim stigne njezina prva sličica. */
  function attachVideo(key: string, video: HTMLVideoElement) {
    const picture = shownPictures.get(key);
    if (!picture) return;
    picture.video = video;
    const onFrame = () => {
      picture.hasNewFrame = true;
      video.requestVideoFrameCallback(onFrame);
    };
    if ('requestVideoFrameCallback' in video) video.requestVideoFrameCallback(onFrame);
  }

  /** Donji rub slike u pikselima; bez vrijednosti kad slike još nema ili je iza kamere. */
  function cornerOf(key: string): Corner | undefined {
    const picture = shownPictures.get(key);
    if (!picture || picture.state !== 'ready') return undefined;
    const { position, size, turn } = picture;
    const [left, bottom] = [-size[0] / 2, -size[1] / 2];
    const back = bottom * Math.sin(turn[1]);
    const x = position[0] + left * Math.cos(turn[0]) + back * Math.sin(turn[0]);
    const y = position[1] + bottom * Math.cos(turn[1]);
    const z = position[2] - left * Math.sin(turn[0]) + back * Math.cos(turn[0]);
    const clip = [0, 1, 3].map((row) => matrix[row] * x + matrix[4 + row] * y + matrix[8 + row] * z + matrix[12 + row]);
    if (clip[2] < 0.5) return undefined;
    return {
      x: ((clip[0] / clip[2]) * 0.5 + 0.5) * canvas.clientWidth,
      y: (0.5 - (clip[1] / clip[2]) * 0.5) * canvas.clientHeight,
      depth: clip[2],
    };
  }

  canvas.addEventListener('webglcontextlost', () => (isLost = true));
  resize();
  return {
    render,
    resize,
    attachVideo,
    cornerOf,
    isReady: () => pictures.some((picture) => picture.state === 'ready'),
    isLost: () => isLost,
    lowerQuality() {
      if (quality <= 0.6) return;
      quality *= 0.82;
      resize();
    },
  };
}
