// 3D-Hintergrund der Startseite: schwebende Glasformen im Portfolio-Blau.
// Angelehnt an "Glass abstract" und "KODE Immersive" (supahero.io).
// Läuft komplett lokal, ohne externe Dienste.
import {
	WebGLRenderer, Scene, PerspectiveCamera, Color, Fog, Group, Mesh, Points,
	MeshPhysicalMaterial, MeshStandardMaterial, PointsMaterial, BufferGeometry, Float32BufferAttribute,
	TorusKnotGeometry, IcosahedronGeometry, TorusGeometry, SphereGeometry, CapsuleGeometry, OctahedronGeometry,
	PointLight, AmbientLight, PlaneGeometry, MeshBasicMaterial, CanvasTexture, PMREMGenerator, ACESFilmicToneMapping, SRGBColorSpace, MathUtils
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

(function () {
	var host = document.getElementById('bg');
	if (!host) return;

	var canvas = document.createElement('canvas');
	canvas.className = 'hero3d';
	canvas.setAttribute('aria-hidden', 'true');

	var renderer;
	try {
		renderer = new WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
	} catch (e) { return; } // Kein WebGL: CSS-Hintergrund bleibt stehen
	host.appendChild(canvas);
	document.body.classList.add('has-3d');

	var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	var mobile = window.innerWidth < 737;

	var maxDpr = mobile ? 1.5 : 1.25;
	renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
	// Glas-Brechung in halber Auflösung berechnen: kaum sichtbar, deutlich schneller
	renderer.transmissionResolutionScale = 0.5;
	renderer.outputColorSpace = SRGBColorSpace;
	renderer.toneMapping = ACESFilmicToneMapping;
	renderer.toneMappingExposure = 1.05;

	var scene = new Scene();
	scene.background = new Color('#0b0b10');
	scene.fog = new Fog('#0b0b10', 9, 26);

	var pmrem = new PMREMGenerator(renderer);
	scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

	var camera = new PerspectiveCamera(42, 1, 0.1, 100);
	camera.position.set(0, 0, 12);

	// Licht: Blau und Violett wie im Portfolio
	scene.add(new AmbientLight('#ffffff', 0.25));
	var l1 = new PointLight('#3c36d4', 120, 30); l1.position.set(-6, 4, 4); scene.add(l1);
	var l2 = new PointLight('#8f8bff', 80, 30); l2.position.set(6, -3, 5); scene.add(l2);
	var l3 = new PointLight('#ffffff', 12, 30); l3.position.set(0, 6, 8); scene.add(l3);

	// Blaue Kerne, damit das Glas etwas zum Brechen hat
	var glow = new MeshStandardMaterial({ color: '#3c36d4', emissive: '#3c36d4', emissiveIntensity: 1.2, roughness: 0.4 });
	var glowSoft = new MeshStandardMaterial({ color: '#8f8bff', emissive: '#5a54f0', emissiveIntensity: 0.8, roughness: 0.3 });

	var glass = new MeshPhysicalMaterial({
		color: '#b8b5ff', metalness: 0, roughness: 0.12, transmission: 1, thickness: 0.9, ior: 1.35,
		clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 2.2, attenuationColor: new Color('#5a54f0'), attenuationDistance: 1.6,
		emissive: '#2a25a0', emissiveIntensity: 0.18
	});

	// Leuchtender Farbverlauf im Hintergrund (Aurora), den das Glas bricht
	var gc = document.createElement('canvas'); gc.width = gc.height = 512;
	var gx = gc.getContext('2d');
	[[160, 200, '#3c36d4'], [360, 300, '#6d68ff'], [260, 380, '#1e1a8a']].forEach(function (b) {
		var g = gx.createRadialGradient(b[0], b[1], 0, b[0], b[1], 260);
		g.addColorStop(0, b[2]); g.addColorStop(1, 'rgba(0,0,0,0)');
		gx.fillStyle = g; gx.fillRect(0, 0, 512, 512);
	});
	var aurora = new Mesh(new PlaneGeometry(60, 34), new MeshBasicMaterial({ map: new CanvasTexture(gc), transparent: true, opacity: 0.38, fog: false, depthWrite: false }));
	aurora.position.z = -16;
	scene.add(aurora);

	// Auf dem Handy: leichteres Glas ohne Transmission (schneller, zuverlässiger)
	if (mobile) {
		glass = new MeshPhysicalMaterial({
			color: '#5a54f0', metalness: 0.1, roughness: 0.15, envMapIntensity: 2, transparent: true, opacity: 0.85, emissive: '#2a25a0', emissiveIntensity: 0.35
		});
	}
	var cheapGlass = new MeshPhysicalMaterial({
		color: '#5a54f0', metalness: 0.1, roughness: 0.15, envMapIntensity: 2, transparent: true, opacity: 0.85, emissive: '#2a25a0', emissiveIntensity: 0.35
	});
	var seg = mobile ? 0.6 : 1;
	var items = [
		// Geometrie, Material, Position, Größe
		[new TorusKnotGeometry(1, 0.34, Math.round(128 * seg), Math.round(16 * seg)), glass, [-6.4, 2.6, -1.5], 0.8],
		[new IcosahedronGeometry(1.25, 0), glass, [6.9, 2.9, -2.5], 0.75],
		[new TorusGeometry(1.1, 0.38, Math.round(20 * seg), Math.round(64 * seg)), glass, [6.2, -2.9, -0.5], 0.8],
		[new CapsuleGeometry(0.55, 1.4, 6, 16), 'cheap', [-6.0, -3.0, 0], 0.75],
		[new OctahedronGeometry(0.9, 0), 'cheap', [-2.2, 5.6, -5], 0.8],
		[new SphereGeometry(0.9, 24, 16), glow, [-8.6, -0.4, -6], 0.9],
		[new SphereGeometry(0.7, 24, 16), glowSoft, [8.8, 0.2, -5], 1],
		[new SphereGeometry(0.45, 20, 12), glow, [3.6, 5.2, -4], 1],
		[new SphereGeometry(0.35, 20, 12), glowSoft, [-3.8, -5.0, -3], 1]
	];

	var group = new Group();
	scene.add(group);
	var meshes = items.map(function (it, i) {
		var m = new Mesh(it[0], it[1] === 'cheap' ? cheapGlass : it[1]);
		// Hochformat: Formen nach oben und unten statt an die Seiten
		if (mobile) m.position.set(it[2][0] * 0.5, it[2][1] * 1.9, it[2][2]);
		else m.position.set(it[2][0], it[2][1], it[2][2]);
		m.scale.setScalar(it[3]);
		m.userData = {
			base: m.position.clone(),
			speed: 0.25 + (i % 4) * 0.08,
			phase: i * 1.7,
			rot: [0.12 + (i % 3) * 0.05, 0.18 - (i % 2) * 0.07]
		};
		group.add(m);
		return m;
	});

	// Feine Partikel für Tiefe (wie bei KODE)
	var count = mobile ? 350 : 900;
	var pos = new Float32Array(count * 3);
	for (var i = 0; i < count; i++) {
		pos[i * 3] = MathUtils.randFloatSpread(34);
		pos[i * 3 + 1] = MathUtils.randFloatSpread(20);
		pos[i * 3 + 2] = MathUtils.randFloat(-18, 4);
	}
	var pg = new BufferGeometry();
	pg.setAttribute('position', new Float32BufferAttribute(pos, 3));
	var dust = new Points(pg, new PointsMaterial({ color: '#b9b6ff', size: 0.035, transparent: true, opacity: 0.7, depthWrite: false }));
	scene.add(dust);

	// Auf schmalen Bildschirmen Formen enger an den Rand setzen
	function layout() {
		var w = window.innerWidth, h = window.innerHeight;
		renderer.setSize(w, h, false);
		camera.aspect = w / h;
		camera.position.z = w / h < 0.8 ? 16 : 12;
		camera.updateProjectionMatrix();
	}
	layout();
	window.addEventListener('resize', layout);

	// Maus/Neigung bewegt die Szene leicht
	var target = { x: 0, y: 0 }, cur = { x: 0, y: 0 };
	window.addEventListener('pointermove', function (e) {
		target.x = (e.clientX / window.innerWidth - 0.5) * 2;
		target.y = (e.clientY / window.innerHeight - 0.5) * 2;
	}, { passive: true });

	var t0 = performance.now(), running = true, paused = false, rafId = 0;
	function loop() { if (!rafId) rafId = requestAnimationFrame(frame); }
	document.addEventListener('visibilitychange', function () {
		running = !document.hidden;
		if (running && !reduce) loop();
	});

	// Pop-up offen: Hintergrund ist ohnehin unscharf, also Animation anhalten
	new MutationObserver(function () {
		var open = document.body.classList.contains('is-article-visible');
		if (open !== paused) { paused = open; if (!paused && !reduce) loop(); }
	}).observe(document.body, { attributes: true, attributeFilter: ['class'] });

	// Automatische Qualitätsanpassung für langsame Geräte
	var level = 0, frames = 0, sampleStart = 0, interval = 0, lastDraw = 0;
	function adapt(fps) {
		if (fps >= 45 || level >= 3) return;
		level++;
		if (level === 1) { // Glas-Brechung in noch geringerer Auflösung (Glas bleibt Glas)
			renderer.transmissionResolutionScale = 0.33;
		} else if (level === 2) { // niedrigere Auflösung
			renderer.setPixelRatio(1); layout();
		} else { // nur noch 30 Bilder pro Sekunde
			interval = 1000 / 30;
		}
	}

	function frame(now) {
		rafId = 0;
		if (!running || paused) return;
		if (!reduce) loop();
		if (interval && now - lastDraw < interval) return;
		lastDraw = now;

		// Messung: nach 1 s Anlaufzeit jeweils 1,5 s Bildrate prüfen
		if (level < 3 && now - t0 > 1000) {
			if (!sampleStart) { sampleStart = now; frames = 0; }
			frames++;
			if (now - sampleStart > 1500) { adapt(frames / ((now - sampleStart) / 1000)); sampleStart = 0; }
		}

		var t = (now - t0) / 1000;
		cur.x += (target.x - cur.x) * 0.04;
		cur.y += (target.y - cur.y) * 0.04;

		meshes.forEach(function (m) {
			var d = m.userData;
			m.position.y = d.base.y + Math.sin(t * d.speed + d.phase) * 0.35;
			m.position.x = d.base.x + Math.cos(t * d.speed * 0.7 + d.phase) * 0.2;
			m.rotation.x = t * d.rot[0];
			m.rotation.y = t * d.rot[1];
		});
		dust.rotation.y = t * 0.012;
		group.rotation.y = cur.x * 0.12;
		group.rotation.x = cur.y * 0.08;
		camera.position.x = cur.x * 0.6;
		camera.position.y = -cur.y * 0.4;
		camera.lookAt(0, 0, -2);

		renderer.render(scene, camera);
	}
	if (reduce) frame(performance.now()); else loop();
})();
