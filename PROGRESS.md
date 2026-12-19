# Etapa 1 — extração inicial
- CSS, biblioteca local e sete scripts separados, mantendo ordem e escopo compartilhado original.
- Menu Single Player, Online indisponível e créditos adicionados.
- Chave de salvamento lpc preservada.
- Todos os scripts passaram em node --check.
- Ainda não houve teste em navegador/WebGL.
- Pendente: subdivisão interna por subsistema, configurações no menu, correções de bugs, mundo, física, IA, campanha, aviação, celular, gráficos e testes de integração.
- Lowgram: paintFeed redesenha até três vídeos por frame; investigar custo e renderizações ao abrir o feed.
- Publicação: hospedar a pasta inteira, mantendo caminhos relativos.

# Etapa 2
- World e UI divididos em 14 scripts clássicos, mantendo ordem de execução e escopo global.
- Configurações no menu inicial: volume, voz e cinco níveis gráficos; qualidade persistida separadamente do save.
- Lowgram: vídeos limitados a 15 FPS e desenho suspenso em aba oculta.
- Placas: postes mais finos e faces afastadas para reduzir interseção visual.
- Sintaxe JavaScript verificada com Node; sem teste visual/WebGL. Presets alteram resolução e sombras, não texturas ou distância de visão. Volume e voz não persistem após recarregar.
- Campanha, expansão do mundo, animações e demais sistemas continuam pendentes.

# Consolidação
- Persistência de volume e voz adicionada; sintaxe verificada.
- README com instruções de execução.
- Campanha e expansão permanecem pendentes.

# Etapa 3
- Campanha inicial de cinco objetivos de deslocamento, com diálogo textual, marcador, GPS e progresso persistente.
- Transição suavizada da animação de caminhada.
- Ainda não implementados: ilha nevada separada, cenas cinematográficas, troca narrativa de personagens, expansão urbana e animações de entrada/saída. Campanha inicial não equivale à história completa solicitada.

# Etapa 4
- Seleção de quatro personagens por J ou botão de interface, desbloqueados conforme a campanha; identidade e roupa persistidas. Compartilham inventário e posição.
- Não equivale à troca cinematográfica completa. Ilha nevada, expansão urbana e demais pendências continuam abertas. Sem teste WebGL.

# Etapa 5
- Região Northvale com terreno nevado, árvores, casas, estrada e partículas; prólogo inicia na ilha e transita para cidade ao alcançar objetivo.
- Duas cenas curtas com câmera orbital e legendas; não são ainda cinemáticas completas. Prólogo reinicia ao carregar enquanto não concluído. Mapa original não expandido para Northvale.
- Sem teste visual/WebGL; campanha completa e demais melhorias continuam pendentes.

# Etapa 6
- Mapa e minimapa ampliados para Northvale, com estrada, casas e identificação.
- Objetivo da história na legenda, com centralização e GPS sem alternância acidental.
- Casas de Northvale registradas na grade de colisão.
- Validação de sintaxe e integridade ZIP; sem teste WebGL. Expansão urbana e campanha completa pendentes.

# Etapa 7
- Novo bairro costeiro a leste, com estrada curva, 16 casas, árvores, colisões e mapa atualizado.
- Tráfego NPC ainda não integrado à nova via; sem teste visual. Campanha e animações pendentes.

## Etapa 8
- Trânsito costeiro com até quatro veículos locais, duas faixas, desaceleração diante de obstáculos e rotação interpolada.
- Proteção do GPS após conclusão da campanha.
- Retorno nas extremidades ainda simplificado; sem integração contínua com a malha central. Teste visual pendente.

## Etapa 9
- Transições de postura ao entrar e sair de veículos; correção do temporizador em primeira pessoa e limpeza da rotação da porta ao interromper a transição.
- Validação estática JavaScript; teste visual pendente.

## Etapa 10
- Campanha ampliada de cinco para nove objetivos de deslocamento e encontros.
- Diálogos sequenciais nas conclusões, com três segundos por legenda.
- Checkpoint persistente por capítulo, usado como recuperação quando não há posição salva.
- Objetivos concluídos a pé; mapa e GPS anteriores preservados.
- Limitações: encontros ainda são marcadores, não cenas com atores; sem teste WebGL.

## Etapa 11
- Elenco visual reutilizável em story/actors.js, com personagens nos objetivos e gestos durante diálogos.
- Enquadramentos alternados durante conversas; câmera panorâmica mantida na abertura.
- Modelos existentes reutilizados; sem animação facial ou teste WebGL nesta etapa.

## Etapa 12
- Estação aberta explorável em Northvale, bancos, postes, colisões e mapa.
- Objetivo do prólogo deslocado para a estação e introdução com três legendas.
- Validação estática; teste visual pendente.

## Correção de publicação
Index autossuficiente com scripts e CSS incorporados; módulos originais preservados em index-modular.html.
