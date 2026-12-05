/*
 * PROVADOR VIRTUAL 3D
 * - Vitrine: óculos 3D girando (arraste para girar), troca de modelo e cor.
 * - Rosto: câmera ao vivo ou foto da galeria. O rosto é detectado no próprio
 *   celular (MediaPipe Face Landmarker) e o óculos 3D acompanha a cabeça.
 *   Nenhuma imagem sai do aparelho.
 */
import { Oculos3D, giroDaCabeca } from "./oculos3d.js";

const C = window.OTICA;
const E = window.ESTADO;
const $ = (s) => document.querySelector(s);

const palco = $("#palco");
const video = $("#video");
const tela = $("#tela");
const ctx = tela.getContext("2d");
const tela3d = $("#tela3d");
const ui = {
  status: $("#palcoStatus"), statusTexto: $("#statusTexto"),
  dica: $("#palcoDica"), girar: $("#palcoGirar"), acoes: $("#palcoAcoes"),
  botoes: $("#botoesProvar"), aviso: $("#avisoDados"),
};
const AVISO_PADRAO = ui.aviso.textContent;
const EMBUTIDO = (() => { try { return window.self !== window.top; } catch (_) { return true; } })();

let o3d = null;
let modo = "vitrine";          // "vitrine" | "camera" | "foto"
let visivel = false, quadro = 0;
let fluxo = null, ultimoTempo = 0, semRosto = 0;
let fotoBase = null, poseFoto = null;
let carregandoModelo = null;

// ---------- Interface ----------
function mostrarStatus(t) { ui.statusTexto.textContent = t; ui.status.hidden = false; }
function esconderStatus() { ui.status.hidden = true; }
function erro(t) {
  esconderStatus();
  ui.aviso.textContent = t;
  ui.aviso.classList.add("erro");
}
function limparErro() { ui.aviso.textContent = AVISO_PADRAO; ui.aviso.classList.remove("erro"); }

// ---------- 3D ----------
function iniciar3D() {
  if (o3d) return true;
  try {
    o3d = new Oculos3D(tela3d);
  } catch (e) {
    erro("Este celular não consegue mostrar o óculos em 3D.");
    return false;
  }
  medirVitrine();
  new ResizeObserver(() => { if (modo === "vitrine") medirVitrine(); }).observe(palco);
  ligarArrasto();
  aplicarEscolha();
  quadro = requestAnimationFrame(rodar);
  return true;
}

function medirVitrine() {
  const r = palco.getBoundingClientRect();
  if (r.width > 0) o3d.modoVitrine(Math.round(r.width), Math.round(r.height));
}

async function aplicarEscolha() {
  if (!o3d) return;
  const m = E.modelo, c = E.cor;
  const ja = o3d.modelo && o3d.modelo.item.id === m.id;
  if (!ja) {
    if (modo === "vitrine" && E.vista === "3d") mostrarStatus("Carregando o modelo…");
    const pedido = (carregandoModelo = m.id);
    try {
      await o3d.carregarModelo(m);
    } catch (e) {
      if (pedido === carregandoModelo) erro("Não conseguimos carregar esse modelo. Confira sua internet.");
      esconderStatus();
      return;
    }
    if (pedido !== carregandoModelo) return; // a pessoa já trocou de novo
    esconderStatus();
    palco.classList.add("com-3d");
  }
  o3d.aplicarCor(E.modelo, E.cor);
  if (modo === "vitrine") { ui.girar.hidden = E.vista !== "3d"; }
  if (modo === "foto") desenharFoto();
}
E.aoTrocar.push(() => aplicarEscolha());

function rodar(t) {
  quadro = requestAnimationFrame(rodar);
  if (!o3d || !o3d.modelo) return;
  if (modo === "vitrine") { if (visivel && E.vista === "3d") o3d.desenharVitrine(t); }
  else if (modo === "camera") passoCamera();
}

// Arrastar para girar na vitrine
function ligarArrasto() {
  let x0 = 0, y0 = 0, gy = 0, gx = 0, id = null;
  palco.addEventListener("pointerdown", (e) => {
    if (modo !== "vitrine") return;
    id = e.pointerId; x0 = e.clientX; y0 = e.clientY;
    gy = o3d.giro.y; gx = o3d.giro.x;
    o3d.giro.arrastando = true; o3d.giro.auto = false;
    ui.girar.hidden = true;
  });
  window.addEventListener("pointermove", (e) => {
    if (e.pointerId !== id) return;
    o3d.giro.y = gy + (e.clientX - x0) / 120;
    o3d.giro.x = Math.max(-0.5, Math.min(0.6, gx + (e.clientY - y0) / 200));
  });
  const soltar = (e) => { if (e.pointerId === id) { id = null; o3d.giro.arrastando = false; } };
  window.addEventListener("pointerup", soltar);
  window.addEventListener("pointercancel", soltar);
}

// Só liga o 3D quando o provador aparece na tela
// O 3D só é baixado quando a pessoa escolhe "Girar em 3D" ou "Provar no rosto"
new IntersectionObserver((itens) => {
  visivel = itens[0].isIntersecting;
  if (visivel && E.vista === "3d") iniciar3D();
}, { rootMargin: "300px" }).observe(palco);
(E.aoMudarVista || []).push((v) => {
  if (v === "3d" && iniciar3D()) { medirVitrine(); ui.girar.hidden = !o3d.modelo; }
  else ui.girar.hidden = true;
});

// ---------- Detecção de rosto (MediaPipe) ----------
let biblioteca = null, FaceLandmarker, arquivosWasm;
let detectorVideo = null, detectorFoto = null;

function carregarBiblioteca() {
  if (!biblioteca) {
    biblioteca = (async () => {
      const base = new URL("../vendor/mediapipe/", import.meta.url).href;
      const mod = await import(base + "vision_bundle.mjs");
      FaceLandmarker = mod.FaceLandmarker;
      arquivosWasm = await mod.FilesetResolver.forVisionTasks(base + "wasm");
    })();
    biblioteca.catch(() => { biblioteca = null; });
  }
  return biblioteca;
}
async function criarDetector(runningMode) {
  const op = (delegate) => ({ baseOptions: { modelAssetPath: C.modeloRostoUrl, delegate }, runningMode, numFaces: 1 });
  try { return await FaceLandmarker.createFromOptions(arquivosWasm, op("GPU")); }
  catch (_) { return await FaceLandmarker.createFromOptions(arquivosWasm, op("CPU")); }
}

// Pontos do rosto → posição, giro e largura (em pixels da imagem)
function poseDe(pontos, w, h, espelhar) {
  const P = (i) => [(espelhar ? 1 - pontos[i].x : pontos[i].x) * w, pontos[i].y * h, pontos[i].z * w];
  const meio = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  const o1 = meio(P(33), P(133)), o2 = meio(P(362), P(263));
  const [esq, dir] = o1[0] < o2[0] ? [o1, o2] : [o2, o1];
  const l1 = P(234), l2 = P(454);
  return {
    pos: meio(esq, dir),
    larguraRosto: dist(l1, l2),
    giro: giroDaCabeca(esq, dir, P(10), P(152)),
  };
}

function entrarAoVivo() {
  palco.classList.add("ao-vivo");
  document.body.classList.add("provando");
  ui.botoes.hidden = true;
  ui.girar.hidden = true;
  ui.acoes.hidden = false;
  limparErro();
}

function voltarVitrine() {
  modo = "vitrine";
  if (fluxo) { fluxo.getTracks().forEach((t) => t.stop()); fluxo = null; }
  video.srcObject = null;
  fotoBase = poseFoto = null;
  palco.classList.remove("ao-vivo");
  document.body.classList.remove("provando");
  ui.acoes.hidden = true;
  ui.girar.hidden = E.vista !== "3d";
  ui.dica.hidden = true;
  ui.botoes.hidden = false;
  esconderStatus();
  if (o3d) { o3d.cabeca.visible = true; medirVitrine(); }
}

async function prepararDetector(tipo) {
  mostrarStatus("Preparando o provador… (só demora na primeira vez)");
  await carregarBiblioteca();
  if (tipo === "VIDEO" && !detectorVideo) detectorVideo = await criarDetector("VIDEO");
  if (tipo === "IMAGE" && !detectorFoto) detectorFoto = await criarDetector("IMAGE");
}

const MSG_TESTE = "Na versão de teste o provador com rosto fica bloqueado. No site publicado ele funciona normalmente.";

// ---------- Câmera ao vivo ----------
async function abrirCamera() {
  if (!iniciar3D()) return;
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    erro('Este navegador não abre a câmera aqui. Toque em "Usar uma foto minha".');
    return;
  }
  const carregando = carregarBiblioteca();
  mostrarStatus("Liberando a câmera…");
  try {
    fluxo = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } }, audio: false,
    });
  } catch (_) {
    esconderStatus();
    erro(EMBUTIDO ? MSG_TESTE : 'Não deu para abrir a câmera. Permita o acesso quando o celular perguntar, ou toque em "Usar uma foto minha".');
    return;
  }
  video.srcObject = fluxo;
  await video.play().catch(() => {});
  try {
    await carregando;
    await prepararDetector("VIDEO");
    await o3d.carregarModelo(E.modelo);
    o3d.aplicarCor(E.modelo, E.cor);
  } catch (_) {
    voltarVitrine();
    erro(EMBUTIDO ? MSG_TESTE : "Não conseguimos carregar o provador. Confira sua internet e tente de novo.");
    return;
  }
  esconderStatus();
  modo = "camera";
  semRosto = 0;
  entrarAoVivo();
}

function passoCamera() {
  if (video.readyState < 2) return;
  const w = video.videoWidth, h = video.videoHeight;
  if (tela.width !== w || tela.height !== h) {
    tela.width = w; tela.height = h;
    o3d.modoRosto(w, h);
  }
  ctx.save();
  ctx.translate(w, 0);
  ctx.scale(-1, 1); // espelho, como a câmera de selfie
  ctx.drawImage(video, 0, 0, w, h);
  ctx.restore();

  const agora = performance.now();
  if (agora <= ultimoTempo) return;
  ultimoTempo = agora;
  const r = detectorVideo.detectForVideo(video, agora);
  if (r.faceLandmarks && r.faceLandmarks.length) {
    o3d.posicionarRosto(poseDe(r.faceLandmarks[0], w, h, true), true);
    semRosto = 0;
  } else if (++semRosto > 12) {
    o3d.posicionarRosto(null);
  }
  ui.dica.hidden = o3d.cabeca.visible;
  o3d.desenharRosto();
}

// ---------- Foto da galeria ----------
async function usarFoto(arquivo) {
  if (!arquivo || !iniciar3D()) return;
  voltarVitrine();
  try {
    await prepararDetector("IMAGE");
  } catch (_) {
    esconderStatus();
    erro(EMBUTIDO ? MSG_TESTE : "Não conseguimos carregar o provador. Confira sua internet e tente de novo.");
    return;
  }
  mostrarStatus("Procurando seu rosto na foto…");
  let img;
  try { img = await abrirImagem(arquivo); }
  catch (_) { esconderStatus(); erro("Não conseguimos abrir essa foto. Tente outra."); return; }

  const f = Math.min(1, 1280 / Math.max(img.width, img.height));
  const base = document.createElement("canvas");
  base.width = Math.round(img.width * f);
  base.height = Math.round(img.height * f);
  base.getContext("2d").drawImage(img, 0, 0, base.width, base.height);

  const r = detectorFoto.detect(base);
  if (!r.faceLandmarks || !r.faceLandmarks.length) {
    esconderStatus();
    erro("Não achamos um rosto nessa foto. Use uma foto de frente, com o rosto bem iluminado.");
    return;
  }
  await o3d.carregarModelo(E.modelo);
  o3d.aplicarCor(E.modelo, E.cor);
  fotoBase = base;
  poseFoto = poseDe(r.faceLandmarks[0], base.width, base.height, false);
  modo = "foto";
  esconderStatus();
  entrarAoVivo();
  desenharFoto();
}

function abrirImagem(arquivo) {
  return new Promise((ok, falha) => {
    const url = URL.createObjectURL(arquivo);
    const img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); ok(img); };
    img.onerror = () => { URL.revokeObjectURL(url); falha(); };
    img.src = url;
  });
}

function desenharFoto() {
  if (!fotoBase || !o3d || !o3d.modelo) return;
  tela.width = fotoBase.width;
  tela.height = fotoBase.height;
  ctx.drawImage(fotoBase, 0, 0);
  o3d.modoRosto(fotoBase.width, fotoBase.height);
  o3d.posicionarRosto(poseFoto, false);
  o3d.desenharRosto();
}

// ---------- Tirar foto e compartilhar ----------
const janela = $("#janelaFoto");
let arquivoFoto = null, urlFoto = null;

function tirarFoto() {
  if (modo === "camera") o3d.desenharRosto(); else desenharFoto();
  const junta = document.createElement("canvas");
  junta.width = tela.width; junta.height = tela.height;
  const j = junta.getContext("2d");
  j.drawImage(tela, 0, 0);
  j.drawImage(tela3d, 0, 0, junta.width, junta.height);
  junta.toBlob((blob) => {
    if (!blob) return;
    if (urlFoto) URL.revokeObjectURL(urlFoto);
    urlFoto = URL.createObjectURL(blob);
    arquivoFoto = new File([blob], "otica-do-ceara-provador.jpg", { type: "image/jpeg" });
    $("#fotoResultado").src = urlFoto;
    $("#btnBaixar").href = urlFoto;
    if (janela.showModal) janela.showModal(); else janela.setAttribute("open", "");
  }, "image/jpeg", 0.9);
}

async function compartilhar() {
  const texto = `Olá! Experimentei no provador do site o modelo ${window.textoEscolha()}. Qual o preço?`;
  if (arquivoFoto && navigator.canShare && navigator.canShare({ files: [arquivoFoto] })) {
    try { await navigator.share({ files: [arquivoFoto], text: texto }); return; }
    catch (e) { if (e && e.name === "AbortError") return; }
  }
  window.abrirZap(texto + " (vou mandar a foto)", "provador_foto");
}
function fecharJanela() { if (janela.close) janela.close(); else janela.removeAttribute("open"); }

// ---------- Eventos ----------
$("#btnCamera").addEventListener("click", abrirCamera);
$("#btnFoto").addEventListener("click", () => $("#arquivoFoto").click());
$("#arquivoFoto").addEventListener("change", (e) => { usarFoto(e.target.files[0]); e.target.value = ""; });
$("#btnTirar").addEventListener("click", tirarFoto);
$("#btnFechar").addEventListener("click", voltarVitrine);
$("#btnCompartilhar").addEventListener("click", compartilhar);
$("#btnFecharJanela").addEventListener("click", fecharJanela);
document.addEventListener("visibilitychange", () => {
  if (document.hidden && modo === "camera") voltarVitrine();
});

// Ganchos de teste (usados só no desenvolvimento)
window.__provador = { usarFoto, get o3d() { return o3d; } };
