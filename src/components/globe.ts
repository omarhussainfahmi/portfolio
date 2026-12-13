import land from '../data/land.json';

// Rounded city coordinates. The map is drawn locally and never requests visitor location.
const radians = Math.PI / 180;
const center = 39.19;
const latitude = 21.49;
const fullTurn = 2 * Math.PI;
const north = Math.sin(latitude * radians);
const horizontal = Math.cos(latitude * radians);
const X = 310,
  Y = 242,
  R = 198;

function sphere(lat: number, lon: number) {
  return [Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon)] as const;
}
const city = sphere(latitude * radians, center * radians);
const dots = land.flatMap(([count, ...runs], row) => {
  const lat = ((row + 0.5) / land.length - 0.5) * Math.PI;
  const result: ReturnType<typeof sphere>[] = [];
  for (let i = 0; i < runs.length; i += 2) {
    for (let j = runs[i]; j < runs[i + 1]; j++) {
      result.push(sphere(lat, ((j + 0.5) / count - 0.5) * fullTurn));
    }
  }
  return result;
});

export function drawGlobe(
  canvas: HTMLCanvasElement,
  label: HTMLElement,
  angle: number,
  light: boolean,
) {
  const context = canvas.getContext('2d');
  if (!context) return;
  const ctx = context;
  const scale = canvas.width / 620;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.clearRect(0, 0, 620, 484);
  const yaw = (center + angle) * radians;
  const s = Math.sin(yaw),
    c = Math.cos(yaw);
  function project([x, y, z]: ReturnType<typeof sphere>) {
    const forward = z * c + x * s;
    return [
      X + R * (x * c - z * s),
      Y - R * (y * horizontal - forward * north),
      forward * horizontal + y * north,
    ];
  }
  function circle(x: number, y: number, r: number) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, fullTurn);
  }
  const halo = ctx.createRadialGradient(X, Y, R * 0.57, X, Y, R * 1.27);
  halo.addColorStop(0, '#6c59ef00');
  halo.addColorStop(0.62, light ? '#6255d532' : '#5940f043');
  halo.addColorStop(1, '#7461ff00');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, 620, 484);

  // Render each orbit twice so the rear arcs disappear behind the sphere.
  function orbit(front: boolean) {
    for (const [i, rotation] of [-0.34, 0.29].entries()) {
      ctx.beginPath();
      ctx.ellipse(
        X,
        Y,
        295 - i * 13,
        86 + i * 22,
        rotation,
        front ? 0 : Math.PI,
        front ? Math.PI : fullTurn,
      );
      ctx.lineWidth = front ? 1.25 : 1;
      ctx.strokeStyle = light
        ? front
          ? '#664dba65'
          : '#422aaa37'
        : front
          ? '#c5b9ff78'
          : '#ac97ff60';
      ctx.stroke();
      const t = (i ? 0.84 : 0.13) * Math.PI + Math.sin(angle * radians) * 0.13;
      const u = (295 - i * 13) * Math.cos(t),
        v = (86 + i * 22) * Math.sin(t);
      if (front) {
        const x = X + u * Math.cos(rotation) - v * Math.sin(rotation);
        const y = Y + u * Math.sin(rotation) + v * Math.cos(rotation);
        circle(x, y, 4);
        ctx.fillStyle = light ? '#614ae6' : '#c8beff';
        ctx.fill();
      }
    }
  }
  orbit(false);
  circle(X, Y, R);
  const surface = ctx.createRadialGradient(X - R * 0.44, Y - R * 0.67, 5, X, Y, R);
  surface.addColorStop(0, light ? '#ffffff' : '#464475');
  surface.addColorStop(0.68, light ? '#ece9ff' : '#15152f');
  surface.addColorStop(0.97, light ? '#cfcbf8' : '#110f27');
  surface.addColorStop(1, light ? '#b8aff9' : '#38325f');
  ctx.fillStyle = surface;
  ctx.fill();
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = light ? '#8075cba8' : '#9286f394';
  ctx.stroke();
  ctx.save();
  ctx.clip();

  ctx.lineWidth = 0.9;
  ctx.strokeStyle = light ? '#5f4aba22' : '#a19deb25';
  function meridian(lat: number | null, lon: number | null) {
    ctx.beginPath();
    let visible = false;
    for (let d = 0; d <= 180; d += 2) {
      const [x, y, z] = project(sphere(lat ?? (d - 90) * radians, lon ?? 2 * d * radians));
      if (z > 0) {
        if (visible) ctx.lineTo(x, y);
        else ctx.moveTo(x, y);
      }
      visible = z > 0;
    }
    ctx.stroke();
  }
  for (let i = -75; i <= 75; i += 15) meridian(i * radians, null);
  for (let i = 0; i < 360; i += 15) meridian(null, i * radians);

  // All dots share a single path. Foreshortening follows the view-space surface normal.
  const ink = ctx.createLinearGradient(X - R * 0.7, Y - R, X + R * 0.45, Y + R);
  ink.addColorStop(0, light ? '#4832bb' : '#f4f3ff');
  ink.addColorStop(0.5, light ? '#6153c7' : '#b7afff');
  ink.addColorStop(1, light ? '#8b85c8' : '#554fa3');
  ctx.fillStyle = ink;
  ctx.beginPath();
  for (const dot of dots) {
    const [x, y, depth] = project(dot);
    if (depth <= 0) continue;
    const radius = 0.46 + 1.36 * Math.sqrt(depth);
    ctx.moveTo(x + radius, y);
    ctx.arc(x, y, radius, 0, fullTurn);
  }
  ctx.fill();
  ctx.restore();
  orbit(true);
  const [x, y, depth] = project(city);
  label.hidden = depth < 0.07;
  if (!label.hidden) {
    const color = light ? '#00715c' : '#70f7ca';
    circle(x, y, 14);
    ctx.fillStyle = color + '36';
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    ctx.stroke();
    circle(x, y, 6.5);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = light ? '#ffffff' : '#111121';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    label.style.left = (x * 100) / 620 + '%';
    label.style.top = (y * 100) / 484 + '%';
  }
}
