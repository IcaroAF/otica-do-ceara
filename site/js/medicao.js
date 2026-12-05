/*
 * MEDIÇÃO — Google Analytics 4 e Pixel da Meta, com aviso de cookies (LGPD)
 * Os códigos ficam em js/config.js → medicao. Nada é carregado antes de o
 * visitante tocar em "Aceitar". A escolha fica guardada no aparelho.
 *
 * Eventos enviados:
 *   click_whatsapp     → GA4 "click_whatsapp"     · Meta "Contact"
 *   open_virtual_tryon → GA4 "open_virtual_tryon" · Meta "OpenVirtualTryon" (personalizado)
 *   click_maps_route   → GA4 "click_maps_route"   · Meta "FindLocation"
 *   click_agendamento  → GA4 "click_agendamento"  · Meta "Schedule"
 */
(function () {
  const M = (window.OTICA && window.OTICA.medicao) || {};
  const ga4 = (M.ga4 || "").trim();
  const pixel = (M.metaPixel || "").trim();
  if (!ga4 && !pixel) return; // nada configurado: nem mostra o aviso

  const CHAVE = "cookies-medicao";
  const ler = () => { try { return localStorage.getItem(CHAVE); } catch (_) { return null; } };
  const gravar = (v) => { try { localStorage.setItem(CHAVE, v); } catch (_) {} };

  let ligado = false;
  function ligar() {
    if (ligado) return; ligado = true;

    if (ga4) {
      const s = document.createElement("script");
      s.async = true; s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(ga4);
      document.head.appendChild(s);
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag("js", new Date());
      window.gtag("config", ga4, { anonymize_ip: true });
    }

    if (pixel) {
      /* código padrão do Pixel da Meta */
      !function (f, b, e, v, n, t, s) {
        if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
        if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = [];
        t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
      }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
      window.fbq("init", pixel);
      window.fbq("track", "PageView");
    }

    window.__ouvintesEvento = window.__ouvintesEvento || [];
    window.__ouvintesEvento.push((nome, dados) => {
      if (window.gtag && ga4) window.gtag("event", nome, dados);
      if (window.fbq && pixel) {
        if (nome === "click_whatsapp") window.fbq("track", "Contact", { content_name: dados.local || "" });
        else if (nome === "click_maps_route") window.fbq("track", "FindLocation");
        else if (nome === "click_agendamento") window.fbq("track", "Schedule", { content_name: dados.local || "" });
        else if (nome === "open_virtual_tryon") window.fbq("trackCustom", "OpenVirtualTryon", { modelo: dados.modelo || "", categoria: dados.categoria || "" });
      }
    });
  }

  const escolha = ler();
  if (escolha === "sim") return ligar();
  if (escolha === "nao") return;

  // ---------- Aviso de cookies ----------
  const aviso = document.createElement("div");
  aviso.className = "cookies";
  aviso.setAttribute("role", "dialog");
  aviso.setAttribute("aria-label", "Aviso de cookies");
  aviso.innerHTML =
    '<p>Usamos cookies para contar visitas e melhorar nossos anúncios. Você aceita?</p>' +
    '<div class="cookies-botoes"><button type="button" class="cookies-nao">Recusar</button>' +
    '<button type="button" class="cookies-sim">Aceitar</button></div>';
  const fechar = (v) => {
    gravar(v); aviso.remove(); document.body.classList.remove("com-cookies");
    if (v === "sim") ligar();
  };
  aviso.querySelector(".cookies-sim").addEventListener("click", () => fechar("sim"));
  aviso.querySelector(".cookies-nao").addEventListener("click", () => fechar("nao"));
  // Aparece logo ao abrir o site (0,4 s). O popup de campanha espera este aviso ser respondido.
  // Se algum popup já estiver aberto, espera ele fechar, para não abrir dois avisos juntos.
  function mostrar() {
    if (document.querySelector("dialog[open]")) return setTimeout(mostrar, 300);
    document.body.appendChild(aviso);
    document.body.classList.add("com-cookies");
  }
  setTimeout(mostrar, 400);
})();
