/*
 * PÁGINA DO PROVADOR — lista por categoria + detalhe do modelo
 * Endereços:  provador.html#masculino   → lista da categoria
 *             provador.html#<id-modelo> → detalhe do modelo (ex.: #hj3009)
 * O 3D e a câmera ficam em provador.js (só carregam quando a pessoa pede).
 */
(function () {
  const C = window.OTICA;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const LISTA = window.CATALOGO;

  const CATEGORIAS = [
    { id: "masculino", nome: "Masculino", vazio: "masculinos" },
    { id: "feminino", nome: "Feminino", vazio: "femininos" },
    { id: "unissex", nome: "Unissex", vazio: "unissex" },
    { id: "infantil", nome: "Infantil", vazio: "infantis" },
    { id: "utilitarios", nome: "Utilitários", vazio: "utilitários (esportivos e de proteção)" },
  ];
  const TIPOS = { grau: "Óculos de grau", sol: "Óculos de sol" };
  const foto = (m, i = 0) => (m.fotos && m.fotos[i]) || `img/fotos/${m.id}.webp`;
  const fotoP = (m) => `img/fotos/${m.id}-p.webp`;
  const fotos = (m) => m.fotos || [foto(m)];

  // ---------- Estado compartilhado com provador.js ----------
  const estado = (window.ESTADO = {
    modelo: LISTA[0], cor: LISTA[0].cores[0], escolheu: false,
    vista: "foto", aoTrocar: [], aoMudarVista: [],
  });
  const textoEscolha = () => {
    const m = estado.modelo;
    return `${m.nome}${m.ref ? " (" + m.ref + ")" : ""}${m.cores.length > 1 || estado.cor.nome ? ", cor " + estado.cor.nome : ""}`;
  };
  window.textoEscolha = textoEscolha;

  let categoria = "masculino";
  let tipo = "todos";

  // ---------- Abas de categoria ----------
  const caixaCats = $("#categorias");
  CATEGORIAS.forEach((c) => {
    const n = LISTA.filter((m) => m.categoria === c.id).length;
    const b = document.createElement("button");
    b.type = "button"; b.className = "pv-cat"; b.dataset.cat = c.id;
    b.setAttribute("role", "tab");
    b.innerHTML = `${c.nome}<small>${n || "em breve"}</small>`;
    b.addEventListener("click", () => irPara(c.id));
    caixaCats.appendChild(b);
  });

  // ---------- Cartão de modelo ----------
  function cartao(m) {
    const li = document.createElement("li");
    const a = document.createElement("a");
    a.className = "pv-card"; a.href = "#" + m.id;
    a.innerHTML = `<span class="pv-card-foto"><img src="${fotoP(m)}" alt="${m.nome}" loading="lazy" width="440" height="330"></span>
      <span class="pv-card-txt"><b>${m.nome}</b>
      <small>${TIPOS[m.tipo] || ""}${m.cores.length > 1 ? " · " + m.cores.length + " cores" : ""}</small></span>`;
    li.appendChild(a);
    return li;
  }

  // ---------- Lista ----------
  function mostrarLista() {
    const cat = CATEGORIAS.find((c) => c.id === categoria);
    $$(".pv-cat", caixaCats).forEach((b) => b.setAttribute("aria-selected", b.dataset.cat === categoria ? "true" : "false"));
    const daCat = LISTA.filter((m) => m.categoria === categoria);

    // filtro grau/sol, só quando a categoria tem os dois
    const temTipos = new Set(daCat.map((m) => m.tipo));
    const caixaTipos = $("#tipos");
    caixaTipos.hidden = temTipos.size < 2;
    if (caixaTipos.hidden) tipo = "todos";
    caixaTipos.innerHTML = "";
    if (!caixaTipos.hidden) {
      [["todos", "Todos"], ["grau", "De grau"], ["sol", "De sol"]].forEach(([id, nome]) => {
        const b = document.createElement("button");
        b.type = "button"; b.className = "pv-tipo"; b.textContent = nome;
        b.setAttribute("aria-pressed", tipo === id ? "true" : "false");
        b.addEventListener("click", () => { tipo = id; mostrarLista(); });
        caixaTipos.appendChild(b);
      });
    }

    const itens = daCat.filter((m) => tipo === "todos" || m.tipo === tipo);
    const grade = $("#grade");
    grade.replaceChildren(...itens.map(cartao));
    grade.hidden = !itens.length;

    const vazio = $("#vazio");
    vazio.hidden = itens.length > 0;
    if (!itens.length) {
      $("#vazioTitulo").textContent = `Em breve, modelos ${cat.vazio} no provador`;
      $("#vazioTexto").textContent =
        "Ainda estamos fotografando essas armações. Enquanto isso, chame a gente no WhatsApp que mostramos os modelos da loja.";
      $("#vazioZap").href = window.linkZap(`Olá! Quero ver os modelos ${cat.vazio} de óculos que vocês têm na loja.`);
    }
    $("#lista").hidden = false;
    $("#detalhe").hidden = true;
    document.title = `${cat.nome}: Provador virtual | Ótica do Ceará`;
  }

  // ---------- Detalhe ----------
  // bolinha de cor: armação em cima, lente embaixo (lente transparente → cor da haste)
  const amostra = (c) => {
    const a = c.armacao.cor;
    const l = c.lente && c.lente.op[0] > 0.3 ? c.lente.topo : (c.haste ? c.haste.cor : c.armacao.degrade || "#e9eef2");
    return `linear-gradient(135deg, ${a} 0 50%, ${l} 50% 100%)`;
  };

  function mostrarDetalhe(m) {
    estado.modelo = m;
    estado.cor = m.cores[0];
    estado.escolheu = true;
    categoria = m.categoria;
    const cat = CATEGORIAS.find((c) => c.id === m.categoria);

    $("#voltarTexto").textContent = `Ver todos: ${cat.nome}`;
    $(".js-ref").textContent = m.ref ? `Ref. ${m.ref}` : "";
    $(".js-nome-modelo").textContent = m.nome;
    $("#dTags").innerHTML = `<span>${cat.nome}</span>${m.tipo ? `<span>${TIPOS[m.tipo]}</span>` : ""}`;

    // fotos reais
    const lista = fotos(m);
    $("#palcoFoto").src = lista[0];
    $("#palcoFoto").alt = `Foto real do modelo ${m.nome}`;
    const minis = $("#miniaturas");
    minis.hidden = lista.length < 2;
    minis.replaceChildren(...lista.map((src, i) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "pv-mini"; b.setAttribute("aria-label", `Foto ${i + 1}`);
      b.setAttribute("aria-pressed", i === 0 ? "true" : "false");
      b.innerHTML = `<img src="${src}" alt="" loading="lazy">`;
      b.addEventListener("click", () => {
        $("#palcoFoto").src = src; mudarVista("foto");
        $$(".pv-mini", minis).forEach((x) => x.setAttribute("aria-pressed", x === b ? "true" : "false"));
      });
      return b;
    }));

    // cores
    const caixa = $("#listaCores");
    caixa.hidden = m.cores.length < 2;
    caixa.replaceChildren(...m.cores.map((c, i) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "cor";
      b.setAttribute("role", "radio"); b.setAttribute("aria-label", c.nome); b.title = c.nome;
      b.style.background = amostra(c);
      b.addEventListener("click", () => {
        estado.cor = m.cores[i];
        if (i > 0 && estado.vista === "foto" && !$("#palco").classList.contains("ao-vivo")) mudarVista("3d");
        atualizar();
      });
      return b;
    }));

    // parecidos: mesma categoria e tipo
    const outros = LISTA.filter((x) => x !== m && x.categoria === m.categoria)
      .sort((a, b) => (b.tipo === m.tipo) - (a.tipo === m.tipo)).slice(0, 4);
    $("#parecidos").replaceChildren(...outros.map(cartao));
    $("#parecidosTitulo").hidden = !outros.length;

    mudarVista("foto");
    $("#lista").hidden = true;
    $("#detalhe").hidden = false;
    document.title = `${m.nome}: Provador virtual | Ótica do Ceará`;
    atualizar();
    window.scrollTo(0, 0);
  }

  function atualizar() {
    const m = estado.modelo;
    $(".js-nome-cor").textContent = estado.cor.nome;
    $$("#listaCores .cor").forEach((b, i) => b.setAttribute("aria-checked", m.cores[i] === estado.cor ? "true" : "false"));
    $(".js-zap-modelo").href = window.linkZap(
      `Olá! Vi no provador do site o modelo ${textoEscolha()} e gostei. Qual o preço e as formas de pagamento?`
    );
    try { localStorage.setItem("modelo-escolhido", textoEscolha()); } catch (_) {}
    estado.aoTrocar.forEach((fn) => fn(estado));
  }

  // ---------- Foto real × 3D ----------
  function mudarVista(v) {
    estado.vista = v;
    const palco = $("#palco");
    palco.classList.toggle("vista-foto", v === "foto");
    $$(".pv-vistas button").forEach((b) => b.setAttribute("aria-selected", b.dataset.vista === v ? "true" : "false"));
    $("#nota3d").hidden = v === "foto";
    estado.aoMudarVista.forEach((fn) => fn(v));
  }
  $$(".pv-vistas button").forEach((b) => b.addEventListener("click", () => mudarVista(b.dataset.vista)));
  // Provar no rosto também mostra o aviso de simulação
  const provou = (origem) => {
    $("#nota3d").hidden = false;
    if (window.evento) window.evento("open_virtual_tryon", { origem, modelo: estado.modelo.id, categoria: estado.modelo.categoria });
  };
  $("#btnCamera").addEventListener("click", () => provou("camera"));
  $("#btnFoto").addEventListener("click", () => provou("foto"));

  // ---------- Navegação pelo endereço (#) ----------
  function irPara(destino) { if (location.hash !== "#" + destino) location.hash = destino; else rota(); }
  $("#btnVoltar").addEventListener("click", () => irPara(categoria));

  function rota() {
    const h = decodeURIComponent(location.hash.slice(1));
    const m = LISTA.find((x) => x.id === h);
    if (m) return mostrarDetalhe(m);
    if (CATEGORIAS.some((c) => c.id === h)) categoria = h;
    tipo = "todos";
    mostrarLista();
    window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", rota);
  rota();
})();
