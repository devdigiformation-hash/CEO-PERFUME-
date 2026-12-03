import * as THREE from 'three';

/**
 * Generates an HDR studio softbox CubePMREM environment using PMREMGenerator.fromScene().
 * Uses true black surround (0x000000) so the obsidian cap stays jet-black, paired with
 * super-bright HDR softbox strips (RGB 18..32) so glossy clearcoat & crystal glass catch
 * sharp vertical studio specular streaks identical to luxury fragrance photography.
 */
export function createStudioEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileCubemapShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x000000);

  const addHdrPanel = (
    w: number,
    h: number,
    r: number,
    g: number,
    b: number,
    pos: [number, number, number],
    lookAt: [number, number, number] = [0, 0, 0]
  ) => {
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color().setRGB(r, g, b, THREE.LinearSRGBColorSpace),
      toneMapped: false,
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    mesh.position.set(...pos);
    mesh.lookAt(...lookAt);
    envScene.add(mesh);
  };

  // 1. Tall crisp left key softbox strip (renders gleaming vertical streak on left side of cap & glass)
  addHdrPanel(1.35, 13.0, 26.0, 25.0, 23.5, [-5.2, 0.6, 5.8]);
  // 2. Crisp narrow left rim hairline
  addHdrPanel(0.45, 12.0, 20.0, 18.5, 15.0, [-7.2, 0.2, 0.8]);
  // 3. Tall crisp right kicker strip (renders sharp cool-white reflection edge on right cylinder silhouette)
  addHdrPanel(1.05, 12.5, 22.0, 23.0, 25.0, [5.6, 0.8, 4.6]);
  // 4. Wide gentle champagne front fill so gold C.E.O foil gleams evenly without dark gaps
  addHdrPanel(18.0, 10.0, 1.35, 1.15, 0.85, [0.0, 1.0, 9.5]);
  // 5. Overhead studio crescent diffuser (cap crown & glass shoulder)
  addHdrPanel(9.0, 4.5, 12.0, 11.0, 9.2, [0.0, 8.8, 2.2]);
  // 6. Rear golden amber glow panels (illuminates golden liquid edges & glass wall depth)
  addHdrPanel(5.5, 9.5, 9.0, 6.5, 2.2, [-2.2, -0.2, -7.2]);
  addHdrPanel(5.5, 9.5, 9.0, 6.5, 2.2, [2.2, -0.2, -7.2]);
  // 7. Lower warm champagne bounce panel (illuminates the 36-flute radial crystal punt!)
  addHdrPanel(8.0, 4.2, 7.5, 5.8, 2.8, [0.0, -7.5, 3.4]);

  const rt = pmrem.fromScene(envScene, 0.015);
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
 * Optical crystal glass material for alpha-transparent WebGL canvas:
 * Center stays crystal-clear (~2%) so sunlit golden liquid & AJ monogram shine vividly;
 * Grazing edges, thick bottom glass plinth, and fluted radial ribs catch crisp HDR highlights.
 */
function createCrystalGlassMaterial(): THREE.MeshPhysicalMaterial {
  const mat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#FFFDF8'),
    metalness: 0.02,
    roughness: 0.025,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    ior: 1.54,
    reflectivity: 1.0,
    specularIntensity: 1.5,
    specularColor: new THREE.Color('#FFFFFF'),
    envMapIntensity: 1.15,
    transparent: true,
    opacity: 0.03,
    depthWrite: false,
    side: THREE.FrontSide,
  });

  mat.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <dithering_fragment>',
      `
      float ndotv = abs(dot(normalize(vNormal), normalize(vViewPosition)));
      float fres = pow(1.0 - ndotv, 2.6);
      float lum = dot(gl_FragColor.rgb, vec3(0.299, 0.587, 0.114));
      gl_FragColor.a = clamp(0.01 + fres * 0.58 + lum * 0.44, 0.01, 0.90);
      #include <dithering_fragment>
      `
    );
  };
  return mat;
}

/**
 * Rich golden-champagne fragrance fill matching verified Al Jayyid photography (12_CEO_100ml.png & Edit_1.jpg).
 */
function createGoldenLiquidMaterial(): THREE.MeshPhysicalMaterial {
  const mat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#B87B0E'),
    emissive: new THREE.Color('#6F4202'),
    emissiveIntensity: 0.42,
    metalness: 0.0,
    roughness: 0.16,
    clearcoat: 0.18,
    clearcoatRoughness: 0.14,
    sheen: 0.0,
    envMapIntensity: 0.25,
    transparent: true,
    opacity: 0.92,
    depthWrite: true,
  });

  mat.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <dithering_fragment>',
      `
      float ndotv = abs(dot(normalize(vNormal), normalize(vViewPosition)));
      float edge = pow(1.0 - ndotv, 1.35);
      // Warm golden honey-champagne core with rich amber rim depth matching Al Jayyid photos
      vec3 deepAmber = vec3(0.32, 0.17, 0.015);
      gl_FragColor.rgb = mix(gl_FragColor.rgb, deepAmber, edge * 0.56);
      #include <dithering_fragment>
      `
    );
  };
  return mat;
}

/**
 * Extracts and physically upgrades materials on the loaded ceo-bottle.glb meshes.
 */
export function upgradeBottleScene(
  gltfScene: THREE.Group,
  maxAnisotropy: number
): BottleMeshRefs {
  const refs: BottleMeshRefs = {
    root: gltfScene,
    sprayNozzlePos: new THREE.Vector3(0, 0.875, 0.21),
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
      obj.renderOrder = 6;
      obj.material = createCrystalGlassMaterial();

      // Inner-back crystal glass reflection pass for thick solid plinth & 36-flute punt glow
      const innerBack = obj.clone();
      innerBack.name = 'BottleGlassBack';
      innerBack.renderOrder = 1;
      const backMat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#F5E2AC'),
        emissive: new THREE.Color('#3B2A0A'),
        emissiveIntensity: 0.06,
        metalness: 0.03,
        roughness: 0.05,
        clearcoat: 1.0,
        envMapIntensity: 0.85,
        transparent: true,
        opacity: 0.06,
        depthWrite: false,
        side: THREE.BackSide,
      });
      backMat.onBeforeCompile = (shader) => {
        shader.fragmentShader = shader.fragmentShader.replace(
          '#include <dithering_fragment>',
          `
          float lum = dot(gl_FragColor.rgb, vec3(0.299, 0.587, 0.114));
          gl_FragColor.a = clamp(0.08 + lum * 0.55, 0.08, 0.72);
          #include <dithering_fragment>
          `
        );
      };
      innerBack.material = backMat;
      obj.parent?.add(innerBack);
    } else if (name === 'Liquid') {
      refs.liquid = obj;
      obj.renderOrder = 3;
      obj.material = createGoldenLiquidMaterial();
    } else if (name === 'InnerSeal') {
      refs.innerSeal = obj;
      obj.renderOrder = 4;
      obj.material = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#FFF8E4'),
        emissive: new THREE.Color('#C5A358'),
        emissiveIntensity: 0.45,
        metalness: 0.05,
        roughness: 0.15,
        transparent: true,
        opacity: 0.58,
        envMapIntensity: 1.2,
      });
    } else if (name === 'Neck') {
      refs.neck = obj;
      obj.renderOrder = 5;
      obj.material = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#040507'),
        metalness: 0.14,
        roughness: 0.08,
        clearcoat: 1.0,
        clearcoatRoughness: 0.035,
        specularIntensity: 1.6,
        envMapIntensity: 1.75,
      });
    } else if (name === 'Atomizer') {
      refs.atomizer = obj;
      obj.renderOrder = 5;
      obj.material = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#08090D'),
        metalness: 0.30,
        roughness: 0.16,
        clearcoat: 0.8,
        clearcoatRoughness: 0.06,
        specularIntensity: 1.4,
        envMapIntensity: 1.65,
      });
    } else if (name === 'Cap') {
      refs.cap = obj;
      obj.renderOrder = 7;
      obj.material = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#030406'),
        metalness: 0.10,
        roughness: 0.05,
        clearcoat: 1.0,
        clearcoatRoughness: 0.025,
        specularIntensity: 1.7,
        envMapIntensity: 1.9,
        side: THREE.DoubleSide,
      });
    } else if (name === 'Label') {
      refs.label = obj;
      obj.renderOrder = 7;
      const mat = obj.material as THREE.MeshStandardMaterial;
      if (mat.map) {
        mat.map.anisotropy = maxAnisotropy;
        mat.map.colorSpace = THREE.SRGBColorSpace;
        mat.map.needsUpdate = true;
      }
      if (mat.metalnessMap) mat.metalnessMap.anisotropy = maxAnisotropy;
      if (mat.roughnessMap) mat.roughnessMap.anisotropy = maxAnisotropy;
      mat.metalness = 0.82;
      mat.envMapIntensity = 0.20;
      mat.needsUpdate = true;
    } else if (name === 'LabelPrint') {
      refs.labelPrint = obj;
      obj.renderOrder = 8;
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
      mat.metalness = 0.12;
      mat.needsUpdate = true;
    }
  });

  return refs;
}

/**
 * Dynamically swaps the 4K label texture & metallic/roughness mask when switching between 50ML and 100ML.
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
