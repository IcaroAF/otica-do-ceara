/* Ótica do Ceará — partes simples do site (sem bibliotecas) */
(function () {
  const C = window.OTICA;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));

  // ---------- Medição (Google Tag Manager / GA4 / Meta) ----------
  // Os eventos ficam no dataLayer. Quando o GTM for instalado, basta criar
  // gatilhos de "Evento personalizado" com estes nomes:
  //   click_whatsapp · open_virtual_tryon · click_maps_route
  window.dataLayer = window.dataLayer || [];
  window.__ouvintesEvento = window.__ouvintesEvento || [];
  const evento = (nome, dados) => {
    try { window.dataLayer.push(Object.assign({ event: nome }, dados)); } catch (_) {}
    window.__ouvintesEvento.forEach((f) => { try { f(nome, dados || {}); } catch (_) {} });
  };
  window.evento = evento;
  const secaoDe = (el) => { const s = el.closest("section[id], header, footer, dialog[id]"); return s ? (s.id || s.tagName.toLowerCase()) : "pagina"; };
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[href]");
    if (!a) return;
    if (a.classList.contains("js-agenda")) evento("click_agendamento", { local: secaoDe(a), pagina: location.pathname });
    else if (a.href.indexOf("wa.me/") > -1) evento("click_whatsapp", { local: secaoDe(a), pagina: location.pathname });
    else if (a.id === "lnkMaps" || a.id === "lnkWaze") evento("click_maps_route", { app: a.id === "lnkMaps" ? "google_maps" : "waze" });
  }, true);

  // ---------- WhatsApp ----------
  const linkZap = (msg) => `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(msg)}`;
  window.linkZap = linkZap;
  // Abre o WhatsApp em outra aba/app, sem tirar a pessoa do site
  const abrirZap = (msg, local) => {
    evento("click_whatsapp", { local: local || "botao", pagina: location.pathname });
    const w = window.open(linkZap(msg), "_blank");
    if (w) { try { w.opener = null; } catch (_) {} }
    else window.location.href = linkZap(msg); // navegador bloqueou a nova aba
  };
  window.abrirZap = abrirZap;
  const novaAba = (a) => { a.target = "_blank"; a.rel = "noopener"; };
  $$(".js-zap").forEach((a) => { a.href = linkZap(a.dataset.msg || "Olá!"); novaAba(a); });
  $$(".js-zap-modelo, #promoLink").forEach(novaAba);
  $$(".js-zap-num").forEach((e) => (e.textContent = C.whatsappExibicao));
  $$(".js-tel-num").forEach((e) => (e.textContent = C.telefoneExibicao));

  // ---------- Último óculos escolhido no provador (provador.html) ----------
  // O provador guarda o modelo escolhido; a receita da página inicial usa.
  const ultimoModelo = (() => { try { return localStorage.getItem("modelo-escolhido") || ""; } catch (_) { return ""; } })();
  const campoModelo = $("#campoModelo");
  if (campoModelo && ultimoModelo) {
    campoModelo.hidden = false;
    const n = $(".js-escolhido-completo"); if (n) n.textContent = ultimoModelo;
  }

  // ---------- Agendamento (Google Agenda): link vem do config ----------
  if (C.agendamento) $$(".js-agenda").forEach((a) => { a.href = C.agendamento; a.target = "_blank"; a.rel = "noopener"; });

  // ---------- Chamada do provador (página inicial): quantidade por categoria ----------
  const teaser = $("#teaserCats");
  if (teaser && window.CATALOGO) {
    $$("a", teaser).forEach((a) => {
      const cat = a.getAttribute("href").split("#")[1];
      const n = window.CATALOGO.filter((m) => m.categoria === cat).length;
      const sm = document.createElement("small");
      sm.textContent = n ? n : "em breve";
      a.appendChild(sm);
    });
  }

  // ---------- Vitrine do topo: troca o óculos a cada 3 s ----------
  const vitrine = $("#heroVitrine");
  if (vitrine) {
    const fotos = $$("img", vitrine);
    let atual = 0;
    const calmo = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!calmo) setInterval(() => {
      if (document.hidden || vitrine.offsetParent === null) return;
      fotos[atual].classList.remove("ativo");
      atual = (atual + 1) % fotos.length;
      fotos[atual].classList.add("ativo");
    }, 3200);
    // Tocar na vitrine abre o provador já com aquele óculos
    vitrine.addEventListener("click", () => { vitrine.href = "provador.html#" + fotos[atual].dataset.modelo; });
  }

  // ---------- Receita ----------
  const form = $("#formReceita");
  if (form) form.addEventListener("submit", (e) => {
    e.preventDefault();
    const nome = form.nome.value.trim();
    const campoNome = form.nome.closest(".campo");
    if (!nome) {
      campoNome.classList.add("invalido");
      $(".erro", campoNome).hidden = false;
      form.nome.focus();
      return;
    }
    campoNome.classList.remove("invalido");
    $(".erro", campoNome).hidden = true;

    let msg = `Olá, ${C.nome}! Meu nome é ${nome}. Quero um orçamento de ${form.tipo.value}.`;
    if (ultimoModelo && form.usarModelo.checked) {
      msg += ` Gostei do modelo ${ultimoModelo} no provador do site.`;
    }
    msg += ` Vou mandar a foto da minha receita agora.`;
    abrirZap(msg, "receita");
  });

  // ---------- Endereço e contato ----------
  const E = C.endereco;
  const txt = (sel, v) => $$(sel).forEach((el) => (el.textContent = v));
  txt(".js-rua", E.rua);
  txt(".js-complemento", E.complemento || "");
  txt(".js-bairro", `${E.bairro} · ${E.cidade}, ${E.uf}${E.cep ? " · CEP " + E.cep : ""}`);
  txt(".js-local-curto", `${E.bairro} · ${E.cidade}, ${E.uf}`);
  txt(".js-endereco-completo", `${E.rua}, ${E.complemento}, ${E.bairro}, ${E.cidade}, ${E.uf}`);
  txt(".js-ano", new Date().getFullYear());
  if (C.instagram) {
    const ig = $(".js-insta");
    ig.href = `https://instagram.com/${C.instagram}`;
    ig.textContent = `@${C.instagram} no Instagram`;
    ig.hidden = false;
  }

  const H = C.horarios;
  const ordem = [1, 2, 3, 4, 5, 6, 0];
  if ($("#localizacao")) {
    const busca = encodeURIComponent(C.mapaBusca);
    $("#lnkMaps").href = `https://www.google.com/maps/search/?api=1&query=${busca}`;
    $("#lnkWaze").href = `https://waze.com/ul?q=${busca}&navigate=yes`;
    $("#lnkLigar").href = `tel:+${C.telefone}`;

    $("#btnMapa").addEventListener("click", () => {
      const f = document.createElement("iframe");
      f.src = `https://maps.google.com/maps?q=${busca}&z=17&output=embed`;
      f.title = "Mapa da Ótica do Ceará";
      f.loading = "lazy";
      f.referrerPolicy = "no-referrer-when-downgrade";
      $("#mapa").replaceChildren(f);
    });

    // ---------- Horários ----------
    const dl = $("#horarios");
    const dias = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];

    if (!H) {
      const dd = document.createElement("dd");
      dd.className = "sem-horario";
      dd.innerHTML = `Consulte o horário pelo <a href="${linkZap("Olá! Qual o horário de funcionamento da loja?")}" target="_blank" rel="noopener">WhatsApp</a>.`;
      dl.append(dd);
    } else {
      const agora = (() => {
        try {
          const p = new Intl.DateTimeFormat("en-US", {
            timeZone: C.fusoHorario, weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
          }).formatToParts(new Date());
          const v = Object.fromEntries(p.map((x) => [x.type, x.value]));
          return { dia: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(v.weekday), min: +v.hour * 60 + +v.minute };
        } catch (_) {
          const d = new Date();
          return { dia: d.getDay(), min: d.getHours() * 60 + d.getMinutes() };
        }
      })();
      const paraMin = (h) => { const [a, b] = h.split(":").map(Number); return a * 60 + b; };
      const fmt = (h) => h.replace(":00", "h").replace(":", "h");
      const grupos = [];
      ordem.forEach((d) => {
        const h = H[d];
        const chave = Array.isArray(h) ? h.join("-") : h === "domicilio" ? "domicilio" : "fechado";
        const ult = grupos[grupos.length - 1];
        if (ult && ult.chave === chave) ult.dias.push(d);
        else grupos.push({ chave, h, dias: [d] });
      });
      grupos.forEach((g) => {
        const ult = dias[g.dias[g.dias.length - 1]].toLowerCase();
        const nome = g.dias.length > 2 ? `${dias[g.dias[0]]} a ${ult}`
          : g.dias.length === 2 ? `${dias[g.dias[0]]} e ${ult}`
          : dias[g.dias[0]];
        const dt = document.createElement("dt");
        const dd = document.createElement("dd");
        dt.textContent = nome;
        dd.textContent = Array.isArray(g.h) ? `${fmt(g.h[0])} às ${fmt(g.h[1])}`
          : g.h === "domicilio" ? "Só atendimento a domicílio" : "Fechado";
        if (g.h === "domicilio") dd.classList.add("domicilio");
        if (g.dias.includes(agora.dia)) { dt.classList.add("hoje"); dd.classList.add("hoje"); }
        dl.append(dt, dd);
      });
      const hoje = H[agora.dia];
      const st = $("#statusLoja");
      st.hidden = false;
      if (hoje === "domicilio") {
        st.textContent = "Loja fechada hoje · atendimento a domicílio pelo WhatsApp";
        st.classList.add("casa");
      } else if (Array.isArray(hoje) && agora.min >= paraMin(hoje[0]) && agora.min < paraMin(hoje[1])) {
        st.textContent = `Aberto agora · fecha às ${fmt(hoje[1])}`;
        st.classList.add("sim");
      } else {
        let texto = "Fechado agora";
        for (let i = 0; i < 7; i++) {
          const d = (agora.dia + i) % 7;
          const h = H[d];
          if (!Array.isArray(h) || (i === 0 && agora.min >= paraMin(h[0]))) continue;
          texto += i === 0 ? ` · abre hoje às ${fmt(h[0])}` : i === 1 ? ` · abre amanhã às ${fmt(h[0])}` : ` · abre ${dias[d].toLowerCase()} às ${fmt(h[0])}`;
          break;
        }
        st.textContent = texto;
        st.classList.add("nao");
      }
    }
  }

  // (Dados para o Google: ficam fixos no <head> do index.html, em JSON-LD)

  // ---------- Popup de campanha (uma vez por aparelho) ----------
  (function () {
    const P = C.promo;
    const caixa = $("#promo");
    if (!P || !P.ativo || !caixa || !caixa.showModal) return;
    if (P.ate && Date.now() > new Date(P.ate).getTime()) return;
    const chave = "promo-vista:" + P.id;
    try { if (localStorage.getItem(chave)) return; } catch (_) { /* sem armazenamento: mostra mesmo assim */ }

    const img = $("#promoImg");
    img.src = P.imagem;
    img.alt = P.descricao || "";
    $("#promoLink").href = linkZap(P.mensagem || "Olá! Vi a oferta no site.");

    const marcarVista = () => { try { localStorage.setItem(chave, "1"); } catch (_) {} };
    const fechar = () => { marcarVista(); caixa.close(); };
    $("#promoFechar").addEventListener("click", fechar);
    $("#promoDepois").addEventListener("click", fechar);
    $("#promoLink").addEventListener("click", () => { marcarVista(); setTimeout(() => caixa.close(), 300); });
    caixa.addEventListener("cancel", marcarVista); // tecla Esc
    caixa.addEventListener("click", (e) => { if (e.target === caixa) fechar(); }); // toque fora

    // Espera a imagem carregar e um instante depois da abertura do site
    // (e espera o aviso de cookies ser respondido, para não abrir dois avisos juntos)
    const tentar = () => {
      if (document.querySelector("dialog[open], .cookies")) return setTimeout(tentar, 500);
      caixa.showModal();
    };
    const abrir = () => setTimeout(tentar, 1200);
    if (img.complete) abrir(); else img.addEventListener("load", abrir, { once: true });
  })();
})();
