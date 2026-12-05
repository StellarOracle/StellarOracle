import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const mount = document.getElementById('canvas-stage');
if (mount) {
  const isSoftwareGl = (() => {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  })();

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#050711');
  scene.fog = new THREE.FogExp2('#050711', 0.045);

  const camera = new THREE.PerspectiveCamera(
    48,
    window.innerWidth / window.innerHeight,
    0.1,
    120
  );
  camera.position.set(0, 1.35, 8.2);

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    powerPreference: 'high-performance',
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  mount.appendChild(renderer.domElement);

  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
  pmremGenerator.dispose();

  // Warm / cool lighting rig
  const keyLight = new THREE.DirectionalLight('#e0f2fe', 2.4);
  keyLight.position.set(5, 7, 6);
  keyLight.castShadow = !isSoftwareGl;
  scene.add(keyLight);

  const hemiLight = new THREE.HemisphereLight('#38bdf8', '#1e1b4b', 1.0);
  scene.add(hemiLight);

  const rimLight = new THREE.PointLight('#00e5ff', 6.5, 22);
  rimLight.position.set(-4.5, -2, 3.5);
  scene.add(rimLight);

  const indigoLight = new THREE.PointLight('#6366f1', 5.5, 20);
  indigoLight.position.set(4.5, 2.5, -3);
  scene.add(indigoLight);

  // Composite Multi-Part Stellar Oracle Core Group
  const oracleGroup = new THREE.Group();
  oracleGroup.position.set(0, 0.35, 0);
  scene.add(oracleGroup);

  // 1. Optical crystal icosahedron shell
  const crystalGeo = new THREE.IcosahedronGeometry(1.18, 0);
  const crystalMat = new THREE.MeshPhysicalMaterial({
    color: '#0ea5e9',
    metalness: 0.08,
    roughness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    iridescence: 1.0,
    iridescenceIOR: 1.4,
    transmission: isSoftwareGl ? 0 : 0.85,
    transparent: true,
    opacity: isSoftwareGl ? 0.52 : 1.0,
    ior: 1.75,
    thickness: 1.4,
    attenuationColor: new THREE.Color('#00e5ff'),
    attenuationDistance: 1.8,
  });
  const crystalMesh = new THREE.Mesh(crystalGeo, crystalMat);
  oracleGroup.add(crystalMesh);

  // 2. Wireframe geodesic cage
  const cageGeo = new THREE.IcosahedronGeometry(1.27, 0);
  const cageMat = new THREE.MeshBasicMaterial({
    color: '#00e5ff',
    wireframe: true,
    transparent: true,
    opacity: 0.42,
  });
  const cageMesh = new THREE.Mesh(cageGeo, cageMat);
  oracleGroup.add(cageMesh);

  // 3. Glowing inner octahedron core
  const innerGeo = new THREE.OctahedronGeometry(0.56, 0);
  const innerMat = new THREE.MeshStandardMaterial({
    color: '#e0f2fe',
    emissive: '#00e5ff',
    emissiveIntensity: 1.8,
    roughness: 0.2,
    metalness: 0.3,
  });
  const innerMesh = new THREE.Mesh(innerGeo, innerMat);
  oracleGroup.add(innerMesh);

  // 4-6. Brushed metal gimbal rings (varied roughness & metalness)
  const ring1Geo = new THREE.TorusGeometry(1.85, 0.045, 20, 96);
  const ring1Mat = new THREE.MeshStandardMaterial({
    color: '#cbd5e1',
    metalness: 0.94,
    roughness: 0.16,
  });
  const ring1 = new THREE.Mesh(ring1Geo, ring1Mat);
  ring1.rotation.set(0.55, 0.25, 0);
  oracleGroup.add(ring1);

  const ring2Geo = new THREE.TorusGeometry(2.22, 0.036, 18, 96);
  const ring2Mat = new THREE.MeshStandardMaterial({
    color: '#6366f1',
    metalness: 0.88,
    roughness: 0.28,
  });
  const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
  ring2.rotation.set(-0.72, 0.6, 0.3);
  oracleGroup.add(ring2);

  const ring3Geo = new THREE.TorusGeometry(2.62, 0.025, 16, 108);
  const ring3Mat = new THREE.MeshStandardMaterial({
    color: '#00e5ff',
    emissive: '#0891b2',
    emissiveIntensity: 0.55,
    metalness: 0.72,
    roughness: 0.34,
  });
  const ring3 = new THREE.Mesh(ring3Geo, ring3Mat);
  ring3.rotation.set(1.1, -0.4, 0.5);
  oracleGroup.add(ring3);

  // 7. Instanced orbiting crystal satellites
  const satCount = 8;
  const satGeo = new THREE.OctahedronGeometry(0.11, 0);
  const satMat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    emissive: '#38bdf8',
    emissiveIntensity: 1.4,
    metalness: 0.4,
    roughness: 0.2,
  });
  const satMesh = new THREE.InstancedMesh(satGeo, satMat, satCount);
  satMesh.frustumCulled = false;
  oracleGroup.add(satMesh);

  // 8. Instanced 3D Starfield
  const starCount = 280;
  const starGeo = new THREE.OctahedronGeometry(0.045, 0);
  const starMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const starMesh = new THREE.InstancedMesh(starGeo, starMat, starCount);
  const _dummy = new THREE.Object3D();
  const _color = new THREE.Color();
  const palette = ['#e0f2fe', '#00e5ff', '#818cf8', '#c7d2fe'];

  for (let i = 0; i < starCount; i++) {
    const radius = 10 + Math.random() * 24;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    _dummy.position.set(
      radius * Math.sin(phi) * Math.cos(theta),
      radius * Math.sin(phi) * Math.sin(theta) * 0.65 + 1.5,
      radius * Math.cos(phi) - 4
    );
    const scale = 0.5 + Math.random() * 1.4;
    _dummy.scale.setScalar(scale);
    _dummy.updateMatrix();
    starMesh.setMatrixAt(i, _dummy.matrix);
    _color.set(palette[i % palette.length]);
    starMesh.setColorAt(i, _color);
  }
  starMesh.instanceMatrix.needsUpdate = true;
  if (starMesh.instanceColor) starMesh.instanceColor.needsUpdate = true;
  starMesh.computeBoundingSphere();
  scene.add(starMesh);

  // Perspective cyber grid floor
  const grid = new THREE.GridHelper(48, 48, '#00e5ff', '#1e293b');
  grid.position.y = -3.1;
  grid.material.transparent = true;
  grid.material.opacity = 0.26;
  scene.add(grid);

  // OrbitControls (active during 3D Showcase Mode)
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.06;
  controls.enablePan = false;
  controls.minDistance = 4.2;
  controls.maxDistance = 15;
  controls.target.set(0, 0.35, 0);
  controls.enabled = false;

  let showcaseMode = false;
  let pointerX = 0;
  let pointerY = 0;

  window.addEventListener('pointermove', (e) => {
    pointerX = (e.clientX / window.innerWidth) * 2 - 1;
    pointerY = (e.clientY / window.innerHeight) * 2 - 1;
  });

  window.addEventListener('oracle:mode', (e) => {
    showcaseMode = Boolean(e.detail?.showcase);
    controls.enabled = showcaseMode;
    if (!showcaseMode) {
      controls.target.set(0, 0.35, 0);
    }
  });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  const clock = new THREE.Clock();
  let frameId = 0;

  function afterDraw(cb) {
    const gl = renderer.getContext();
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        frameId = window.setTimeout(poll, 5);
      } else {
        gl.deleteSync(sync);
        frameId = window.setTimeout(cb, 80);
      }
    };
    frameId = window.setTimeout(poll, 5);
  }

  function tick() {
    const delta = Math.min(clock.getDelta(), 0.1);
    const elapsed = clock.getElapsedTime();

    // Animate composite Stellar Oracle core
    crystalMesh.rotation.y += delta * 0.28;
    crystalMesh.rotation.x += delta * 0.14;
    cageMesh.rotation.y -= delta * 0.22;
    cageMesh.rotation.z += delta * 0.12;
    innerMesh.rotation.y -= delta * 0.65;
    innerMesh.rotation.x += delta * 0.45;

    ring1.rotation.z += delta * 0.35;
    ring2.rotation.x += delta * 0.28;
    ring3.rotation.y -= delta * 0.42;

    for (let i = 0; i < satCount; i++) {
      const angle = elapsed * 0.75 + (i * Math.PI * 2) / satCount;
      const r = 2.62;
      _dummy.position.set(
        Math.cos(angle) * r,
        Math.sin(angle * 2) * 0.42,
        Math.sin(angle) * r
      );
      _dummy.rotation.set(elapsed + i, elapsed * 1.3, 0);
      _dummy.scale.setScalar(1);
      _dummy.updateMatrix();
      satMesh.setMatrixAt(i, _dummy.matrix);
    }
    satMesh.instanceMatrix.needsUpdate = true;

    starMesh.rotation.y += delta * 0.015;

    if (showcaseMode) {
      oracleGroup.position.x = THREE.MathUtils.damp(oracleGroup.position.x, 0, 5, delta);
      oracleGroup.position.y = THREE.MathUtils.damp(
        oracleGroup.position.y,
        0.35 + Math.sin(elapsed * 1.4) * 0.12,
        5,
        delta
      );
      controls.update();
    } else {
      // Subtle ambient position + mouse parallax behind README
      const targetX = pointerX * 0.45;
      const targetY = 0.35 + Math.sin(elapsed * 1.2) * 0.1 + -pointerY * 0.3;
      oracleGroup.position.x = THREE.MathUtils.damp(oracleGroup.position.x, targetX, 3.5, delta);
      oracleGroup.position.y = THREE.MathUtils.damp(oracleGroup.position.y, targetY, 3.5, delta);
      camera.position.x = THREE.MathUtils.damp(camera.position.x, pointerX * 0.55, 3, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, 1.35 - pointerY * 0.35, 3, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, 8.2, 3, delta);
      camera.lookAt(0, 0.35, 0);
    }

    renderer.render(scene, camera);

    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }
  }

  tick();

  window.addEventListener('beforeunload', () => {
    cancelAnimationFrame(frameId);
    clearTimeout(frameId);
    renderer.dispose();
  });
}
