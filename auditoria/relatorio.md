# Relatório de entrega · WaterTech

15 de dezembro de 2026

## Site e acessibilidade

- Revisei as 20 páginas existentes. A comparação do HTML confirmou a sequência dos textos originais, a ordem das seções e os destinos existentes. Os 90 arquivos de mídia, fontes, ícones e bibliotecas em `assets/` conservaram os mesmos hashes SHA-256.
- Corrigi cortes de texto e transbordamento horizontal em notebooks e celulares com ajustes nas grades e no fluxo dos componentes. Mantive a navegação desktop em notebooks e adaptei as larguras dos elementos internos ao espaço disponível.
- Reforcei os indicadores de foco, a navegação por teclado, as áreas de toque do carrossel e a restauração do foco nos modais de privacidade. O preloader pode ser dispensado com Tab ou Escape. Mantive a preferência por movimento reduzido.
- Vinculei o botão “Como chegar” ao mesmo endereço do mapa já disponível na página de Contato. Ajustei o nome acessível do mapa e acrescentei descrições às imagens informativas identificadas na auditoria.
- Os formulários passam a indicar campos inválidos e mover o foco para o primeiro erro. A autorização de contato é opcional. O envio continua dependendo da confirmação no aplicativo de e-mail do visitante.

## Privacidade e armazenamento

Disponibilizei a [Política de Privacidade](../politica-de-privacidade.html), a [Política de Cookies](../politica-de-cookies.html) e a central de gerenciamento no rodapé. Em HTTP, os avisos podem ser lidos em modais com foco controlado, fechamento por Escape e link para a página independente. A central permite apagar o registro da abertura animada na sessão atual.

| Recurso observado | Comportamento |
| --- | --- |
| `sessionStorage` | Guarda o marcador da abertura animada para a pasta do site na sessão da aba. |
| `localStorage` | Guarda a opção “Aceitar” ou “Recusar” até o visitante alterar a escolha nas preferências ou limpar os dados do site. |
| Histórico e memória da página | A entrada do histórico permite restaurar a rolagem durante a navegação. |
| Formulário | Prepara uma mensagem no aplicativo de e-mail. A auditoria simulou a abertura do destino com dados fictícios. |
| Loja e mapa | Links externos acionados pelo visitante. |
| Cookies e rastreadores | O ambiente local auditado apresentou zero cookies e zero requisições automáticas de rastreamento. |

O aviso de cookies informa sobre os registros locais e permite aceitar ou recusar. A central permite alterar a escolha ou limpar o marcador da abertura animada. Como a versão atual não carrega cookies opcionais, as duas escolhas mantêm os mesmos recursos técnicos. [Guia da ANPD sobre cookies e proteção de dados](https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/guia-orientativo-cookies-e-protecao-de-dados-pessoais.pdf)

## Verificação

- Comparei as 20 páginas originais em dez larguras de 320 a 2560 px. O levantamento inicial sinalizou estouro horizontal em 25 combinações e possíveis cortes de texto em 104. Nas 220 combinações finais, que incluem as duas políticas, o teste não sinalizou nenhum dos dois problemas.
- O axe-core executou 44 verificações WCAG nas 22 páginas em 390 e 1920 px, com zero violações automáticas. A ferramenta deixou pontos de contraste e atributos ARIA para inspeção assistida. Isso é especialmente relevante para textos sobre fotografias e vídeo. [WCAG 2.2](https://www.w3.org/TR/WCAG22/)
- Testei navegação, FAQ, filtros, validação do formulário e diálogos na execução local em Chrome, Edge e Firefox. Safari permanece pendente porque a execução do WebKit no Windows não iniciou de forma confiável.
- A matriz local não registrou erros de página, de console ou de carregamento. No Chrome, também conferi o vídeo da capa, o aumento do card ao passar o mouse e o acesso às políticas ao abrir o HTML diretamente.
- As capturas congelam a animação com movimento reduzido para facilitar a comparação.

| Tela | Antes | Depois |
| --- | --- | --- |
| Home em desktop | [1920 px](antes-index-1920.jpg) | [1920 px](depois-index-1920.jpg) |
| Home em celular | [390 px](antes-index-390.jpg) | [390 px](depois-index-390.jpg) |
| Contato em desktop | [1920 px](antes-contato-1920.jpg) | [1920 px](depois-contato-1920.jpg) |
| Contato em celular | [390 px](antes-contato-390.jpg) | [390 px](depois-contato-390.jpg) |

## Desempenho

Priorizei a fonte e a mídia da primeira dobra, adiei o carregamento das imagens e ícones fora dela e iniciei o vídeo depois da abertura animada. Usei o Chrome com cache desativado, largura de 390 px, CPU simulada 4× mais lenta e rede limitada a 200 kB/s com 45 ms de atraso.

| Métrica na home | Antes | Depois |
| --- | ---: | ---: |
| LCP | 1,944 s | 2,028 s |
| CLS | 0,0027 | 0,0027 |
| Recursos transferidos durante a amostra | 759.867 bytes | 688.308 bytes |

O total transferido caiu cerca de 9%, enquanto o LCP subiu 84 ms nessa amostra e permaneceu abaixo de 2,5 s. INP e estabilidade em produção requerem dados de campo. [Referências de Core Web Vitals](https://web.dev/articles/defining-core-web-vitals-thresholds)

## Arquivos

- As 20 páginas originais receberam ajustes de acessibilidade, carregamento e links de privacidade. Os formulários estão em [index.html](../index.html) e [contato.html](../contato.html).
- A apresentação e os componentes ficam em [styles.css](../styles.css). A navegação e os formulários ficam em [script.js](../script.js). A abertura animada fica em [preloader.js](../preloader.js).
- Os modais e a central ficam em [privacy.js](../privacy.js). Os dois avisos têm URLs independentes indicadas acima.

## Pendências antes da publicação

- Confirmar razão social, CNPJ, canal oficial de privacidade e contato do encarregado quando aplicável. O endereço usado nesta versão é o e-mail de atendimento já informado no site.
- Validar as bases legais por finalidade, os dados realmente necessários ao atendimento, a retenção das mensagens, os operadores e as eventuais transferências internacionais. Confirmar também HTTPS, registros de hospedagem e o procedimento para atender solicitações de titulares. [Lei Geral de Proteção de Dados](https://planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm)
- Conferir Safari em dispositivo Apple e revisar com leitor de tela os pontos de contraste e ARIA indicados pelo axe. A preferência do sistema reduz o movimento, mas um controle de pausa visível para o vídeo em loop teria impacto na interface e segue como decisão de design. [WCAG 2.2, pausa de conteúdo em movimento](https://www.w3.org/TR/WCAG22/#pause-stop-hide)
