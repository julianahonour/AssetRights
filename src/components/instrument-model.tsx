"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

type ModelProps = { symbol: string; mint: string; mode: "hero" | "decomposition"; progress: { current: number }; active: number };
const layerNames = ["ECONOMIC EXPOSURE", "LEGAL OWNERSHIP", "DISTRIBUTION", "REDEMPTION", "ELIGIBILITY", "EVIDENCE"];
const materialColors = [0x171d1b, 0x183d2d, 0xd8d0b7, 0x10291f, 0x5b4a2d, 0x141b18];

function roundedPlate(width: number, height: number) {
  const w = width / 2, h = height / 2, r = 0.16;
  const shape = new THREE.Shape();
  shape.moveTo(-w + r, -h);
  shape.lineTo(w - r, -h); shape.quadraticCurveTo(w, -h, w, -h + r);
  shape.lineTo(w, h - r); shape.quadraticCurveTo(w, h, w - r, h);
  shape.lineTo(-w + r, h); shape.quadraticCurveTo(-w, h, -w, h - r);
  shape.lineTo(-w, -h + r); shape.quadraticCurveTo(-w, -h, -w + r, -h);
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: 0.085, bevelEnabled: true, bevelThickness: 0.028, bevelSize: 0.035, bevelSegments: 3, curveSegments: 8 });
  geometry.computeVertexNormals();
  return geometry;
}

function layerTexture(index: number, symbol: string, mint: string, textureScale: number) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024 * textureScale; canvas.height = 600 * textureScale;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(textureScale, textureScale);
  const ivory = index === 2;
  const surface = ctx.createLinearGradient(0, 0, 1024, 600);
  if (ivory) { surface.addColorStop(0, "#f2ead0"); surface.addColorStop(.48, "#bcb49b"); surface.addColorStop(1, "#e8dfc4"); }
  else if (index === 4) { surface.addColorStop(0, "#6f623e"); surface.addColorStop(.5, "#352d20"); surface.addColorStop(1, "#6b5a34"); }
  else { surface.addColorStop(0, "#234737"); surface.addColorStop(.45, "#101d18"); surface.addColorStop(1, "#0a1713"); }
  ctx.fillStyle = surface;
  ctx.fillRect(0, 0, 1024, 600);
  ctx.strokeStyle = ivory ? "#655f4a25" : "#d9c58c15";
  for (let x = -600; x < 1400; x += 18) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 600, 600); ctx.stroke(); }
  const illumination = ctx.createRadialGradient(300, 90, 10, 300, 90, 670);
  illumination.addColorStop(0, ivory ? "#fff9e13b" : "#a6cfa51c");
  illumination.addColorStop(1, "#00000000");
  ctx.fillStyle = illumination; ctx.fillRect(0, 0, 1024, 600);
  ctx.strokeStyle = ivory ? "#8b7852" : "#ad986d";
  ctx.lineWidth = 2; ctx.strokeRect(34, 34, 956, 532);
  ctx.lineWidth = 1; ctx.strokeRect(47, 47, 930, 506);
  ctx.fillStyle = ivory ? "#26362c" : "#d0bc8d";
  ctx.font = "600 20px Arial";
  ctx.fillText("ASSET RIGHTS  /  SOLANA", 76, 103);
  ctx.textAlign = "right";
  ctx.fillText(String(index + 1).padStart(2, "0") + " / 06", 946, 103);
  ctx.textAlign = "left";
  ctx.font = "600 53px Georgia";
  ctx.fillText(index === 0 ? symbol : layerNames[index], 76, 275);
  ctx.font = "18px Arial";
  ctx.fillStyle = ivory ? "#4c5d4e" : "#a2b4a3";
  ctx.fillText(index === 0 ? mint.slice(0, 17) + "…" + mint.slice(-12) : "A reviewed component of the exact instrument", 78, 314);
  ctx.strokeStyle = ivory ? "#766d51" : "#708772";
  ctx.beginPath(); ctx.moveTo(78, 402); ctx.lineTo(946, 402); ctx.stroke();
  for (let n = 0; n < 6; n++) {
    ctx.beginPath(); ctx.moveTo(78 + n * 145, 434); ctx.lineTo(163 + n * 145, 434); ctx.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export function InstrumentModel({ symbol, mint, mode, progress, active }: ModelProps) {
  const host = useRef<HTMLDivElement>(null);
  const redraw = useRef<(() => void) | null>(null);
  const activeRef = useRef(active);

  useEffect(() => { activeRef.current = active; redraw.current?.(); }, [active]);
  useEffect(() => {
    const element = host.current;
    if (!element) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "default" });
    } catch { return; }
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    element.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(33, 1, 0.1, 100);
    camera.position.set(4.8, 3.6, 8.7); camera.lookAt(0, 0, 0);
    const ambient = new THREE.AmbientLight(0xc2d2b8, 1.65); scene.add(ambient);
    const key = new THREE.SpotLight(0xffe3aa, 105, 24, Math.PI / 4, 0.5, 1.1); key.position.set(-3, 7, 7); scene.add(key);
    const emerald = new THREE.PointLight(0x51b28c, 37, 14); emerald.position.set(4, -1, 3); scene.add(emerald);
    const rim = new THREE.PointLight(0xd6be91, 35, 14); rim.position.set(1, 3, -5); scene.add(rim);
    const lowerRim = new THREE.PointLight(0xb0d6aa, 26, 12); lowerRim.position.set(-4, -3, -2); scene.add(lowerRim);

    const rig = new THREE.Group(); rig.scale.setScalar(mode === "hero" ? 1 : 0.66); scene.add(rig);
    const geometry = roundedPlate(5, 3);
    const plane = new THREE.PlaneGeometry(4.78, 2.77);
    const bezel = roundedPlate(4.91, 2.91);
    const plates: THREE.Group[] = [];
    const materials: THREE.Material[] = [];
    const textures: THREE.Texture[] = [];
    const textureScale = element.clientWidth < 540 ? 0.75 : 1;
    const edgeGeometry = new THREE.EdgesGeometry(geometry, 28);
    for (let i = 0; i < 6; i++) {
      const plate = new THREE.Group();
      const bodyMaterial = new THREE.MeshPhysicalMaterial({
        color: materialColors[i], metalness: i === 2 ? 0.22 : 0.82, roughness: i === 2 ? 0.6 : 0.29,
        transmission: i === 1 ? 0.18 : 0, transparent: i === 1, thickness: 0.3, clearcoat: 0.65, clearcoatRoughness: 0.22
      });
      const mesh = new THREE.Mesh(geometry, bodyMaterial); mesh.castShadow = true; mesh.receiveShadow = true; plate.add(mesh);
      const bezelMesh = new THREE.Mesh(bezel, new THREE.MeshPhysicalMaterial({ color: i === 2 ? 0xb5a888 : 0x9a8452, metalness: .96, roughness: .2, clearcoat: .9 }));
      bezelMesh.position.z = .045;
      bezelMesh.scale.z = .14;
      plate.add(bezelMesh); materials.push(bezelMesh.material);
      const texture = layerTexture(i, symbol, mint, textureScale); textures.push(texture);
      const faceMaterial = new THREE.MeshPhysicalMaterial({ map: texture, metalness: i === 2 ? 0.1 : 0.3, roughness: i === 2 ? 0.7 : 0.42, side: THREE.DoubleSide, transparent: i === 1, opacity: i === 1 ? 0.88 : 1 });
      const face = new THREE.Mesh(plane, faceMaterial); face.position.z = 0.12; plate.add(face);
      const edge = new THREE.LineSegments(edgeGeometry, new THREE.LineBasicMaterial({ color: i === 4 ? 0xe3c584 : 0x8f845e, transparent: true, opacity: 0.55 })); plate.add(edge);
      const screwGeometry = new THREE.CylinderGeometry(.048, .048, .018, 12);
      const screwMaterial = new THREE.MeshStandardMaterial({ color: 0xc4b07d, metalness: 1, roughness: .18 });
      for (const x of [-2.34, 2.34]) for (const y of [-1.32, 1.32]) {
        const screw = new THREE.Mesh(screwGeometry, screwMaterial);
        screw.rotation.x = Math.PI / 2; screw.position.set(x, y, .142); plate.add(screw);
      }
      materials.push(screwMaterial);
      plate.userData.screwGeometry = screwGeometry;
      materials.push(bodyMaterial, faceMaterial, edge.material);
      plate.position.z = (2.5 - i) * 0.12;
      rig.add(plate); plates.push(plate);
    }
    let visible = false, frame = 0, width = 0, height = 0, sizedWidth = 0, sizedHeight = 0, resolution = 0;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const draw = () => {
      frame = 0;
      if (!visible || document.hidden || !width || !height) return;
      const nextResolution = Math.min(devicePixelRatio, width < 540 ? 1.15 : 1.5, Math.sqrt(700_000 / (width * height)));
      if (resolution !== nextResolution || sizedWidth !== width || sizedHeight !== height) {
        resolution = nextResolution;
        sizedWidth = width; sizedHeight = height;
        renderer.setPixelRatio(resolution);
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
      }
      const p = mode === "hero" ? 0.32 : reduced.matches ? 0.45 : progress.current;
      const split = mode === "hero" ? 0.34 : Math.sin(p * Math.PI) * 1.55;
      plates.forEach((plate, i) => {
        const depth = 2.5 - i;
        plate.position.z = depth * (0.13 + split * 0.42);
        plate.position.y = depth * split;
        plate.position.x = depth * split * 0.12;
        plate.rotation.y = depth * split * 0.045;
        const highlight = mode === "decomposition" && activeRef.current === i ? 1.08 : 1;
        plate.scale.setScalar(highlight);
      });
      rig.rotation.y = -0.38 + p * 0.35;
      rig.rotation.x = -0.18 + p * 0.15;
      camera.position.z = mode === "hero" ? 9.2 - p * 1.2 : 12.3 - p * 0.6; camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
      element.classList.add("model-ready");
    };
    const queueDraw = () => {
      if (visible && !document.hidden && !frame) frame = requestAnimationFrame(draw);
    };
    const stop = () => { cancelAnimationFrame(frame); frame = 0; };
    redraw.current = queueDraw;
    const stage = element.parentElement!;
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) queueDraw(); else stop();
    });
    observer.observe(element);
    const resize = new ResizeObserver(([entry]) => {
      ({ width, height } = entry.contentRect);
      if (width && height) queueDraw();
    });
    resize.observe(element);
    const contextLost = (event: Event) => {
      event.preventDefault();
      stop();
      element.classList.remove("model-ready");
    };
    stage.addEventListener("instrument-change", queueDraw);
    document.addEventListener("visibilitychange", queueDraw);
    reduced.addEventListener("change", queueDraw);
    renderer.domElement.addEventListener("webglcontextlost", contextLost);
    renderer.domElement.addEventListener("webglcontextrestored", queueDraw);
    return () => {
      stop(); observer.disconnect(); resize.disconnect();
      redraw.current = null;
      stage.removeEventListener("instrument-change", queueDraw);
      document.removeEventListener("visibilitychange", queueDraw);
      reduced.removeEventListener("change", queueDraw);
      renderer.domElement.removeEventListener("webglcontextlost", contextLost);
      renderer.domElement.removeEventListener("webglcontextrestored", queueDraw);
      geometry.dispose(); plane.dispose(); bezel.dispose(); textures.forEach(texture => texture.dispose()); materials.forEach(material => material.dispose());
      edgeGeometry.dispose();
      plates.forEach(plate => (plate.userData.screwGeometry as THREE.BufferGeometry).dispose());
      renderer.dispose(); renderer.domElement.remove(); element.classList.remove("model-ready");
    };
  }, [symbol, mint, mode, progress]);
  return <div ref={host} className={`instrument-webgl instrument-webgl-${mode}`} role="img" aria-label={mode === "hero" ? `Layered 3D instrument for ${symbol}` : `Exploded 3D view of the six reviewed layers of ${symbol}`}/>;
}
