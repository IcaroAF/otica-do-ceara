/*
 * CATÁLOGO DO PROVADOR 3D
 * -------------------------------------------------------------
 * Cada modelo = um arquivo .glb em /modelos (peças "Armacao" e "Lentes").
 * Cada cor descreve:
 *   armacao: cor da frente  { cor, metal (0–1), rug (rugosidade 0–1), padrao? }
 *   haste:   cor das hastes (opcional; se faltar, usa a da armação)
 *   ponta:   cor da ponteira, a parte atrás da orelha (opcional)
 *   lente:   { topo, base, op: [opacidade topo, opacidade base], espelho? }
 *            topo = base → lente lisa; diferentes → degradê.
 * padrao: "tartaruga" | "tartaruga-claro" | "marmore" (só a parte de baixo da frente)
 * ajuste (opcional): largura (1 = largura do rosto), altura (sobe/desce), prof
 * categoria: "masculino" | "feminino" | "unissex" | "infantil" | "utilitarios"
 * tipo: "grau" (armação para lentes de grau) | "sol"
 * fotos (opcional): fotos reais; se faltar, usa img/fotos/<id>.webp
 * armacao.degrade (opcional): cor da parte de baixo da frente (degradê de cima para baixo)
 */
(function () {
  // Acabamentos reutilizados
  const PRETO_METAL = { cor: "#1c1c1e", metal: 0.55, rug: 0.32 };
  const GRAFITE = { cor: "#55585e", metal: 0.95, rug: 0.28 };
  const DOURADO = { cor: "#d4ab62", metal: 1, rug: 0.24 };
  const PRATA = { cor: "#cfd3d8", metal: 1, rug: 0.22 };
  const ROSE = { cor: "#cf9f80", metal: 1, rug: 0.26 };
  const PRETO_FOSCO = { cor: "#161616", metal: 0, rug: 0.72 };
  const PRETO_BRILHO = { cor: "#0f0f10", metal: 0, rug: 0.18 };
  const ACETATO_PRETO = { cor: "#141414", metal: 0, rug: 0.3 };

  const lisa = (cor, op = 0.88) => ({ topo: cor, base: cor, op: [op, op] });
  const degrade = (topo, base, op = [0.92, 0.4]) => ({ topo, base, op });
  const espelho = (topo, base) => ({ topo, base, op: [0.95, 0.9], espelho: true });

  window.CATALOGO = [
    {
      id: "aviador",
      categoria: "masculino",
      tipo: "sol",
      ref: "ZXD9037",
      nome: "Aviador Clássico",
      arquivo: "modelos/aviador.glb",
      hasteZ: -0.24,
      ajuste: { largura: 1.06 },
      cores: [
        { nome: "Preto · lente cinza", armacao: PRETO_METAL, haste: ACETATO_PRETO, lente: lisa("#303338", 0.9) },
        { nome: "Grafite · degradê cinza", armacao: GRAFITE, haste: ACETATO_PRETO, lente: degrade("#34343e", "#b9b6c4") },
        { nome: "Dourado · degradê marrom", armacao: DOURADO, haste: ACETATO_PRETO, lente: degrade("#563421", "#e2b48c") },
        { nome: "Prata · degradê azul", armacao: PRATA, haste: ACETATO_PRETO, lente: degrade("#2d3a58", "#a9bcd9") },
      ],
    },
    {
      id: "zxd9085",
      categoria: "feminino",
      tipo: "sol",
      ref: "ZXD9085",
      nome: "Aviador Dourado",
      arquivo: "modelos/zxd9085.glb",
      hasteZ: -0.24,
      ajuste: { largura: 1.05 },
      cores: [
        { nome: "Dourado · cinza escuro", armacao: DOURADO, lente: lisa("#353837", 0.9) },
        { nome: "Dourado · degradê marrom", armacao: DOURADO, lente: degrade("#7d4122", "#f1cdb0") },
        { nome: "Dourado · lente transparente", armacao: DOURADO, lente: lisa("#ffffff", 0.08) },
        { nome: "Dourado · âmbar claro", armacao: DOURADO, lente: lisa("#e6c58f", 0.42) },
        { nome: "Dourado · pêssego", armacao: DOURADO, lente: lisa("#eba67c", 0.38) },
        { nome: "Dourado · degradê lilás", armacao: DOURADO, lente: degrade("#47424f", "#d6cdd5") },
      ],
    },
    {
      id: "adt029",
      categoria: "masculino",
      tipo: "sol",
      ref: "AD-T029",
      nome: "Hexagonal Metal",
      arquivo: "modelos/adt029.glb",
      hasteZ: -0.2,
      ajuste: { largura: 1.02 },
      cores: [
        { nome: "Preto · lente cinza", armacao: PRETO_METAL, haste: ACETATO_PRETO, ponta: { cor: "#c8291f", metal: 0, rug: 0.3 }, lente: lisa("#3a3d42", 0.9) },
        { nome: "Grafite · degradê cinza", armacao: GRAFITE, haste: { cor: "#2c3034", metal: 0, rug: 0.3 }, ponta: { cor: "#c8291f", metal: 0, rug: 0.3 }, lente: degrade("#3a3944", "#aeabb9") },
        { nome: "Dourado · degradê marrom", armacao: DOURADO, haste: { cor: "#5b301d", metal: 0, rug: 0.35 }, ponta: { cor: "#c8291f", metal: 0, rug: 0.3 }, lente: degrade("#5a3320", "#dcab7e") },
        { nome: "Dourado · lente verde", armacao: DOURADO, haste: { cor: "#f2f2f0", metal: 0, rug: 0.3 }, ponta: { cor: "#c8291f", metal: 0, rug: 0.3 }, lente: lisa("#2c4630", 0.9) },
        { nome: "Prata · degradê azul", armacao: PRATA, haste: { cor: "#1e2733", metal: 0, rug: 0.3 }, ponta: { cor: "#c8291f", metal: 0, rug: 0.3 }, lente: degrade("#2d3a56", "#93a9c9") },
      ],
    },
    {
      id: "zxd9110",
      categoria: "unissex",
      tipo: "sol",
      ref: "ZXD9110",
      nome: "Hexagonal Ponte Dupla",
      arquivo: "modelos/zxd9110.glb",
      hasteZ: -0.22,
      ponteiraZ: -1.45,
      ajuste: { largura: 1.02 },
      cores: [
        { nome: "Prata · cinza escuro", armacao: PRATA, ponta: ACETATO_PRETO, lente: lisa("#2c2f33", 0.92) },
        { nome: "Dourado · vinho", armacao: DOURADO, ponta: ACETATO_PRETO, lente: degrade("#5f2f2c", "#a8706a", [0.92, 0.75]) },
        { nome: "Prata · marrom fumê", armacao: PRATA, ponta: ACETATO_PRETO, lente: lisa("#6a6155", 0.82) },
        { nome: "Preto · cinza escuro", armacao: PRETO_METAL, ponta: ACETATO_PRETO, lente: lisa("#2c2f33", 0.92) },
        { nome: "Dourado · cinza escuro", armacao: DOURADO, ponta: ACETATO_PRETO, lente: lisa("#2c2f33", 0.92) },
        { nome: "Preto · pêssego claro", armacao: PRETO_METAL, ponta: ACETATO_PRETO, lente: lisa("#f0c3a0", 0.4) },
      ],
    },
    {
      id: "zxd9104",
      categoria: "masculino",
      tipo: "sol",
      ref: "ZXD9104",
      nome: "Oval com Mola",
      arquivo: "modelos/zxd9104.glb",
      hasteZ: -0.3,
      ponteiraZ: -1.5,
      ajuste: { largura: 1.02 },
      cores: [
        { nome: "Grafite · degradê lilás", armacao: GRAFITE, ponta: ACETATO_PRETO, lente: degrade("#47395a", "#c8bcd8") },
        { nome: "Preto · cinza escuro", armacao: PRETO_METAL, ponta: ACETATO_PRETO, lente: lisa("#2a2c2f", 0.92) },
        { nome: "Preto · verde G15", armacao: PRETO_METAL, ponta: ACETATO_PRETO, lente: lisa("#2d3f31", 0.92) },
        { nome: "Rosê · marrom", armacao: ROSE, ponta: ACETATO_PRETO, lente: degrade("#6a391f", "#c88b5c", [0.92, 0.7]) },
      ],
    },
    {
      id: "hj3009",
      categoria: "feminino",
      tipo: "sol",
      ref: "HJ3009",
      nome: "Redondo Acetato",
      arquivo: "modelos/hj3009.glb",
      hasteZ: -0.2,
      ajuste: { largura: 1.0 },
      cores: [
        { nome: "Preto mármore · degradê azul e âmbar", armacao: { ...PRETO_BRILHO, padrao: "marmore" }, haste: PRETO_BRILHO, lente: degrade("#2c3a52", "#c9a067", [0.92, 0.7]) },
        { nome: "Cinza mármore · degradê cinza", armacao: { cor: "#8b9096", metal: 0, rug: 0.2, padrao: "marmore" }, haste: { cor: "#8b9096", metal: 0, rug: 0.2 }, lente: degrade("#3b3843", "#bab3ba") },
        { nome: "Rosa mármore · degradê rosa", armacao: { cor: "#e3a79c", metal: 0, rug: 0.2, padrao: "marmore" }, haste: { cor: "#e3a79c", metal: 0, rug: 0.2 }, lente: degrade("#47415a", "#e2a196") },
        { nome: "Tartaruga · degradê marrom", armacao: { cor: "#5a2f12", metal: 0, rug: 0.18, padrao: "tartaruga" }, lente: degrade("#47291a", "#c58f60") },
        { nome: "Preto · degradê cinza", armacao: PRETO_BRILHO, lente: degrade("#25272e", "#9a9cab") },
        { nome: "Preto · cinza escuro", armacao: PRETO_BRILHO, lente: lisa("#222428", 0.93) },
      ],
    },
    {
      id: "sport_wrap",
      categoria: "utilitarios",
      tipo: "sol",
      ref: "",
      nome: "Esportivo",
      arquivo: "modelos/sport_wrap.glb",
      hasteZ: -0.55,
      ajuste: { largura: 1.1 },
      cores: [
        { nome: "Preto fosco · cinza", armacao: PRETO_FOSCO, lente: lisa("#2b2d30", 0.93) },
        { nome: "Branco · cinza", armacao: { cor: "#f0efec", metal: 0, rug: 0.45 }, lente: lisa("#2b2d30", 0.93) },
        { nome: "Verde translúcido · marrom", armacao: { cor: "#6f8f22", metal: 0, rug: 0.2, op: 0.82 }, lente: lisa("#673b1c", 0.92) },
        { nome: "Tartaruga · cinza", armacao: { cor: "#3a2414", metal: 0, rug: 0.25, padrao: "tartaruga" }, lente: lisa("#2b2d30", 0.93) },
        { nome: "Azul translúcido · espelhado azul", armacao: { cor: "#1d4ea8", metal: 0, rug: 0.2, op: 0.85 }, lente: espelho("#1f7fd8", "#5fd2ff") },
        { nome: "Preto · espelhado fogo", armacao: PRETO_FOSCO, lente: espelho("#ff3a1a", "#ffb01f") },
        { nome: "Tartaruga claro · espelhado dourado", armacao: { cor: "#8a6a35", metal: 0, rug: 0.22, padrao: "tartaruga-claro" }, lente: espelho("#c7b21f", "#7fa02c") },
        { nome: "Creme · marrom", armacao: { cor: "#ebe0cb", metal: 0, rug: 0.4 }, lente: lisa("#76461f", 0.92) },
      ],
    },
    {
      id: "sport_shield",
      categoria: "utilitarios",
      tipo: "sol",
      ref: "",
      nome: "Quadrado com Proteção Lateral",
      arquivo: "modelos/sport_shield.glb",
      hasteZ: -0.22,
      ajuste: { largura: 1.04 },
      cores: [
        { nome: "Preto fosco · cinza", armacao: PRETO_FOSCO, lente: lisa("#2a2c2f", 0.93) },
      ],
    },
    {
      id: "glacier",
      categoria: "utilitarios",
      tipo: "sol",
      ref: "",
      nome: "Redondo com Proteção Lateral",
      arquivo: "modelos/glacier.glb",
      hasteZ: -0.22,
      ajuste: { largura: 1.04 },
      cores: [
        { nome: "Preto fosco · cinza", armacao: PRETO_FOSCO, lente: lisa("#2f3236", 0.9) },
      ],
    },
  ];

  // ---------- Armações de grau (fotos reais da loja, nov/2026) ----------
  const CLARA = { nome: "", lente: lisa("#ffffff", 0.07) };
  const PRATA_HASTE = { cor: "#c3c7cc", metal: 0.95, rug: 0.28 };
  const ACET_PRETO = { cor: "#121212", metal: 0, rug: 0.22 };
  const grau = (id, nome, cores, extra = {}) => ({
    id, categoria: "masculino", tipo: "grau", ref: "", nome,
    arquivo: `modelos/${id}.glb`, hasteZ: -0.2, ajuste: { largura: 1.03 },
    cores: cores.map((c) => ({ lente: CLARA.lente, ...c })), ...extra,
  });
  window.CATALOGO.push(
    grau("retangular-preto", "Retangular Preto", [
      { nome: "Preto · hastes prata", armacao: ACET_PRETO, haste: PRATA_HASTE, ponta: ACET_PRETO },
    ], { ponteiraZ: -1.25 }),
    grau("retangular-verde", "Retangular Verde", [
      { nome: "Verde escuro · hastes prata", armacao: { cor: "#1c3a2a", metal: 0, rug: 0.2, op: 0.92 }, haste: PRATA_HASTE, ponta: ACET_PRETO },
    ], { ponteiraZ: -1.25 }),
    grau("quadrado-tartaruga", "Quadrado Tartaruga", [
      { nome: "Tartaruga · hastes marrons", armacao: { cor: "#5a2f12", metal: 0, rug: 0.2, padrao: "tartaruga" }, haste: { cor: "#6b4428", metal: 0, rug: 0.45 } },
    ]),
    grau("sem-aro", "Sem Aro (Parafusado)", [
      { nome: "Lente sem aro · hastes vinho", armacao: { cor: "#1c1c1e", metal: 0.6, rug: 0.3 }, haste: { cor: "#7a2a24", metal: 0, rug: 0.35 }, ponta: ACET_PRETO, lente: lisa("#ffffff", 0.16) },
    ], { ponteiraZ: -1.3 }),
    grau("hastes-caramelo", "Preto com Hastes Caramelo", [
      { nome: "Preto · hastes caramelo", armacao: ACET_PRETO, haste: { cor: "#cf9e6e", metal: 0, rug: 0.5 } },
    ]),
    grau("meio-aro", "Meio Aro Preto", [
      { nome: "Preto fosco · fio de nylon", armacao: { cor: "#202124", metal: 0.6, rug: 0.4 } },
    ]),
    grau("ponte-dupla", "Ponte Dupla Marrom", [
      { nome: "Preto e marrom degradê", armacao: { cor: "#141010", metal: 0, rug: 0.2, degrade: "#7b3c1a" } },
    ]),
    grau("metal-dourado", "Metal Dourado", [
      { nome: "Dourado", armacao: { cor: "#d6b27c", metal: 1, rug: 0.25 } },
    ]),
    grau("hastes-brancas", "Preto com Hastes Brancas", [
      { nome: "Preto fosco · hastes brancas", armacao: { cor: "#161616", metal: 0, rug: 0.6 }, haste: { cor: "#f1f1ee", metal: 0, rug: 0.45 }, ponta: { cor: "#202020", metal: 0, rug: 0.6 } },
    ], { ponteiraZ: -1.2 }),
    grau("retangular-fino", "Retangular Fino Preto", [
      { nome: "Preto · hastes grafite", armacao: { cor: "#141414", metal: 0, rug: 0.3 }, haste: { cor: "#3a3c40", metal: 0.85, rug: 0.35 } },
    ]),
    grau("degrade-azul", "Quadrado Degradê Azul", [
      { nome: "Azul marinho para cristal", armacao: { cor: "#1a2742", metal: 0, rug: 0.18, op: 0.88, degrade: "#dfe7ef" } },
    ]),
  );
})();
