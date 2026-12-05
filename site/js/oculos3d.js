/*
 * ÓCULOS 3D (Three.js)
 * - Carrega os .glb (comprimidos com Draco), pinta armação/hastes/lentes
 *   conforme o catálogo, e desenha em dois modos:
 *   "vitrine"  → óculos girando, para ver de todos os lados
 *   "rosto"    → óculos encaixado no rosto (posição, giro e tamanho da cabeça)
 */
import * as T from "../vendor/three/three-bundle.js";

const BASE = new URL("../", import.meta.url).href;

// ---------- Ruído para padrões (tartaruga / mármore) ----------
const RUIDO_GLSL = /* glsl */ `
float oc_hash(vec3 p){ p = fract(p*0.3183099+.1); p *= 17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float oc_ruido(vec3 x){
  vec3 i = floor(x); vec3 f = fract(x); f = f*f*(3.0-2.0*f);
  return mix(mix(mix(oc_hash(i+vec3(0,0,0)),oc_hash(i+vec3(1,0,0)),f.x),
                 mix(oc_hash(i+vec3(0,1,0)),oc_hash(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(oc_hash(i+vec3(0,0,1)),oc_hash(i+vec3(1,0,1)),f.x),
                 mix(oc_hash(i+vec3(0,1,1)),oc_hash(i+vec3(1,1,1)),f.x),f.y),f.z);
}
float oc_fbm(vec3 p){ float v=0.0, a=0.5; for(int k=0;k<4;k++){ v+=a*oc_ruido(p); p*=2.03; a*=0.5; } return v; }
`;

const cor = (hex) => new T.Color(hex);
const PADRAO = { nenhum: 0, tartaruga: 1, "tartaruga-claro": 2, marmore: 3 };

// ---------- Material da armação ----------
function criarMaterialArmacao() {
  const U = {
    uHasteZ: { value: -0.22 },
    uPontaZ: { value: -99 },
    uHasteCor: { value: cor("#111") }, uHasteMetal: { value: 0 }, uHasteRug: { value: 0.3 },
    uPontaCor: { value: cor("#111") }, uPontaMetal: { value: 0 }, uPontaRug: { value: 0.3 },
    uPadrao: { value: 0 },
    uMarmoreY: { value: 0 },
    uDegOn: { value: 0 }, uDegCor: { value: cor("#ffffff") },
    uDegY0: { value: -0.3 }, uDegY1: { value: 0.3 },
  };
  const m = new T.MeshStandardMaterial({ side: T.DoubleSide });
  m.userData.U = U;
  m.customProgramCacheKey = () => "oc-armacao";
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vOcPos;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvOcPos = position;");
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", `#include <common>
varying vec3 vOcPos;
uniform float uHasteZ, uPontaZ, uHasteMetal, uHasteRug, uPontaMetal, uPontaRug, uMarmoreY;
uniform float uDegOn, uDegY0, uDegY1;
uniform vec3 uHasteCor, uPontaCor, uDegCor;
uniform int uPadrao;
${RUIDO_GLSL}`)
      .replace("#include <color_fragment>", `#include <color_fragment>
float ocLado = smoothstep(0.55, 0.68, abs(vOcPos.x));
float ocHaste = ocLado * smoothstep(uHasteZ + 0.03, uHasteZ - 0.03, vOcPos.z);
float ocPonta = ocLado * smoothstep(uPontaZ + 0.03, uPontaZ - 0.03, vOcPos.z);
vec3 ocBase = diffuseColor.rgb;
if (uPadrao == 1 || uPadrao == 2) {
  float n = oc_fbm(vOcPos * vec3(7.0, 9.0, 7.0));
  vec3 escuro = uPadrao == 1 ? vec3(0.035, 0.016, 0.006) : vec3(0.16, 0.10, 0.03);
  vec3 claro  = uPadrao == 1 ? vec3(0.42, 0.20, 0.06)  : vec3(0.62, 0.48, 0.16);
  ocBase = mix(escuro, claro, smoothstep(0.35, 0.72, n));
  ocBase = mix(ocBase, diffuseColor.rgb, 0.25);
}
if (uPadrao == 3) {
  float baixo = smoothstep(uMarmoreY + 0.06, uMarmoreY - 0.06, vOcPos.y) * (1.0 - ocHaste);
  float n = oc_fbm(vOcPos * vec3(9.0, 14.0, 9.0) + 3.1);
  vec3 marmore = mix(vec3(0.78, 0.81, 0.84), vec3(0.04), smoothstep(0.52, 0.6, n));
  ocBase = mix(ocBase, marmore, baixo);
}
if (uDegOn > 0.5) {
  float t = smoothstep(uDegY0, uDegY1, vOcPos.y);
  ocBase = mix(uDegCor, ocBase, t);
}
diffuseColor.rgb = mix(ocBase, uHasteCor, ocHaste);
diffuseColor.rgb = mix(diffuseColor.rgb, uPontaCor, ocPonta);`)
      .replace("#include <metalnessmap_fragment>", `#include <metalnessmap_fragment>
metalnessFactor = mix(mix(metalnessFactor, uHasteMetal, ocHaste), uPontaMetal, ocPonta);`)
      .replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>
roughnessFactor = mix(mix(roughnessFactor, uHasteRug, ocHaste), uPontaRug, ocPonta);`);
  };
  return m;
}

// ---------- Material das lentes (lisa, degradê ou espelhada) ----------
function criarMaterialLente() {
  const U = {
    uTopo: { value: cor("#333") }, uBase: { value: cor("#999") },
    uOpTopo: { value: 0.9 }, uOpBase: { value: 0.4 },
    uYmin: { value: -0.3 }, uYmax: { value: 0.3 },
  };
  const m = new T.MeshStandardMaterial({
    side: T.DoubleSide, transparent: true, depthWrite: false, roughness: 0.06, metalness: 0,
  });
  m.userData.U = U;
  m.customProgramCacheKey = () => "oc-lente";
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vOcPos;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvOcPos = position;");
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", `#include <common>
varying vec3 vOcPos;
uniform vec3 uTopo, uBase; uniform float uOpTopo, uOpBase, uYmin, uYmax;`)
      .replace("#include <color_fragment>", `#include <color_fragment>
float ocT = smoothstep(uYmin, uYmax, vOcPos.y);
diffuseColor.rgb = mix(uBase, uTopo, ocT);
diffuseColor.a = mix(uOpBase, uOpTopo, ocT);`);
  };
  return m;
}

// ---------- Classe principal ----------
export class Oculos3D {
  constructor(canvas) {
    this.canvas = canvas;
    this.renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = T.SRGBColorSpace;
    this.renderer.toneMapping = T.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;

    const pm = new T.PMREMGenerator(this.renderer);
    this.cena = new T.Scene();
    this.cena.environment = pm.fromScene(new T.RoomEnvironment(), 0.04).texture;
    const luz = new T.DirectionalLight(0xffffff, 0.8);
    luz.position.set(0.5, 1, 1.2);
    this.cena.add(luz);

    // cabeca (posição/giro do rosto) → oculos (modelo centralizado no ponto dos olhos)
    this.cabeca = new T.Group();
    this.cena.add(this.cabeca);
    this.suporte = new T.Group();
    this.cabeca.add(this.suporte);

    // "Cabeça invisível" que esconde as hastes atrás do rosto
    this.oclusor = new T.Mesh(
      new T.SphereGeometry(1, 32, 24),
      new T.MeshBasicMaterial({ colorWrite: false })
    );
    this.oclusor.renderOrder = -1;
    this.oclusor.visible = false;
    this.cabeca.add(this.oclusor);

    this.matArmacao = criarMaterialArmacao();
    this.matLente = criarMaterialLente();

    this.camVitrine = new T.PerspectiveCamera(28, 1, 0.1, 100);
    this.camRosto = new T.OrthographicCamera(0, 1, 0, -1, -10000, 10000);
    this.modo = "vitrine";
    this.cache = {};
    this.modelo = null;
    this.giro = { y: 0.6, x: 0.12, auto: true, arrastando: false };
    this.alvo = null; // pose suavizada no modo rosto
  }

  _loader(tipo) {
    const draco = new T.DRACOLoader().setDecoderPath(BASE + "vendor/three/draco/");
    if (tipo) draco.setDecoderConfig({ type: tipo });
    return new T.GLTFLoader().setDRACOLoader(draco);
  }

  async _carregarArquivo(url) {
    try {
      return await this._loader().loadAsync(url);
    } catch (e) {
      // Alguns ambientes bloqueiam WebAssembly: tenta o decodificador em JS
      return await this._loader("js").loadAsync(url);
    }
  }

  async carregarModelo(item) {
    if (!this.cache[item.id]) {
      this.cache[item.id] = this._carregarArquivo(BASE + item.arquivo).then((gltf) => {
        const raiz = gltf.scene;
        const armacao = raiz.getObjectByName("Armacao") || raiz.children[0];
        const lentes = raiz.getObjectByName("Lentes") || null;
        const malhas = [];
        raiz.traverse((o) => { if (o.isMesh) malhas.push(o); });
        malhas.forEach((o) => {
          const ehLente = o === lentes || (lentes && lentes.children.includes(o)) || /lente/i.test(o.name);
          o.material = ehLente ? this.matLente : this.matArmacao;
          o.renderOrder = ehLente ? 2 : 1;
        });
        // Medidas (em unidades do modelo)
        const caixa = new T.Box3().setFromObject(armacao);
        let ymin = Infinity, ymax = -Infinity, xmin = Infinity, xmax = -Infinity, zmax = -Infinity;
        const malhaLente = lentes && (lentes.isMesh ? lentes : lentes.getObjectByProperty("isMesh", true));
        if (malhaLente) {
          const pos = malhaLente.geometry.attributes.position;
          for (let i = 0; i < pos.count; i++) {
            const x = pos.getX(i), y = pos.getY(i);
            if (x > 0) { xmin = Math.min(xmin, x); xmax = Math.max(xmax, x); }
            ymin = Math.min(ymin, y); ymax = Math.max(ymax, y);
            zmax = Math.max(zmax, pos.getZ(i));
          }
        } else {
          // armação sem lentes no 3D: estima a abertura pela frente da armação
          const h = caixa.max.y - caixa.min.y, w = caixa.max.x - caixa.min.x;
          ymin = caixa.min.y + h * 0.12; ymax = caixa.max.y - h * 0.12;
          xmin = w * 0.07; xmax = caixa.max.x - w * 0.08;
          zmax = caixa.max.z - 0.02;
        }
        return {
          raiz,
          medidas: {
            largura: caixa.max.x - caixa.min.x,
            lenteY: (ymin + ymax) / 2, lenteAltura: ymax - ymin,
            lenteYmin: ymin, lenteYmax: ymax,
            entreLentes: xmin + xmax,
            // Referência de profundidade = frente das LENTES (não da armação):
            // em óculos envolventes a peça do nariz fica bem à frente das lentes.
            frenteZ: zmax,
            frameYmin: caixa.min.y, frameYmax: caixa.max.y,
          },
        };
      });
      this.cache[item.id].catch(() => { delete this.cache[item.id]; });
    }
    const dados = await this.cache[item.id];
    if (this.modelo) this.suporte.remove(this.modelo.raiz);
    this.modelo = { ...dados, item };
    this.suporte.add(dados.raiz);
    this._posicionarModelo();
    return this.modelo;
  }

  // Coloca o ponto entre os olhos na origem do "suporte"
  _posicionarModelo() {
    const { raiz, medidas, item } = this.modelo;
    const aj = item.ajuste || {};
    const olhoY = medidas.lenteY + medidas.lenteAltura * (0.08 + (aj.altura || 0));
    const prof = aj.prof != null ? aj.prof : 0.2; // olhos ficam ~1,5 cm atrás da lente
    raiz.position.set(0, -olhoY, -(medidas.frenteZ - prof));
    this.matLente.userData.U.uYmin.value = medidas.lenteYmin;
    this.matLente.userData.U.uYmax.value = medidas.lenteYmax;
    this.matArmacao.userData.U.uMarmoreY.value = medidas.lenteY - medidas.lenteAltura * 0.05;

    // Oclusor: elipsoide do tamanho da cabeça, atrás do ponto dos olhos
    const rx = (medidas.largura / (aj.largura || 1.04)) * 0.47;
    this.oclusor.scale.set(rx, rx * 1.35, rx * 1.3);
    this.oclusor.position.set(0, -rx * 0.25, -rx * 1.3 + 0.04);
  }

  aplicarCor(item, c) {
    const A = this.matArmacao, L = this.matLente;
    const UA = A.userData.U, UL = L.userData.U;
    const arm = c.armacao, haste = c.haste || arm, ponta = c.ponta || haste;
    A.color.set(arm.cor);
    A.metalness = arm.metal;
    A.roughness = arm.rug;
    A.transparent = arm.op != null && arm.op < 1;
    A.opacity = arm.op != null ? arm.op : 1;
    A.depthWrite = true;
    UA.uPadrao.value = PADRAO[arm.padrao || "nenhum"];
    UA.uDegOn.value = arm.degrade ? 1 : 0;
    if (arm.degrade && this.modelo) {
      const md = this.modelo.medidas;
      UA.uDegCor.value.set(arm.degrade);
      UA.uDegY0.value = md.frameYmin + (md.frameYmax - md.frameYmin) * 0.1;
      UA.uDegY1.value = md.frameYmax - (md.frameYmax - md.frameYmin) * 0.25;
    }
    UA.uHasteZ.value = item.hasteZ != null ? item.hasteZ : -0.22;
    UA.uPontaZ.value = c.ponta ? (item.ponteiraZ != null ? item.ponteiraZ : -1.5) : -99;
    UA.uHasteCor.value.set(haste.padrao ? arm.cor : haste.cor);
    UA.uHasteMetal.value = haste.metal; UA.uHasteRug.value = haste.rug;
    UA.uPontaCor.value.set(ponta.cor);
    UA.uPontaMetal.value = ponta.metal; UA.uPontaRug.value = ponta.rug;
    if (!c.haste && arm.padrao !== "marmore") { // hastes iguais à frente
      UA.uHasteZ.value = -99;
    }

    const l = c.lente;
    UL.uTopo.value.set(l.topo); UL.uBase.value.set(l.base);
    UL.uOpTopo.value = l.op[0]; UL.uOpBase.value = l.op[1];
    L.metalness = l.espelho ? 0.85 : 0;
    L.roughness = l.espelho ? 0.08 : 0.05;
    L.envMapIntensity = l.espelho ? 1.6 : 1;
    A.needsUpdate = true; L.needsUpdate = true;
  }

  // ---------- Modo vitrine ----------
  modoVitrine(largura, altura) {
    this.modo = "vitrine";
    this.oclusor.visible = false;
    this.cabeca.position.set(0, 0, 0);
    this.cabeca.quaternion.identity();
    this.cabeca.scale.setScalar(1);
    this.alvo = null;
    this.tamanho(largura, altura);
  }

  tamanho(largura, altura) {
    this.renderer.setSize(largura, altura, false);
    this.camVitrine.aspect = largura / altura;
    this.camVitrine.updateProjectionMatrix();
    this.camRosto.left = 0; this.camRosto.right = largura;
    this.camRosto.top = 0; this.camRosto.bottom = -altura;
    this.camRosto.updateProjectionMatrix();
    this.w = largura; this.h = altura;
  }

  desenharVitrine(tempo) {
    if (!this.modelo) return;
    const g = this.giro;
    if (g.auto && !g.arrastando) g.y = 0.55 * Math.sin(tempo / 1800);
    this.cabeca.rotation.set(g.x, g.y, 0);
    const dist = (this.modelo.medidas.largura * 2.75) / Math.min(this.camVitrine.aspect, 1.6);
    this.camVitrine.position.set(0, 0.05, dist);
    this.camVitrine.lookAt(0, 0, -0.35);
    this.renderer.render(this.cena, this.camVitrine);
  }

  // ---------- Modo rosto ----------
  modoRosto(largura, altura) {
    this.modo = "rosto";
    this.oclusor.visible = true;
    this.cabeca.visible = false;
    this.alvo = null;
    this.tamanho(largura, altura);
  }

  /*
   * pose = { pos: [x, y, z] em pixels (y para baixo), base: Matrix de giro,
   *          larguraRosto: px }  — calculada no provador a partir dos pontos do rosto
   */
  posicionarRosto(pose, suavizar = true) {
    if (!this.modelo) return;
    if (!pose) { this.cabeca.visible = false; this.alvo = null; return; }
    this.cabeca.visible = true;
    const aj = this.modelo.item.ajuste || {};
    const escala = (pose.larguraRosto * (aj.largura || 1.04)) / this.modelo.medidas.largura;
    const pos = new T.Vector3(pose.pos[0], -pose.pos[1], 0);
    const q = new T.Quaternion().setFromRotationMatrix(pose.giro);
    if (!this.alvo || !suavizar) {
      this.alvo = { pos, q, escala };
    } else {
      const k = 0.5;
      this.alvo.pos.lerp(pos, k);
      this.alvo.q.slerp(q, k);
      this.alvo.escala += (escala - this.alvo.escala) * k;
    }
    this.cabeca.position.copy(this.alvo.pos);
    this.cabeca.quaternion.copy(this.alvo.q);
    this.cabeca.scale.setScalar(this.alvo.escala);
  }

  desenharRosto() {
    this.renderer.render(this.cena, this.camRosto);
  }
}

// Monta a matriz de giro da cabeça a partir dos pontos do rosto (já em pixels)
export function giroDaCabeca(esq, dir, testa, queixo) {
  // mundo: x para a direita, y para cima, z saindo da tela
  const v = (p) => new T.Vector3(p[0], -p[1], -p[2]);
  const ex = v(dir).sub(v(esq)).normalize();
  const ey = v(testa).sub(v(queixo));
  ey.sub(ex.clone().multiplyScalar(ey.dot(ex))).normalize();
  const ez = new T.Vector3().crossVectors(ex, ey).normalize();
  return new T.Matrix4().makeBasis(ex, ey, ez);
}
