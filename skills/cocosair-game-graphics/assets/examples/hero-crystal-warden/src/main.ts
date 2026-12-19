/**
 * Crystal Warden — teaching asset for subject scale, backdrop depth and
 * the lighting recipe (../../references/lighting.md).
 *
 * The scene is deliberately small: one hero whose three form layers must
 * read at gameplay distance, collectible/hazard scale references, and a
 * foreground/midground/background value ladder separated by linear fog.
 * Query switches used by the preview evidence:
 *   ?view=game|close
 *   ?bypass=shadow|texture|scale|depth
 *   ?light=recipe|flat   recipe = three-point rig from lighting.md
 *                        flat   = engine defaults only (one directional,
 *                                 untouched ambient) — the bypass frame
 * Calibration overrides (numbers, recipe rig only): ?key= ?sky= ?fill=
 * ?rim= ?point= ?pcf= ?shadowmode=csm|fixed — used to calibrate the
 * recipe values in lighting.md; not needed for normal viewing.
 */
import {
    Camera,
    Color,
    Component,
    DirectionalLight,
    ImageAsset,
    Layers,
    Material,
    MeshRenderer,
    Node,
    PointLight,
    RangedDirectionalLight,
    Scene,
    Texture2D,
    Vec3,
    Vec4,
    createAirApp,
    gfx,
    primitives,
    utils,
} from 'cocosair.js';

declare global {
    interface Window {
        __COCOSAIR_GAME_TEST_HOOKS__?: {
            ready: boolean;
            reset: (seed?: number) => void;
            step: (n?: number) => void;
            snapshot: () => Record<string, unknown>;
            readonly state: string;
        };
    }
}

const params = new URLSearchParams(location.search);
const view = params.get('view') === 'close' ? 'close' : 'game';
const bypass = params.get('bypass') ?? '';
const actorScale = bypass === 'scale' ? 0.45 : 1;
// Lighting rig: 'recipe' (default) is the three-point setup calibrated in
// lighting.md; 'flat' leaves every engine default untouched so the pair
// works as check/bypass for the whole rig at the same camera.
const lightMode = params.get('light') === 'flat' ? 'flat' : 'recipe';
function numParam(name: string, fallback: number): number {
    const raw = params.get(name);
    const value = raw === null ? NaN : Number(raw);
    return Number.isFinite(value) ? value : fallback;
}
// Recipe values (HDR lux scale; derivation + calibration in lighting.md).
const rig = {
    keyIlluminance: numParam('key', 65000),
    skyIllum: numParam('sky', 6000),
    fillIlluminance: numParam('fill', 12000),
    rimIlluminance: numParam('rim', 26000),
    pointFlux: numParam('point', 90),
    rimY: numParam('rimy', 2.3),
    rimScaleZ: numParam('rimsz', 3.2),
    shadowPcf: numParam('pcf', 2),
    shadowMode: params.get('shadowmode') === 'csm' ? 'csm' : 'fixed',
};

function rng(seed: number): () => number {
    let state = seed >>> 0;
    return () => {
        state = (state * 1664525 + 1013904223) >>> 0;
        return state / 4294967296;
    };
}

function canvasTexture(
    size: number,
    draw: (ctx: CanvasRenderingContext2D, size: number) => void,
): Texture2D {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    draw(canvas.getContext('2d')!, size);
    const texture = new Texture2D();
    texture.image = new ImageAsset(canvas);
    texture.setWrapMode(Texture2D.WrapMode.REPEAT, Texture2D.WrapMode.REPEAT);
    texture.setMipFilter(Texture2D.Filter.LINEAR);
    texture.setAnisotropy(8);
    return texture;
}

interface MaterialOptions {
    color: [number, number, number];
    roughness?: number;
    metallic?: number;
    emissive?: [number, number, number];
    emissiveScale?: number;
    texture?: Texture2D;
    tiling?: [number, number];
    fallbackColor?: [number, number, number];
}

function standardMaterial(options: MaterialOptions): Material {
    const textured = Boolean(options.texture) && bypass !== 'texture';
    const material = new Material();
    material.initialize({
        effectName: 'builtin-standard',
        defines: textured ? { USE_ALBEDO_MAP: true } : {},
    });
    const visibleColor = textured ? options.color : (options.fallbackColor ?? options.color);
    material.setProperty(
        'mainColor',
        new Color(visibleColor[0], visibleColor[1], visibleColor[2], 255),
    );
    material.setProperty('roughness', options.roughness ?? 0.85);
    material.setProperty('metallic', options.metallic ?? 0);
    material.setProperty('specularIntensity', 0.55);
    if (options.emissive) {
        material.setProperty(
            'emissive',
            new Color(options.emissive[0], options.emissive[1], options.emissive[2], 255),
        );
        const scale = options.emissiveScale ?? 1;
        material.setProperty('emissiveScale', new Vec3(scale, scale, scale));
    }
    if (textured && options.texture) {
        material.setProperty('mainTexture', options.texture);
        const [x, y] = options.tiling ?? [1, 1];
        material.setProperty('tilingOffset', new Vec4(x, y, 0, 0));
    }
    return material;
}

/**
 * Contact blob: radial-gradient alpha disc. builtin-unlit ships only an
 * opaque technique, so alpha blending is switched on through the material
 * `states` override (blend + depthWrite off). The disc darkens the ground
 * contact point where the shadow map texel is too coarse to ground feet;
 * it supplements the shadow map, it does not replace cast shadows.
 */
function contactBlobMaterial(strength: number): Material {
    const texture = canvasTexture(128, (ctx, size) => {
        const gradient = ctx.createRadialGradient(
            size / 2, size / 2, size * 0.08,
            size / 2, size / 2, size * 0.5,
        );
        gradient.addColorStop(0, 'rgba(4,10,12,0.85)');
        gradient.addColorStop(0.55, 'rgba(4,10,12,0.45)');
        gradient.addColorStop(1, 'rgba(4,10,12,0)');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, size, size);
    });
    texture.setWrapMode(Texture2D.WrapMode.CLAMP_TO_EDGE, Texture2D.WrapMode.CLAMP_TO_EDGE);
    const material = new Material();
    material.initialize({
        effectName: 'builtin-unlit',
        defines: { USE_TEXTURE: true },
        states: {
            blendState: {
                targets: [{
                    blend: true,
                    blendSrc: gfx.BlendFactor.SRC_ALPHA,
                    blendDst: gfx.BlendFactor.ONE_MINUS_SRC_ALPHA,
                }],
            },
            depthStencilState: { depthWrite: false },
        },
    });
    material.setProperty('mainTexture', texture);
    material.setProperty('mainColor', new Color(255, 255, 255, Math.round(255 * strength)));
    return material;
}

function mossTexture(): Texture2D {
    const random = rng(1207);
    return canvasTexture(512, (ctx, size) => {
        ctx.fillStyle = '#285f4b';
        ctx.fillRect(0, 0, size, size);
        const cell = size / 4;
        for (let x = 0; x < 4; x++) {
            for (let y = 0; y < 4; y++) {
                ctx.fillStyle = (x + y) % 2 ? 'rgba(18,64,48,0.34)' : 'rgba(74,132,91,0.25)';
                ctx.fillRect(x * cell, y * cell, cell, cell);
            }
        }
        for (let i = 0; i < 5200; i++) {
            ctx.fillStyle = random() < 0.52 ? 'rgba(10,42,32,0.34)' : 'rgba(139,199,145,0.20)';
            ctx.fillRect(random() * size, random() * size, 2 + random() * 3, 2 + random() * 6);
        }
        ctx.strokeStyle = 'rgba(8,34,27,0.42)';
        ctx.lineWidth = 4;
        for (let i = 0; i <= 4; i++) {
            ctx.beginPath();
            ctx.moveTo(i * cell, 0);
            ctx.lineTo(i * cell, size);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(0, i * cell);
            ctx.lineTo(size, i * cell);
            ctx.stroke();
        }
    });
}

function stoneTexture(): Texture2D {
    const random = rng(4411);
    return canvasTexture(256, (ctx, size) => {
        ctx.fillStyle = '#687786';
        ctx.fillRect(0, 0, size, size);
        for (let i = 0; i < 110; i++) {
            const value = 76 + Math.floor(random() * 62);
            ctx.fillStyle = `rgba(${value},${value + 12},${value + 25},0.34)`;
            ctx.beginPath();
            ctx.arc(random() * size, random() * size, 8 + random() * 34, 0, Math.PI * 2);
            ctx.fill();
        }
        for (let i = 0; i < 1100; i++) {
            ctx.fillStyle = random() < 0.5 ? 'rgba(28,39,50,0.38)' : 'rgba(205,220,232,0.28)';
            ctx.fillRect(random() * size, random() * size, 2, 2);
        }
    });
}

function clothTexture(): Texture2D {
    return canvasTexture(256, (ctx, size) => {
        ctx.fillStyle = '#315f73';
        ctx.fillRect(0, 0, size, size);
        for (let i = 0; i < size; i += 6) {
            ctx.fillStyle = i % 12 === 0 ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.12)';
            ctx.fillRect(i, 0, 2, size);
            ctx.fillRect(0, i, size, 2);
        }
        ctx.fillStyle = 'rgba(244,190,92,0.72)';
        ctx.fillRect(0, size - 22, size, 7);
        ctx.fillRect(0, 18, size, 4);
    });
}

function barkTexture(): Texture2D {
    const random = rng(9021);
    return canvasTexture(256, (ctx, size) => {
        ctx.fillStyle = '#5d4632';
        ctx.fillRect(0, 0, size, size);
        for (let x = 0; x < size; x += 9) {
            ctx.strokeStyle = random() < 0.5 ? 'rgba(35,22,14,0.55)' : 'rgba(145,108,72,0.42)';
            ctx.lineWidth = 2 + random() * 3;
            ctx.beginPath();
            ctx.moveTo(x + random() * 5, 0);
            ctx.bezierCurveTo(x - 8, size * 0.33, x + 10, size * 0.66, x + random() * 5, size);
            ctx.stroke();
        }
    });
}

function lathe(profile: Array<[number, number]>, segments: number, flat = false) {
    const positions: number[] = [];
    const normals: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];
    const point = (i: number, s: number): [number, number, number] => {
        const [radius, y] = profile[i];
        const angle = (s / segments) * Math.PI * 2;
        return [radius * Math.sin(angle), y, radius * Math.cos(angle)];
    };
    if (flat) {
        for (let i = 0; i < profile.length - 1; i++) {
            for (let s = 0; s < segments; s++) {
                const quad = [point(i, s), point(i + 1, s), point(i + 1, s + 1), point(i, s + 1)];
                const [ax, ay, az] = quad[0];
                const [bx, by, bz] = quad[1];
                const [cx, cy, cz] = quad[3];
                const ux = bx - ax;
                const uy = by - ay;
                const uz = bz - az;
                const vx = cx - ax;
                const vy = cy - ay;
                const vz = cz - az;
                let nx = uy * vz - uz * vy;
                let ny = uz * vx - ux * vz;
                let nz = ux * vy - uy * vx;
                const length = Math.hypot(nx, ny, nz) || 1;
                nx /= length;
                ny /= length;
                nz /= length;
                const base = positions.length / 3;
                for (const [x, y, z] of quad) {
                    positions.push(x, y, z);
                    normals.push(nx, ny, nz);
                    uvs.push(0.5 + x, 0.5 + z);
                }
                indices.push(base, base + 1, base + 3, base + 1, base + 2, base + 3);
            }
        }
    } else {
        for (let i = 0; i < profile.length; i++) {
            const [radius, y] = profile[i];
            const [prevRadius, prevY] = profile[Math.max(0, i - 1)];
            const [nextRadius, nextY] = profile[Math.min(profile.length - 1, i + 1)];
            const dr = nextRadius - prevRadius;
            const dy = nextY - prevY;
            const length = Math.hypot(dr, dy) || 1;
            for (let s = 0; s <= segments; s++) {
                const angle = (s / segments) * Math.PI * 2;
                const sin = Math.sin(angle);
                const cos = Math.cos(angle);
                positions.push(radius * sin, y, radius * cos);
                normals.push((dy / length) * sin, -dr / length, (dy / length) * cos);
                uvs.push(s / segments, i / (profile.length - 1));
            }
        }
        const ring = segments + 1;
        for (let i = 0; i < profile.length - 1; i++) {
            for (let s = 0; s < segments; s++) {
                const a = i * ring + s;
                const b = a + ring;
                indices.push(a, b, a + 1, b, b + 1, a + 1);
            }
        }
    }
    return utils.createMesh({ positions, normals, uvs, indices });
}

class IdleMotion extends Component {
    private elapsed = 0;
    public hero: Node | null = null;
    public crystals: Node[] = [];

    update(deltaTime: number): void {
        this.elapsed += deltaTime;
        if (this.hero) {
            this.hero.setPosition(-1.15, Math.sin(this.elapsed * 1.7) * 0.025, 0.35);
            this.hero.setRotationFromEuler(0, Math.sin(this.elapsed * 0.55) * 4, 0);
        }
        this.crystals.forEach((crystal, index) => {
            crystal.setRotationFromEuler(0, this.elapsed * (28 + index * 5), 0);
        });
    }
}

async function boot(): Promise<void> {
    const canvas = document.getElementById('GameCanvas') as HTMLCanvasElement;
    const app = await createAirApp({ canvas });
    const scene = new Scene('hero-crystal-warden');

    scene.globals.shadows.enabled = bypass !== 'shadow';
    scene.globals.shadows.type = 1;
    scene.globals.shadows.shadowMapSize = 1024;

    const sky = new Color(22, 40, 60, 255);
    const fog = scene.globals.fog;
    fog.enabled = bypass !== 'depth';
    fog.type = 0; // LINEAR; FogType is not a top-level export.
    fog.fogColor = sky;
    fog.fogStart = 27;
    fog.fogEnd = 48;

    const cameraNode = new Node('Camera');
    scene.addChild(cameraNode);
    if (view === 'close') {
        cameraNode.setPosition(2.15, 2.05, 4.35);
        cameraNode.lookAt(new Vec3(-0.75, 1.05, 0.2));
    } else {
        cameraNode.setPosition(0, 11.8, 18.6);
        cameraNode.lookAt(new Vec3(0, 0.6, -1.2));
    }
    const camera = cameraNode.addComponent(Camera);
    camera.projection = Camera.ProjectionType.PERSPECTIVE;
    camera.fov = 42;
    camera.near = 0.1;
    camera.far = 90;
    camera.clearFlags = Camera.ClearFlag.SOLID_COLOR;
    camera.clearColor = sky;
    camera.visibility = Layers.makeMaskInclude([Layers.Enum.DEFAULT]);

    const sunNode = new Node('Sun');
    scene.addChild(sunNode);
    sunNode.setRotationFromEuler(-52, -38, 0);
    const sun = sunNode.addComponent(DirectionalLight);
    sun.color = new Color(255, 222, 178, 255);
    sun.shadowEnabled = bypass !== 'shadow';

    // Lighting rig. 'flat' touches nothing else: engine defaults alone
    // (key illuminance 65000, ambient skyIllum 20000 with blue sky colour,
    // hard PCF, CSM) — the look the polished eval rounds shipped.
    // 'recipe' applies lighting.md: key set explicitly, ambient fill
    // capped, cool ranged-directional fill from camera-left, warm-cool
    // rim from behind-above, small point accent at the staff crystal,
    // PCF softening and a fixed-area shadow camera sized to the arena.
    if (lightMode === 'recipe') {
        sun.illuminance = rig.keyIlluminance;
        sun.shadowPcf = rig.shadowPcf; // PCFType: 0 hard, 1 soft x4, 2 soft x9, 3 soft x16
        sun.shadowNormalBias = 0.02;
        if (rig.shadowMode === 'fixed') {
            // Fixed-area: shadow camera sits at the light node, ortho
            // half-size = shadowOrthoSize. Park the node up-sun so the
            // arena (about 17 x 12) fits inside a 22-unit ortho box.
            sunNode.setPosition(7.5, 15, 5.5);
            sun.shadowFixedArea = true;
            sun.shadowOrthoSize = 11;
            sun.shadowNear = 2;
            sun.shadowFar = 42;
        } else {
            sun.shadowDistance = 34;
            sun.csmLevel = 2;
        }

        const ambient = scene.globals.ambient;
        ambient.skyIllum = rig.skyIllum;
        ambient.skyColor = new Vec4(0.30, 0.45, 0.70, 1);
        ambient.groundAlbedo = new Vec4(0.28, 0.20, 0.13, 1);

        // Fill: ranged directional (multiple allowed, no shadow). The
        // hard box edge must not cross visible ground, so the box covers
        // the whole arena and then some; direction does the work.
        const fillNode = new Node('FillLight');
        scene.addChild(fillNode);
        fillNode.setPosition(0, 2, 0);
        fillNode.setScale(44, 24, 44);
        fillNode.setRotationFromEuler(-38, 42, 0);
        const fill = fillNode.addComponent(RangedDirectionalLight);
        fill.color = new Color(150, 190, 255, 255);
        fill.illuminance = rig.fillIlluminance;

        // Rim: ranged directional from behind-above, boxed to the hero
        // band so it edges head/shoulders/staff without pooling on the
        // ground. The box rotates with the light direction, so its
        // lowest corner — not its centre height — must clear the
        // playfield, or the hard box edge prints a bright parallelogram
        // pool on the ground (calibration frame, lighting.md).
        const rimNode = new Node('RimLight');
        scene.addChild(rimNode);
        rimNode.setPosition(-1.15, rig.rimY, 0.35);
        rimNode.setScale(6, 2, rig.rimScaleZ);
        rimNode.setRotationFromEuler(-58, 168, 0);
        const rim = rimNode.addComponent(RangedDirectionalLight);
        rim.color = new Color(170, 225, 255, 255);
        rim.illuminance = rig.rimIlluminance;

        // Practical accent: staff crystal point light. luminousFlux in
        // lumens; the 1/d^2 falloff makes default local lights blow out,
        // so this stays two orders below the component default.
        const pointNode = new Node('StaffGlow');
        scene.addChild(pointNode);
        pointNode.setPosition(-0.1, 1.95, 0.65);
        const point = pointNode.addComponent(PointLight);
        point.color = new Color(110, 220, 255, 255);
        point.luminousFlux = rig.pointFlux;
        point.range = 6;
    }

    const depthFlattened = bypass === 'depth';
    const materials = {
        ground: standardMaterial({
            color: [255, 255, 255],
            roughness: 0.9,
            texture: mossTexture(),
            tiling: [10, 7],
            fallbackColor: [40, 95, 75],
        }),
        apron: standardMaterial({ color: depthFlattened ? [47, 104, 78] : [25, 61, 58], roughness: 0.96 }),
        stone: standardMaterial({
            color: [255, 255, 255],
            roughness: 0.88,
            texture: stoneTexture(),
            tiling: [2, 1],
            fallbackColor: [104, 119, 134],
        }),
        robe: standardMaterial({
            color: [255, 255, 255],
            roughness: 0.78,
            texture: clothTexture(),
            tiling: [2, 1],
            fallbackColor: [49, 95, 115],
        }),
        robeDark: standardMaterial({ color: [30, 67, 82], roughness: 0.86 }),
        skin: standardMaterial({ color: [244, 196, 154], roughness: 0.62 }),
        brass: standardMaterial({ color: [196, 139, 54], roughness: 0.32, metallic: 0.55 }),
        crystal: standardMaterial({
            color: [116, 231, 255],
            roughness: 0.16,
            metallic: 0.08,
            emissive: [24, 176, 235],
            emissiveScale: 1.25,
        }),
        crystalCore: standardMaterial({
            color: [235, 255, 255],
            roughness: 0.1,
            emissive: [150, 238, 255],
            emissiveScale: 1.7,
        }),
        hazard: standardMaterial({ color: [176, 45, 112], roughness: 0.36 }),
        hazardDark: standardMaterial({ color: [105, 24, 76], roughness: 0.48 }),
        eye: standardMaterial({
            color: [255, 241, 190],
            roughness: 0.2,
            emissive: [255, 211, 92],
            emissiveScale: 1.6,
        }),
        pine: standardMaterial({
            color: depthFlattened ? [45, 124, 78] : [35, 91, 70],
            roughness: 0.94,
        }),
        pineFar: standardMaterial({
            color: depthFlattened ? [45, 124, 78] : [42, 91, 86],
            roughness: 0.96,
        }),
        bark: standardMaterial({
            color: [255, 255, 255],
            roughness: 0.92,
            texture: barkTexture(),
            tiling: [1, 2],
            fallbackColor: [93, 70, 50],
        }),
        hill: standardMaterial({
            color: depthFlattened ? [52, 116, 82] : [39, 82, 82],
            roughness: 0.97,
        }),
        foreground: standardMaterial({ color: [28, 48, 55], roughness: 0.95 }),
    };

    const meshes = {
        plane: utils.createMesh(primitives.plane({ width: 1, length: 1, widthSegments: 1, lengthSegments: 1 })),
        box: utils.createMesh(primitives.box({ width: 1, height: 1, length: 1 })),
        sphere: utils.createMesh(primitives.sphere(0.5, { segments: 24 })),
        cone: utils.createMesh(primitives.cone(0.5, 1, { radialSegments: 16 })),
        cylinder: utils.createMesh(primitives.cylinder(0.5, 0.5, 1, { radialSegments: 16 })),
        torus: utils.createMesh(primitives.torus(0.34, 0.1, { radialSegments: 10, tubularSegments: 24 })),
        torusThin: utils.createMesh(primitives.torus(0.38, 0.045, { radialSegments: 8, tubularSegments: 28 })),
        robe: lathe(
            [
                [0.02, 0],
                [0.48, 0.02],
                [0.58, 0.24],
                [0.5, 0.62],
                [0.39, 0.98],
                [0.28, 1.22],
                [0.13, 1.34],
                [0.02, 1.38],
            ],
            24,
        ),
        hood: lathe(
            [
                [0.02, 0],
                [0.34, 0.02],
                [0.4, 0.22],
                [0.3, 0.48],
                [0.12, 0.7],
                [0.02, 0.78],
            ],
            20,
        ),
        crystal: lathe(
            [
                [0.02, -0.42],
                [0.3, -0.16],
                [0.38, 0.12],
                [0.24, 0.48],
                [0.02, 0.92],
            ],
            6,
            true,
        ),
        rock: lathe(
            [
                [0.02, 0],
                [0.58, 0.04],
                [0.68, 0.34],
                [0.46, 0.66],
                [0.02, 0.82],
            ],
            9,
            true,
        ),
    };

    let drawCount = 0;
    function addMesh(
        parent: Node,
        name: string,
        mesh: typeof meshes.box,
        material: Material,
        position: [number, number, number],
        scale: [number, number, number] = [1, 1, 1],
        rotation: [number, number, number] = [0, 0, 0],
        cast = true,
        receive = false,
    ): Node {
        const node = new Node(name);
        node.layer = Layers.Enum.DEFAULT;
        node.setPosition(position[0], position[1], position[2]);
        node.setScale(scale[0], scale[1], scale[2]);
        node.setRotationFromEuler(rotation[0], rotation[1], rotation[2]);
        const renderer = node.addComponent(MeshRenderer);
        renderer.mesh = mesh;
        renderer.material = material;
        renderer.shadowCastingMode = cast
            ? MeshRenderer.ShadowCastingMode.ON
            : MeshRenderer.ShadowCastingMode.OFF;
        renderer.receiveShadow = receive
            ? MeshRenderer.ShadowReceivingMode.ON
            : MeshRenderer.ShadowReceivingMode.OFF;
        parent.addChild(node);
        drawCount++;
        return node;
    }

    const world = new Node('World');
    scene.addChild(world);

    // Midground playfield and apron. The apron is a value step, not void.
    addMesh(world, 'Apron', meshes.plane, materials.apron, [0, -0.08, -4], [54, 1, 38], [0, 0, 0], false, true);
    addMesh(world, 'Ground', meshes.plane, materials.ground, [0, 0, 0], [15.5, 1, 10.5], [0, 0, 0], false, true);

    // Stone border: secondary rhythm around the readable playfield.
    for (let x = -7.5; x <= 7.5; x += 1.88) {
        for (const z of [-5.45, 5.45]) {
            addMesh(world, 'Border', meshes.box, materials.stone, [x, 0.28, z], [1.78, 0.56, 0.72], [0, (x * 7) % 9 - 4, 0]);
        }
    }
    for (let z = -3.8; z <= 3.8; z += 1.9) {
        for (const x of [-8.05, 8.05]) {
            addMesh(world, 'Border', meshes.box, materials.stone, [x, 0.28, z], [0.72, 0.56, 1.8], [0, (z * 5) % 9 - 4, 0]);
        }
    }

    // Background plane: large low-contrast silhouettes, scale gradient,
    // horizon overlap. Fog starts beyond the far playfield edge.
    const hillData: Array<[number, number, number, number]> = [
        [-15, -17, 15, 7.5],
        [-6, -20, 19, 9.5],
        [5, -19, 17, 8.5],
        [15, -16, 14, 6.8],
    ];
    for (const [x, z, width, height] of hillData) {
        addMesh(world, 'Hill', meshes.cone, materials.hill, [x, 0, z], [width, height, 9], [0, x * 3, 0], false);
    }
    const treeRandom = rng(731);
    for (let i = 0; i < 18; i++) {
        const x = -16 + i * 1.85 + (treeRandom() - 0.5) * 0.8;
        const z = -9.2 - treeRandom() * 4.8;
        const scale = 0.85 + treeRandom() * 0.75;
        const tree = new Node('BackgroundPine');
        tree.setPosition(x, 0, z);
        world.addChild(tree);
        addMesh(tree, 'Trunk', meshes.cylinder, materials.bark, [0, 0.55 * scale, 0], [0.34 * scale, 1.1 * scale, 0.34 * scale], [0, 0, 0], false);
        addMesh(tree, 'CanopyLow', meshes.cone, materials.pineFar, [0, 1.75 * scale, 0], [2.15 * scale, 2.6 * scale, 2.15 * scale], [0, 0, 0], false);
        addMesh(tree, 'CanopyHigh', meshes.cone, materials.pine, [0, 3.0 * scale, 0], [1.45 * scale, 2.05 * scale, 1.45 * scale], [0, 0, 0], false);
    }
    // Broken arch gives the horizon a vertical anchor without accent hue.
    for (const x of [-5.8, 5.8]) {
        addMesh(world, 'ArchPillar', meshes.box, materials.stone, [x, 1.65, -8.6], [0.85, 3.3, 0.85], [0, x > 0 ? -4 : 4, 0], false);
        addMesh(world, 'ArchCapital', meshes.box, materials.stone, [x, 3.42, -8.6], [1.25, 0.34, 1.05], [0, 0, 0], false);
    }
    addMesh(world, 'ArchLintel', meshes.box, materials.stone, [-2.9, 3.78, -8.6], [6.4, 0.42, 0.9], [0, 0, 2.5], false);
    addMesh(world, 'ArchLintelBroken', meshes.box, materials.stone, [4.65, 3.62, -8.6], [2.5, 0.42, 0.9], [0, 0, -5], false);

    // Foreground plane: dark edge rocks frame the shot, centre stays clear.
    addMesh(world, 'ForegroundRockL', meshes.rock, materials.foreground, [-7.4, -0.18, 6.1], [2.0, 1.15, 1.6], [0, 24, 0], false);
    addMesh(world, 'ForegroundRockR', meshes.rock, materials.foreground, [7.6, -0.2, 6.3], [2.2, 1.25, 1.7], [0, -31, 0], false);
    addMesh(world, 'ForegroundPineL', meshes.cone, materials.foreground, [-8.8, 0.85, 4.9], [1.9, 3.4, 1.9], [0, 0, 4], false);
    addMesh(world, 'ForegroundPineR', meshes.cone, materials.foreground, [9.0, 0.75, 5.1], [2.0, 3.6, 2.0], [0, 0, -4], false);

    // Hero: primary robe mass, secondary hood/shoulders/staff, detail trim.
    const hero = new Node('CrystalWarden');
    hero.setPosition(-1.15, 0, 0.35);
    hero.setScale(actorScale, actorScale, actorScale);
    world.addChild(hero);
    addMesh(hero, 'Robe', meshes.robe, materials.robe, [0, 0, 0], [1, 1, 0.88]);
    addMesh(hero, 'RobeHem', meshes.cylinder, materials.robeDark, [0, 0.1, 0], [1.18, 0.13, 1.04]);
    addMesh(hero, 'Belt', meshes.cylinder, materials.robeDark, [0, 0.82, 0], [1.02, 0.15, 0.92]);
    addMesh(hero, 'BeltBuckle', meshes.box, materials.brass, [0, 0.82, 0.48], [0.24, 0.16, 0.08]);
    addMesh(hero, 'ChestPlate', meshes.sphere, materials.brass, [0, 1.08, 0.37], [0.36, 0.46, 0.16]);
    addMesh(hero, 'ChestCrystal', meshes.crystal, materials.crystal, [0, 1.03, 0.56], [0.28, 0.36, 0.28], [10, 0, 0], false);
    addMesh(hero, 'ShoulderL', meshes.sphere, materials.robeDark, [-0.48, 1.22, 0], [0.62, 0.48, 0.58]);
    addMesh(hero, 'ShoulderR', meshes.sphere, materials.robeDark, [0.48, 1.22, 0], [0.62, 0.48, 0.58]);
    addMesh(hero, 'ArmL', meshes.cylinder, materials.robeDark, [-0.58, 0.88, 0.08], [0.3, 0.78, 0.3], [8, 0, 18]);
    addMesh(hero, 'ArmR', meshes.cylinder, materials.robeDark, [0.62, 0.92, 0.12], [0.3, 0.82, 0.3], [-10, 0, -24]);
    addMesh(hero, 'HandL', meshes.sphere, materials.skin, [-0.72, 0.58, 0.16], [0.3, 0.34, 0.3]);
    addMesh(hero, 'HandR', meshes.sphere, materials.skin, [0.82, 0.72, 0.2], [0.3, 0.34, 0.3]);
    addMesh(hero, 'Head', meshes.sphere, materials.skin, [0, 1.55, 0.08], [0.58, 0.66, 0.58]);
    addMesh(hero, 'Hood', meshes.hood, materials.robeDark, [0, 1.48, -0.08], [1.05, 1.05, 1.0], [-7, 0, 0]);
    addMesh(hero, 'HoodTrim', meshes.torusThin, materials.brass, [0, 1.62, 0.3], [0.62, 0.62, 0.5], [78, 0, 0]);
    addMesh(hero, 'EyeL', meshes.sphere, materials.eye, [-0.13, 1.58, 0.36], [0.09, 0.13, 0.06], [0, 0, 0], false);
    addMesh(hero, 'EyeR', meshes.sphere, materials.eye, [0.13, 1.58, 0.36], [0.09, 0.13, 0.06], [0, 0, 0], false);
    addMesh(hero, 'Staff', meshes.cylinder, materials.bark, [0.88, 1.02, 0.22], [0.13, 2.15, 0.13], [0, 0, -7]);
    addMesh(hero, 'StaffRing', meshes.torusThin, materials.brass, [1.02, 1.93, 0.22], [0.78, 0.78, 0.78], [0, 18, 0]);
    const staffCrystal = addMesh(
        hero,
        'StaffCrystal',
        meshes.crystal,
        materials.crystal,
        [1.03, 1.82, 0.24],
        [0.58, 0.72, 0.58],
        [0, 18, 0],
        false,
    );
    addMesh(hero, 'Cape', meshes.box, materials.robeDark, [0, 0.82, -0.46], [0.92, 1.45, 0.14], [10, 0, 0]);

    // Collectibles: faceted primary shard + core + base, sized to read.
    const crystalRoots: Node[] = [];
    const crystalPositions: Array<[number, number]> = [
        [-4.7, -2.7],
        [-2.4, -3.9],
        [1.7, -3.2],
        [4.8, -2.2],
        [-4.9, 1.9],
        [3.9, 2.4],
        [6.1, 0.4],
    ];
    for (const [x, z] of crystalPositions) {
        const root = new Node('CollectibleCrystal');
        root.setPosition(x, 0, z);
        root.setScale(actorScale * 0.78, actorScale * 0.78, actorScale * 0.78);
        world.addChild(root);
        addMesh(root, 'Base', meshes.cylinder, materials.stone, [0, 0.12, 0], [0.82, 0.24, 0.82]);
        const gem = new Node('Gem');
        gem.setPosition(0, 0.72, 0);
        root.addChild(gem);
        addMesh(gem, 'Shard', meshes.crystal, materials.crystal, [0, 0, 0], [0.92, 0.92, 0.92], [0, x * 11, 0], false);
        addMesh(gem, 'Core', meshes.crystal, materials.crystalCore, [0, -0.03, 0.08], [0.36, 0.52, 0.36], [0, 24, 0], false);
        crystalRoots.push(gem);
    }

    // Hazard: spiky silhouette first, eyes second, danger colour third.
    const hazard = new Node('Hazard');
    hazard.setPosition(2.55, 0, 0.75);
    hazard.setScale(actorScale, actorScale, actorScale);
    world.addChild(hazard);
    addMesh(hazard, 'Body', meshes.sphere, materials.hazard, [0, 0.72, 0], [1.42, 1.28, 1.42]);
    const spikeRandom = rng(5150);
    for (let i = 0; i < 11; i++) {
        const angle = (i / 11) * Math.PI * 2 + spikeRandom() * 0.25;
        const tilt = 34 + spikeRandom() * 34;
        addMesh(
            hazard,
            'Spike',
            meshes.cone,
            materials.hazardDark,
            [Math.sin(angle) * 0.62, 0.98 + spikeRandom() * 0.28, Math.cos(angle) * 0.62],
            [0.38, 0.95, 0.38],
            [Math.cos(angle) * tilt, 0, -Math.sin(angle) * tilt],
        );
    }
    addMesh(hazard, 'EyeL', meshes.sphere, materials.eye, [-0.24, 0.84, 0.66], [0.18, 0.24, 0.1], [0, 0, 0], false);
    addMesh(hazard, 'EyeR', meshes.sphere, materials.eye, [0.24, 0.84, 0.66], [0.18, 0.24, 0.1], [0, 0, 0], false);
    addMesh(hazard, 'Mouth', meshes.torus, materials.hazardDark, [0, 0.52, 0.68], [0.58, 0.58, 0.35], [72, 0, 0], false);

    // Contact blobs (recipe rig only): supplement the shadow map at the
    // exact contact point, and keep grounding readable when the map is
    // bypassed — the degradation ladder's named fake, not silent absence.
    if (lightMode === 'recipe') {
        const blob = contactBlobMaterial(0.9);
        const blobSpots: Array<[number, number, number]> = [
            [-1.15, 0.35, 2.1],
            [2.55, 0.75, 2.5],
            ...crystalPositions.map(([x, z]): [number, number, number] => [x, z, 1.25]),
        ];
        for (const [x, z, size] of blobSpots) {
            addMesh(world, 'ContactBlob', meshes.plane, blob, [x, 0.015, z], [size, 1, size], [0, 0, 0], false, false);
        }
    }

    const motionNode = new Node('IdleMotion');
    scene.addChild(motionNode);
    const motion = motionNode.addComponent(IdleMotion);
    motion.hero = hero;
    motion.crystals = [...crystalRoots, staffCrystal];

    let ready = false;
    window.__COCOSAIR_GAME_TEST_HOOKS__ = {
        get ready() {
            return ready;
        },
        reset: () => undefined,
        step: () => undefined,
        snapshot: () => ({
            view,
            bypass,
            lightMode,
            rig: lightMode === 'recipe' ? rig : null,
            actorScale,
            drawCount,
            heroWorldHeight: 2.48 * actorScale,
            collectibleWorldHeight: 1.22 * actorScale,
            hazardWorldHeight: 1.75 * actorScale,
            fogEnabled: fog.enabled,
            shadowEnabled: scene.globals.shadows.enabled,
        }),
        state: 'playing',
    };

    app.run(scene);
    ready = true;
}

boot().catch((error: unknown) => {
    const box = document.getElementById('boot-error');
    if (box) {
        box.style.display = 'block';
        box.textContent = `Hero example failed to start: ${error instanceof Error ? error.message : String(error)}`;
    }
    console.error(error);
});
