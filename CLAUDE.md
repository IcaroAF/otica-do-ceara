# Instruções para trabalhar neste repositório

Site da Ótica do Ceará (https://oticadoceara.com.br). O dono é o Ícaro; ele não programa, então explique as mudanças em português simples.

## Publicação
- Tudo o que vai ao ar está em `site/`. A Cloudflare (Worker `otica-do-ceara`, Workers Builds) publica sozinha a cada push na `main`, usando `wrangler.jsonc`.
- Cada mudança = um commit com mensagem em português dizendo o que mudou e por quê.
- Autor dos commits: `git config user.name "Icaro"` e `git config user.email "49756241+IcaroAF@users.noreply.github.com"` (e-mail do GitHub do Ícaro, para os commits aparecerem no perfil IcaroAF). Configure isso logo depois de clonar.
- Antes de enviar, teste localmente (`cd site && python3 -m http.server`) no tamanho de celular, e depois do push confira o site no ar.
- `site/versao.txt` diz qual commit está publicado; atualize-o em cada mudança para conferir a publicação (só ASCII, sem acentos: o .txt é servido sem charset).

## Regras do site
- Público C, D e E, quase todo no celular: textos curtos, botões grandes, páginas leves.
- Botões de ação sempre laranja `#F26B1D`; grafite `#111111`; fonte Montserrat (auto-hospedada).
- Títulos e endereços sem travessão ou meia-risca: use dois-pontos, vírgula ou barra vertical.
- Exame de vista: a ótica **facilita o agendamento**; nunca afirmar que a ótica faz o exame.
- Dados da ótica ficam em `site/js/config.js`. Endereço e telefones também estão escritos no `site/index.html` (texto e JSON-LD) e o `site/js/app.js` reescreve os textos de endereço: mude nos três lugares.
- Medição (GA4 e Pixel da Meta) só depois do "Aceitar" no aviso de cookies (`site/js/medicao.js`). Não adicionar `<noscript>` do Pixel.
- Links do WhatsApp abrem em nova aba e o site continua aberto.
- Não usar nomes de marcas de terceiros nos nomes das armações.
- O provador (`site/provador.html`, `site/js/vitrine.js`, `site/js/provador.js`, `site/js/oculos3d.js`) mostra foto real primeiro; 3D e câmera só carregam quando a pessoa pede.
