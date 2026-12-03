import * as THREE from 'three';

/**
 * Generates a refined luxury studio softbox environment map matching real fragrance photography
 * (12_CEO_100ml.png & Edit_1.jpg): deep obsidian studio surround so the black cap stays jet-black,
 * paired with one smooth left softbox gradient and one subtle right edge kicker — zero zebra stripes.
 */
export function createStudioEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileCubemapShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x000000);

  const addSoftGradientStrip = (
    w: number,
    h: number,
    r: number,
    g: number,
    b: number,
    pos: [number, number, number],
    lookAt: [number, number, number] = [0, 0, 0]
  ) => {
    // Canvas alpha feathering eliminates hard rectangular chrome edges on the glossy cap
    const cvs = document.createElement('canvas');
    cvs.width = 128;
    cvs.height = 128;
    const ctx = cvs.getContext('2d')!;
    const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.35, 'rgba(255,255,255,0.55)');
    grad.addColorStop(0.75, 'rgba(255,255,255,0.12)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
    const alphaTex = new THREE.CanvasTexture(cvs);

    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color().setRGB(r, g, b, THREE.LinearSRGBColorSpace),
      alphaMap: alphaTex,
      transparent: true,
      toneMapped: false,
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    mesh.position.set(...pos);
    mesh.lookAt(...lookAt);
    envScene.add(mesh);
  };

  // 1. Subtle narrow left softbox key reflection (gentle luxury sheen on left shoulder & cap edge)
  addSoftGradientStrip(1.6, 12.0, 11.0, 10.5, 9.6, [-6.8, 0.8, 4.2]);
  // 2. Delicate far-right cool-ivory hairline edge reflection
  addSoftGradientStrip(0.9, 11.5, 9.5, 10.0, 11.2, [7.2, 0.6, 2.8]);
  // 3. Soft overhead diffuser for cap bevel lip & glass shoulder curve
  addSoftGradientStrip(6.5, 4.5, 5.5, 5.0, 4.4, [-0.5, 9.2, 2.4]);
  // 4. Warm golden backlight softly illuminating liquid from behind
  addSoftGradientStrip(8.5, 8.5, 9.0, 6.8, 2.6, [0.0, 0.0, -7.8]);
  // 5. Subtle lower warm champagne caustic bounce for base & flutes
  addSoftGradientStrip(6.0, 4.0, 5.5, 4.3, 1.9, [0.0, -7.8, 2.6]);

  const rt = pmrem.fromScene(envScene, 0.028);
  pmrem.dispose();
  return rt.texture;
}

export interface BottleMeshRefs {
  root: THREE.Group;
  bottleGlass?: THREE.Mesh;
  liquid?: THREE.Mesh;
  innerSeal?: THREE.Mesh;
  neck?: THREE.Mesh;
  atomizer?: THREE.Mesh;
  cap?: THREE.Mesh;
  label?: THREE.Mesh;
  labelPrint?: THREE.Mesh;
  sprayNozzlePos: THREE.Vector3;
}

/**
 * Optical heavy-crystal glass shader:
 * Center stays crystal-clear (alpha ~0) so background, curved dip tube, and translucent golden fluid
 * read naturally without milky grey veil; grazing walls render crisp total-internal-reflection
 * dark-to-bright glass edges and warm base caustics.
 */
function createCrystalGlassMaterial(): THREE.MeshPhysicalMaterial {
  const mat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#FAF6EB'),
    metalness: 0.02,
    roughness: 0.03,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    ior: 1.54,
    reflectivity: 1.0,
    specularIntensity: 1.35,
    specularColor: new THREE.Color('#FFFFFF'),
    envMapIntensity: 1.05,
    transparent: true,
    opacity: 0.02,
    depthWrite: false,
    side: THREE.FrontSide,
  });

  mat.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <dithering_fragment>',
      `
      float ndotv = abs(dot(normalize(vNormal), normalize(vViewPosition)));
      float fres = pow(1.0 - ndotv, 3.2);
      float lum = dot(gl_FragColor.rgb, vec3(0.299, 0.587, 0.114));
      // Subtle dark glass refractive border just inside outer highlight rim (real thick glass optics)
      float darkWallBand = smoothstep(0.46, 0.24, ndotv) * smoothstep(0.08, 0.20, ndotv);
      gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.04, 0.035, 0.025), darkWallBand * 0.45);
      // Keep center 100% crystal clear while crisp edges, highlights, and fluted base refract cleanly
      gl_FragColor.a = clamp(fres * 0.62 + lum * 0.58 + darkWallBand * 0.20, 0.0, 0.90);
      #include <dithering_fragment>
      `
    );
  };
  return mat;
}

/**
 * Beer-Lambert translucent champagne-amber perfume fluid:
 * Center transmits warm backlit golden depth so the curved dip tube shows cleanly through it;
 * Grazing walls exhibit authentic amber liquid absorption & bright internal glass wall rim refraction.
 */
function createGoldenLiquidMaterial(edition: '50ml' | '100ml'): THREE.MeshPhysicalMaterial {
  // 100ML: luminous pale champagne gold; 50ML: slightly deeper warm golden amber
  const baseHex = edition === '100ml' ? '#DFC46C' : '#CFA33E';
  const emissiveHex = edition === '100ml' ? '#5E4612' : '#583A08';

  const mat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(baseHex),
    emissive: new THREE.Color(emissiveHex),
    emissiveIntensity: 0.48,
    metalness: 0.0,
    roughness: 0.10,
    clearcoat: 0.35,
    clearcoatRoughness: 0.08,
    sheen: 0.0,
    envMapIntensity: 0.42,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
  });

  mat.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <dithering_fragment>',
      `
      float ndotv = abs(dot(normalize(vNormal), normalize(vViewPosition)));
      // Inner refraction glow band near wall + deep amber-gold absorption at extreme edges
      float wallRefract = smoothstep(0.55, 0.22, ndotv);
      float outerDark = smoothstep(0.26, 0.04, ndotv);
      vec3 warmCore = vec3(0.86, 0.72, 0.34);
      vec3 richAmber = vec3(0.26, 0.16, 0.02);
      gl_FragColor.rgb = mix(gl_FragColor.rgb, warmCore, 0.25 * ndotv);
      gl_FragColor.rgb = mix(gl_FragColor.rgb, richAmber, outerDark * 0.72);
      gl_FragColor.a = clamp(0.66 + wallRefract * 0.16 + outerDark * 0.14, 0.64, 0.94);
      #include <dithering_fragment>
      `
    );
  };
  return mat;
}

/**
 * Extracts and physically upgrades materials on the loaded edition GLB meshes.
 */
export function upgradeBottleScene(
  gltfScene: THREE.Group,
  maxAnisotropy: number,
  edition: '50ml' | '100ml' = '100ml'
): BottleMeshRefs {
  const refs: BottleMeshRefs = {
    root: gltfScene,
    sprayNozzlePos: new THREE.Vector3(0, 0.854, edition === '100ml' ? 0.192 : 0.172),
  };

  gltfScene.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return;
    if (!obj.geometry.attributes.normal) {
      obj.geometry.computeVertexNormals();
    }

    const name = obj.name;
    obj.castShadow = true;
    obj.receiveShadow = true;

    if (name === 'BottleGlass') {
      refs.bottleGlass = obj;
      obj.renderOrder = 4;
      obj.material = createCrystalGlassMaterial();

      // Subtle inner-back wall reflection for U-floor meniscus & 50ML fluted base caustics
      const innerBack = obj.clone();
      innerBack.name = 'BottleGlassBack';
      innerBack.renderOrder = 1;
      const backMat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#D9B964'),
        emissive: new THREE.Color('#281D06'),
        emissiveIntensity: 0.14,
        metalness: 0.02,
        roughness: 0.06,
        clearcoat: 0.9,
        envMapIntensity: 0.75,
        transparent: true,
        opacity: 0.03,
        depthWrite: false,
        side: THREE.BackSide,
      });
      backMat.onBeforeCompile = (shader) => {
        shader.fragmentShader = shader.fragmentShader.replace(
          '#include <dithering_fragment>',
          `
          float lum = dot(gl_FragColor.rgb, vec3(0.299, 0.587, 0.114));
          gl_FragColor.a = clamp(lum * 0.35, 0.01, 0.38);
          #include <dithering_fragment>
          `
        );
      };
      innerBack.material = backMat;
      obj.parent?.add(innerBack);
    } else if (name === 'InnerSeal') {
      // Render dip tube BEFORE transparent Liquid so it shows naturally inside the amber perfume!
      refs.innerSeal = obj;
      obj.renderOrder = 2;
      obj.material = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#E8DEC2'),
        emissive: new THREE.Color('#5A471E'),
        emissiveIntensity: 0.18,
        metalness: 0.05,
        roughness: 0.22,
        transparent: true,
        opacity: 0.52,
        depthWrite: true,
        envMapIntensity: 0.65,
      });
    } else if (name === 'Liquid') {
      refs.liquid = obj;
      obj.renderOrder = 3;
      obj.material = createGoldenLiquidMaterial(edition);
    } else if (name === 'Neck') {
      refs.neck = obj;
      obj.renderOrder = 5;
      obj.material = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#040507'),
        metalness: 0.06,
        roughness: 0.12,
        clearcoat: 1.0,
        clearcoatRoughness: 0.05,
        specularIntensity: 1.25,
        envMapIntensity: 0.85,
      });
    } else if (name === 'Atomizer') {
      refs.atomizer = obj;
      obj.renderOrder = 5;
      obj.material = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#090A0D'),
        metalness: 0.18,
        roughness: 0.22,
        clearcoat: 0.65,
        clearcoatRoughness: 0.10,
        specularIntensity: 1.15,
        envMapIntensity: 0.80,
      });
    } else if (name === 'Cap') {
      // Deep glossy piano-black cap (92% obsidian black with subtle studio edge sheen — matching 12_CEO_100ml.png)
      refs.cap = obj;
      obj.renderOrder = 7;
      obj.material = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#030406'),
        metalness: 0.04,
        roughness: 0.08,
        clearcoat: 1.0,
        clearcoatRoughness: 0.04,
        specularIntensity: 1.35,
        envMapIntensity: 0.92,
        side: THREE.DoubleSide,
      });
    } else if (name === 'Label') {
      refs.label = obj;
      obj.renderOrder = 6;
      const mat = obj.material as THREE.MeshStandardMaterial;
      if (mat.map) {
        mat.map.anisotropy = maxAnisotropy;
        mat.map.colorSpace = THREE.SRGBColorSpace;
        mat.map.needsUpdate = true;
      }
      if (mat.metalnessMap) mat.metalnessMap.anisotropy = maxAnisotropy;
      if (mat.roughnessMap) mat.roughnessMap.anisotropy = maxAnisotropy;
      // Keep velvet matte black band deep #15161A while allowing antique gold foil C.E.O to gleam
      mat.metalness = 0.86;
      mat.envMapIntensity = 0.16;
      mat.needsUpdate = true;
    } else if (name === 'LabelPrint') {
      refs.labelPrint = obj;
      obj.renderOrder = 7;
      const mat = obj.material as THREE.MeshStandardMaterial;
      if (mat.map) {
        mat.map.anisotropy = maxAnisotropy;
        mat.map.colorSpace = THREE.SRGBColorSpace;
        mat.map.needsUpdate = true;
      }
      mat.transparent = true;
      mat.alphaTest = 0.04;
      mat.depthWrite = false;
      mat.roughness = 0.25;
      mat.metalness = 0.08;
      mat.needsUpdate = true;
    }
  });

  return refs;
}

/**
 * Dynamically swaps the 4K label texture & metallic/roughness mask when switching variants.
 */
export function applyVariantLabel(
  labelMesh: THREE.Mesh | undefined,
  textureLoader: THREE.TextureLoader,
  albedoUrl: string,
  mrUrl: string,
  maxAnisotropy: number
): void {
  if (!labelMesh) return;
  const mat = labelMesh.material as THREE.MeshStandardMaterial;
  textureLoader.load(albedoUrl, (tex) => {
    tex.flipY = false;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = maxAnisotropy;
    mat.map = tex;
    mat.needsUpdate = true;
  });
  textureLoader.load(mrUrl, (mrTex) => {
    mrTex.flipY = false;
    mrTex.anisotropy = maxAnisotropy;
    mat.metalnessMap = mrTex;
    mat.roughnessMap = mrTex;
    mat.needsUpdate = true;
  });
}
