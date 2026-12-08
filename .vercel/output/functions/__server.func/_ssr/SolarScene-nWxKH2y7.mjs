import { i as __toESM } from "../_runtime.mjs";
import { a as useThree, i as useFrame, l as require_jsx_runtime, n as OrbitControls, o as Object3D, r as Canvas, t as Stars, u as require_react } from "../_libs/@react-three/drei+[...].mjs";
import { i as useHermes } from "./routes-BgmUIH9b.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/SolarScene-nWxKH2y7.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var BODIES = [
	{
		id: "core",
		name: "Helios",
		role: "SOUL",
		orbit: 0,
		radius: 1.05,
		speed: .15,
		phase: 0,
		amber: true
	},
	{
		id: "memory",
		name: "Mneme",
		role: "MEMORY",
		orbit: 3.1,
		radius: .32,
		speed: .22,
		phase: .4
	},
	{
		id: "skills",
		name: "Techne",
		role: "SKILLS",
		orbit: 4.7,
		radius: .4,
		speed: .16,
		phase: 1.3
	},
	{
		id: "tools",
		name: "Ergon",
		role: "TOOLS",
		orbit: 6.4,
		radius: .34,
		speed: .13,
		phase: 2.2
	},
	{
		id: "routines",
		name: "Chronos",
		role: "ROUTINES",
		orbit: 8.1,
		radius: .3,
		speed: .11,
		phase: 3.4
	},
	{
		id: "approvals",
		name: "Aegis",
		role: "VAULT",
		orbit: 10.1,
		radius: .55,
		speed: .08,
		phase: 4.2,
		rings: true,
		amber: true
	},
	{
		id: "gateway",
		name: "Iris",
		role: "GATEWAY",
		orbit: 12.2,
		radius: .38,
		speed: .07,
		phase: 5.1
	},
	{
		id: "learning",
		name: "Noesis",
		role: "LOOP",
		orbit: 14.2,
		radius: .36,
		speed: .055,
		phase: .9
	},
	{
		id: "agents",
		name: "Pleiades",
		role: "CREW",
		orbit: 16.2,
		radius: .42,
		speed: .045,
		phase: 2.8
	}
];
var CYAN = "#5ee7ff";
var AMBER = "#e8b15a";
function Planet({ body, selected, moons, onSelect }) {
	const ref = (0, import_react.useRef)(null);
	const angle = (0, import_react.useRef)(body.phase);
	const color = body.amber ? AMBER : CYAN;
	useFrame((_, delta) => {
		const dt = Math.min(delta, .12);
		if (!ref.current) return;
		if (body.orbit === 0) {
			ref.current.rotation.y += dt * .15;
			return;
		}
		angle.current += body.speed * dt;
		ref.current.position.set(Math.cos(angle.current) * body.orbit, Math.sin(angle.current * 2) * .08, Math.sin(angle.current) * body.orbit);
		ref.current.rotation.y += dt * .4;
	});
	const moonAngles = (0, import_react.useMemo)(() => Array.from({ length: moons }, (_, i) => i / Math.max(moons, 1) * Math.PI * 2), [moons]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("group", {
		ref,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("mesh", {
				onClick: (e) => {
					e.stopPropagation();
					onSelect(body.id);
				},
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("sphereGeometry", { args: [
					body.radius,
					body.orbit === 0 ? 48 : 28,
					28
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("meshStandardMaterial", {
					color,
					emissive: color,
					emissiveIntensity: selected ? 1.15 : body.orbit === 0 ? 1.8 : .55,
					metalness: .35,
					roughness: .2,
					transparent: true,
					opacity: body.orbit === 0 ? 1 : .82
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("mesh", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("sphereGeometry", { args: [
				body.radius * 1.12,
				18,
				18
			] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("meshBasicMaterial", {
				color,
				wireframe: true,
				transparent: true,
				opacity: selected ? .75 : .32
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("mesh", {
				visible: false,
				onClick: (e) => {
					e.stopPropagation();
					onSelect(body.id);
				},
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("sphereGeometry", { args: [
					Math.max(body.radius * 1.9, .6),
					10,
					10
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("meshBasicMaterial", {})]
			}),
			body.rings && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("mesh", {
				rotation: [
					1.15,
					.2,
					.4
				],
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ringGeometry", { args: [
					body.radius * 1.45,
					body.radius * 2.25,
					80
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("meshBasicMaterial", {
					color: AMBER,
					side: 2,
					transparent: true,
					opacity: .72
				})]
			}),
			moonAngles.map((a, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("mesh", {
				position: [
					Math.cos(a) * (body.radius + .55),
					.12,
					Math.sin(a) * (body.radius + .55)
				],
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("sphereGeometry", { args: [
					.06,
					8,
					8
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("meshBasicMaterial", { color: CYAN })]
			}, a))
		]
	});
}
function Holodeck() {
	const spokes = 18;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("group", { children: [
		Array.from({ length: 9 }, (_, i) => {
			const r = 2.4 + i * 1.85;
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("mesh", {
				rotation: [
					Math.PI / 2,
					0,
					0
				],
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ringGeometry", { args: [
					r,
					r + .012,
					140
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("meshBasicMaterial", {
					color: CYAN,
					transparent: true,
					opacity: i % 3 === 0 ? .28 : .12,
					side: 2
				})]
			}, r);
		}),
		Array.from({ length: spokes }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("mesh", {
			rotation: [
				0,
				i / spokes * Math.PI,
				0
			],
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("boxGeometry", { args: [
				.01,
				.01,
				36
			] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("meshBasicMaterial", {
				color: CYAN,
				transparent: true,
				opacity: .12
			})]
		}, i)),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("mesh", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("sphereGeometry", { args: [
			18.2,
			28,
			18
		] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("meshBasicMaterial", {
			color: CYAN,
			wireframe: true,
			transparent: true,
			opacity: .045
		})] })
	] });
}
function ScanRing() {
	const ref = (0, import_react.useRef)(null);
	useFrame((_, delta) => {
		if (ref.current) ref.current.rotation.y += Math.min(delta, .12) * .55;
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("group", {
		ref,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("mesh", {
			rotation: [
				1.15,
				.15,
				.35
			],
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("torusGeometry", { args: [
				1.85,
				.014,
				12,
				96
			] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("meshBasicMaterial", { color: AMBER })]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("mesh", {
			rotation: [
				.4,
				.8,
				.2
			],
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("torusGeometry", { args: [
				2.35,
				.008,
				8,
				80
			] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("meshBasicMaterial", {
				color: CYAN,
				transparent: true,
				opacity: .7
			})]
		})]
	});
}
function Orbits() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: BODIES.filter((b) => b.orbit > 0).map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("mesh", {
		rotation: [
			Math.PI / 2,
			0,
			0
		],
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ringGeometry", { args: [
			b.orbit - .01,
			b.orbit + .01,
			160
		] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("meshBasicMaterial", {
			color: CYAN,
			transparent: true,
			opacity: .3,
			side: 2
		})]
	}, b.id)) });
}
function Belt() {
	const mesh = (0, import_react.useRef)(null);
	const built = (0, import_react.useRef)(false);
	const pivot = (0, import_react.useRef)(null);
	useFrame((_, delta) => {
		const dt = Math.min(delta, .12);
		if (mesh.current && !built.current) {
			const dummy = new Object3D();
			for (let i = 0; i < 90; i++) {
				const a = i / 90 * Math.PI * 2;
				const r = 9.05 + i % 7 * .06;
				dummy.position.set(Math.cos(a) * r, (i % 5 - 2) * .05, Math.sin(a) * r);
				dummy.scale.setScalar(.03 + i % 4 * .012);
				dummy.updateMatrix();
				mesh.current.setMatrixAt(i, dummy.matrix);
			}
			mesh.current.instanceMatrix.needsUpdate = true;
			built.current = true;
		}
		if (pivot.current) pivot.current.rotation.y += dt * .03;
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("group", {
		ref: pivot,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("instancedMesh", {
			ref: mesh,
			args: [
				void 0,
				void 0,
				90
			],
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("boxGeometry", { args: [
				1,
				1,
				1
			] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("meshBasicMaterial", { color: CYAN })]
		})
	});
}
function Frame({ controlsRef }) {
	const { camera, size } = useThree();
	(0, import_react.useLayoutEffect)(() => {
		const persp = camera;
		const narrow = size.width < 800;
		persp.fov = narrow ? 58 : 38;
		persp.position.set(0, narrow ? 20 : 16, narrow ? 24 : 30);
		persp.near = .1;
		persp.far = 280;
		persp.updateProjectionMatrix();
		const controls = controlsRef.current;
		if (!controls) return;
		controls.target.set(0, .2, 0);
		controls.update();
	}, [
		camera,
		controlsRef,
		size.width,
		size.height
	]);
	return null;
}
function Scene() {
	const selected = useHermes((s) => s.selected);
	const skills = useHermes((s) => s.skills.length);
	const select = useHermes((s) => s.select);
	const controlsRef = (0, import_react.useRef)(null);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("color", {
			attach: "background",
			args: ["#05070b"]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ambientLight", { intensity: .22 }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("pointLight", {
			position: [
				0,
				0,
				0
			],
			intensity: 46,
			distance: 34,
			color: AMBER
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("pointLight", {
			position: [
				10,
				7,
				6
			],
			intensity: 10,
			color: CYAN
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stars, {
			radius: 90,
			depth: 40,
			count: 400,
			factor: 3,
			fade: true,
			speed: 0
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Holodeck, {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScanRing, {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Orbits, {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Belt, {}),
		BODIES.map((body) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Planet, {
			body,
			selected: selected === body.id,
			moons: body.id === "skills" ? Math.min(6, Math.max(skills, 1)) : body.id === "agents" ? 4 : 0,
			onSelect: select
		}, body.id)),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(OrbitControls, {
			ref: controlsRef,
			target: [
				0,
				.2,
				0
			],
			enablePan: false,
			minDistance: 6,
			maxDistance: 48,
			maxPolarAngle: Math.PI / 1.7,
			minPolarAngle: .35,
			enableDamping: true,
			dampingFactor: .08,
			autoRotate: selected == null,
			autoRotateSpeed: .22
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Frame, { controlsRef })
	] });
}
function Pace() {
	const invalidate = useThree((s) => s.invalidate);
	(0, import_react.useEffect)(() => {
		const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		invalidate();
		if (reduced) return;
		const id = window.setInterval(() => invalidate(), 120);
		return () => window.clearInterval(id);
	}, [invalidate]);
	return null;
}
function SolarScene() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Canvas, {
		frameloop: "demand",
		camera: {
			position: [
				0,
				16,
				30
			],
			fov: 38,
			near: .1,
			far: 280
		},
		dpr: 1,
		gl: {
			antialias: false,
			alpha: false,
			powerPreference: "low-power"
		},
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pace, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scene, {})]
	});
}
//#endregion
export { SolarScene };
