/*
 * ============================================================
 *  CONFIGURAÇÃO DA ÓTICA — edite só este arquivo
 * ============================================================
 */
window.OTICA = {
  nome: "Ótica do Ceará",
  slogan: "Tradição e Estilo desde 1986",

  // WhatsApp: 55 + DDD + número, só dígitos
  whatsapp: "5571992613792",
  whatsappExibicao: "(71) 99261-3792",
  // Telefone para ligação
  telefone: "5571988615619",
  telefoneExibicao: "(71) 98861-5619",

  endereco: {
    rua: "Rua do Tesouro, nº 82",
    complemento: "Sala 514, Edifício Bahia",
    bairro: "Centro Histórico",
    cidade: "Salvador",
    uf: "BA",
    cep: "40026-028",
  },

  // Texto que o Google Maps/Waze vão buscar
  mapaBusca: "Rua do Tesouro, 82, Edifício Bahia, Centro Histórico, Salvador - BA",

  // Horários da loja: 0 = domingo ... 6 = sábado.
  //   ["08:00","17:00"] = loja aberta nesse horário
  //   "domicilio"       = loja fechada, só atendimento a domicílio
  //   null              = fechado
  horarios: {
    0: "domicilio",
    1: ["08:00", "17:00"],
    2: ["08:00", "17:00"],
    3: ["08:00", "17:00"],
    4: ["08:00", "17:00"],
    5: ["08:00", "17:00"],
    6: "domicilio",
  },
  fusoHorario: "America/Bahia",

  instagram: "oticadoceara",

  // Página de agendamento do Google Agenda (atendimento a domicílio)
  agendamento: "https://calendar.app.google/u5ppzPxt3g1SPjbn8",

  // Popup de campanha: aparece uma vez por aparelho, até a data "ate".
  // MEDIÇÃO (Google Analytics 4 e Pixel da Meta)
  //   Cole os códigos entre as aspas. Vazio = desligado.
  //   Só começam a funcionar depois que o visitante aceita os cookies.
  medicao: {
    ga4: "G-EPFDC5PN2R",        // ID de medição do Google Analytics, ex.: "G-AB12CD34EF"
    metaPixel: "1677334503756181",  // número do Pixel da Meta, ex.: "123456789012345"
  },

  // Para uma campanha nova, troque o "id" (assim quem já viu a antiga vê a nova).
  // Para desligar, troque "ativo" para false.
  promo: {
    ativo: true,
    id: "ceara-friday-2026",
    imagem: "img/promo/ceara-friday-2026-v2.webp",
    descricao: "Ceará Friday: comprando um óculos de grau, você leva um óculos esportivo.",
    mensagem: "Olá! Vi a Ceará Friday no site: comprando um óculos de grau, levo um óculos esportivo. Quero aproveitar!",
    ate: "2026-11-30T23:59:59-03:00",
  }, // ex.: "oticadoceara" (sem @). Vazio = não mostra.

  // Endereço do site (usado no Google e ao compartilhar o link)
  dominio: "https://oticadoceara.com.br",

  // Modelo de detecção de rosto do provador (oficial do Google MediaPipe)
  modeloRostoUrl:
    "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task",
};
