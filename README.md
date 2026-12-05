# Site da Ótica do Ceará

Site oficial da Ótica do Ceará, no Centro Histórico de Salvador: https://oticadoceara.com.br

Site estático e mobile-first, sem servidor nem banco de dados. O orçamento, a receita e o atendimento vão pelo WhatsApp, o agendamento a domicílio pela página do Google Agenda, e o provador virtual roda no próprio celular de quem visita.

## Como as atualizações funcionam

1. Cada mudança no site vira um **commit** neste repositório, com uma mensagem dizendo o que mudou.
2. Ao enviar (**push**) para a branch `main`, a Cloudflare publica o site sozinha em 1 ou 2 minutos.
3. Para voltar uma versão, basta reverter o commit; a Cloudflare publica a versão anterior.

O histórico de commits é o registro de tudo o que mudou no site, com data.

## Pastas

| Caminho | O que é |
|---|---|
| `site/` | Tudo o que vai para o ar (é a antiga pasta `site-publicar`) |
| `site/index.html` | Página inicial |
| `site/provador.html` | Provador virtual (fotos reais, 3D e prova pela câmera) |
| `site/js/config.js` | **Dados da ótica**: WhatsApp, telefone, endereço, horários, Instagram, link de agendamento, campanha do popup, códigos do Google Analytics e do Pixel da Meta |
| `site/js/catalogo.js` | Armações do provador: nome, categoria, tipo (grau/sol) e cores |
| `site/img/fotos/` | Fotos reais das armações (`<id>.webp` e miniatura `<id>-p.webp`) |
| `site/modelos/` | Modelos 3D das armações (`.glb`, comprimidos com Draco) |
| `site/js/medicao.js` | Aviso de cookies (LGPD), Google Analytics 4 e Pixel da Meta |
| `wrangler.jsonc` | Configuração da Cloudflare (diz que a pasta publicada é `site/`) |

## Mudanças mais comuns

- **Trocar número, endereço, horário ou link de agendamento:** `site/js/config.js`.
  Endereço e telefones também aparecem escritos no `site/index.html` (para o Google ler sem JavaScript) e nos dados estruturados (JSON-LD) no topo do mesmo arquivo; mude nos três lugares.
- **Nova campanha no popup:** `site/js/config.js → promo` (troque o `id` para o popup aparecer de novo para todo mundo) e coloque a arte em `site/img/promo/`.
- **Nova armação no provador:** foto em `site/img/fotos/`, modelo em `site/modelos/` e um item em `site/js/catalogo.js`.

## Padrões do site

- Cores: laranja `#F26B1D` (botões de ação), grafite `#111111`, branco e cinza `#F5F6F8`. Fonte Montserrat (em `site/fontes/`).
- Títulos e endereços sem travessão: usar dois-pontos, vírgula ou barra vertical.
- Exame de vista: a ótica **facilita o agendamento**; o site não afirma que a ótica faz o exame.
- Medição só depois de o visitante tocar em "Aceitar" no aviso de cookies.

## Testar no computador

```
cd site
python3 -m http.server 8000
```

Abra http://localhost:8000. A câmera do provador só funciona em `localhost` ou em HTTPS.
