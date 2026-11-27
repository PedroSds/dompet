const button = document.querySelector('.hero-bone-cta');

async function renderBone() {
  const THREE = await import('https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.min.js');
  const outline = new THREE.Shape();
  outline.moveTo(-1.4, .32);
  outline.bezierCurveTo(-1.65, .35, -1.66, .68, -1.98, .68);
  outline.bezierCurveTo(-2.4, .68, -2.55, .17, -2.2, 0);
  outline.bezierCurveTo(-2.55, -.17, -2.4, -.68, -1.98, -.68);
  outline.bezierCurveTo(-1.66, -.68, -1.65, -.35, -1.4, -.32);
  outline.lineTo(1.4, -.32);
  outline.bezierCurveTo(1.65, -.35, 1.66, -.68, 1.98, -.68);
  outline.bezierCurveTo(2.4, -.68, 2.55, -.17, 2.2, 0);
  outline.bezierCurveTo(2.55, .17, 2.4, .68, 1.98, .68);
  outline.bezierCurveTo(1.66, .68, 1.65, .35, 1.4, .32);
  outline.closePath();

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-2.6, 2.6, .85, -.85, .1, 20);
  camera.position.z = 6;
  const geometry = new THREE.ExtrudeGeometry(outline, {
    depth: .12, bevelThickness: .055, bevelSize: .065,
    bevelSegments: 4, curveSegments: 16
  });
  geometry.translate(0, 0, -.06);
  const color = getComputedStyle(button).getPropertyValue('--color-magenta').trim();
  const face = new THREE.MeshBasicMaterial({ color });
  const edges = new THREE.MeshStandardMaterial({ color, roughness: .48 });
  const bone = new THREE.Mesh(geometry, [face, edges]);
  bone.rotation.x = -.13;
  scene.add(bone, new THREE.HemisphereLight(0xffffff, 0x432236, 1.5));
  const light = new THREE.DirectionalLight(0xffffff, 1.2);
  light.position.set(-3, 5, 4);
  scene.add(light);

  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.domElement.setAttribute('aria-hidden', 'true');
  function draw() {
    const { clientWidth, clientHeight } = button;
    if (!clientWidth || !clientHeight) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(clientWidth, clientHeight, false);
    renderer.render(scene, camera);
  }
  draw();
  button.prepend(renderer.domElement);
  button.classList.add('has-bone');
  new ResizeObserver(draw).observe(button);
  renderer.domElement.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    button.classList.remove('has-bone');
  });
  renderer.domElement.addEventListener('webglcontextrestored', () => {
    draw();
    button.classList.add('has-bone');
  });
}

if (button) renderBone().catch(() => {
  // O botão em HTML continua disponível sem WebGL ou conexão.
});
