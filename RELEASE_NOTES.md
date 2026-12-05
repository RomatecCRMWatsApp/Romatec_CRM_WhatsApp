# Notas de versão — Romatec CRM

Cada versão nova vai no TOPO. Depois rode `npm run release` (valida e atualiza o package.json);
ao subir, o servidor grava a versão no banco e todos recebem o aviso "Novidades da versão".

## 1.232.0 — 2026-12-05
tipo: minor
obrigatoria: nao
titulo: Segurar para excluir, deslizar para pagar e copiar com animação
publico: admin

### Novo
- **Segurar para confirmar:** excluir, remover, cancelar e desfazer não abrem mais a caixinha "Tem certeza?". Agora você segura o botão por cerca de 1 segundo e a barra vermelha enche. Se soltar antes, nada acontece e aparece "Segure para confirmar". Isso evita apagar algo com um toque sem querer. Vale em todo o CRM: leads, despesas, anexos, equipe, reuniões, campanhas, contratos, imóveis e outros.
- **Deslizar para confirmar, nas ações com dinheiro:** pagar despesa, registrar recebimento de comissão, registrar repasse ao corretor, lançar no caixa e registrar pagamento de assinatura. Arraste a bola até o fim; o verde acompanha e termina em "Pago" ou "Registrado".
- **Copiar com animação:** os botões de copiar (links, PIX, mensagens, coordenadas, IDs) viram ✓ "Copiado" e passam a funcionar também em celulares antigos.
- Registrar pagamento de assinatura (SaaS): as três janelas (valor, mensal ou anual, observação) viraram um formulário na própria linha.

### Avisos
- Algumas confirmações continuam como antes, porque não são um sim ou não simples. Por exemplo: "OK reenvia o mesmo link, Cancelar gera um novo", ou o cancelamento de despesa que pede o motivo.
- No teclado: para segurar, mantenha Enter ou Espaço pressionado. No deslizar, coloque o foco na bola e aperte Enter.

## 1.231.0 — 2026-12-05
tipo: minor
obrigatoria: nao
titulo: Bom Jardims no Organic Maps: mapa para usar sem internet
publico: admin

### Novo
- Mapa offline: um arquivo com a rota do centro de Açailândia, o portal e todas as chácaras com o código. Abre no app Organic Maps (grátis, Android e iPhone), que funciona sem sinal de celular, bom para a visita ao terreno.
- No link da chácara enviado ao comprador, o mapa offline sai com a chácara dele em vermelho.
- Botão "Organic Maps (sem internet)" na página "Como chegar" (abre no portal) e na página de cada chácara (abre no centro da chácara).
- Guia para cadastrar o Bom Jardims no mapa aberto (OpenStreetMap) em docs/OSM-BOM-JARDIMS.md. Depois de cadastrado, o condomínio aparece no Organic Maps para qualquer pessoa.

## 1.230.4 — 2026-12-04
tipo: patch
obrigatoria: nao
titulo: Dossiê da ZAYRA chega a quem não conversou nas últimas 24 h
publico: admin

### Correções
- Ponte do WhatsApp oficial: quando a ZAYRA manda um arquivo (ex.: dossiê do PA) para quem não escreveu nas últimas 24 h, a Meta recusava com "Generic user error", porque o texto inteiro do dossiê ia dentro do modelo aprovado e passava do limite de 1.024 caracteres. Agora vai um aviso curto ("Olá, Fulano! … Temos o documento … Responda esta mensagem para receber") e, quando a pessoa responde, o PDF chega com o texto completo.

## 1.230.3 — 2026-12-04
tipo: patch
obrigatoria: nao
titulo: Cartão do corretor com vendas@romateccrm.com
publico: admin

### Melhorias
- O cartão de vendas (assinatura nas mensagens, tabelas e simulações enviadas ao cliente) não mostra mais o Gmail do escritório: no lugar aparece vendas@romateccrm.com.
- Corretores que têm e-mail próprio cadastrado continuam com o e-mail deles.
- Nos contratos não muda nada: lá só aparecem os e-mails da vendedora e do comprador, do cadastro de cada um.

## 1.230.2 — 2026-12-04
tipo: patch
obrigatoria: nao
titulo: E-mails do domínio romateccrm.com nos documentos
publico: admin

### Melhorias
- Os e-mails da empresa agora são do domínio próprio, e todos chegam no Gmail do escritório:
  - carnês, cobranças e documentos financeiros mostram financeiro@romateccrm.com;
  - anúncios enviados aos portais de imóveis e o cartão de visita do corretor (quando o corretor não cadastrou o dele) mostram vendas@romateccrm.com;
  - rodapé do sistema, página de privacidade (LGPD) e contato da assinatura digital mostram contato@romateccrm.com.

## 1.230.1 — 2026-12-03
tipo: patch
obrigatoria: nao
titulo: Botão de envio: folha maior e importação de contatos sem pulo
publico: admin

### Melhorias
- A folha do arquivo ficou maior e a viagem até a bolha ficou mais lenta: dá para ver o arquivo sendo puxado para dentro do botão, também no celular.

### Correções
- Importar contatos: ao escolher um arquivo novo, a lista "Confira os contatos" não some mais enquanto o arquivo é lido. A lista anterior fica na tela até a nova chegar.

## 1.230.0 — 2026-12-03
tipo: minor
obrigatoria: nao
titulo: Botão de envio animado em todas as telas
publico: admin

### Novo
- O botão de envio com arrastar e soltar e a animação do arquivo agora está em todo o CRM, não só em contratos, despesas e comissões.
- Telas novas: importar contatos (.vcf/.csv), CSV de leads, corrigir nomes (.vcf), credenciais e documentos pessoais, talonários, respostas automáticas, contrato de gestão, folder do convite, áudio da reunião, arquivos do empreendimento, materiais, certificado digital, Tours 360, prospecção B2B e envio de arquivo pelo WhatsApp.
- Onde aceita vários arquivos (empreendimento, materiais, documentos pessoais), dá para arrastar vários de uma vez.

### Avisos
- Telas com câmera ou recorte de foto (foto de perfil, carteirinhas, fotos do Tour 3D, relatório fotográfico) e a galeria de imóveis continuam como estavam.

## 1.229.1 — 2026-12-03
tipo: patch
obrigatoria: nao
titulo: Botão de envio com a animação do arquivo
publico: admin

### Melhorias
- Ao soltar ou escolher o arquivo, a folha é puxada para dentro da bolha do botão e jogada para o outro lado. Em seguida o verde vem preenchendo enquanto envia e termina com ✓.
- Se o arquivo for recusado (grande demais ou de tipo errado), o botão fica vermelho com "Não enviado".
- Quem pediu menos movimento nas configurações do aparelho vê só o ícone girando, sem a animação.

## 1.229.0 — 2026-12-03
tipo: minor
obrigatoria: nao
titulo: Botão de envio de arquivo novo: arrastar e soltar, com confirmação
publico: admin

### Novo
- Botão novo para enviar arquivos: dá para clicar e escolher, ou arrastar o PDF ou a foto em cima dele.
- Mostra cada etapa: "Solte aqui" ao arrastar, girando enquanto envia, verde com ✓ quando deu certo e vermelho quando não foi (arquivo grande ou tipo errado).
- Já está nos documentos do contrato (no cadastro e na tela do contrato), no comprovante da despesa (ler comprovante e o clipe da lista) e no comprovante do repasse de comissão.

## 1.228.1 — 2026-12-03
tipo: patch
obrigatoria: nao
titulo: CNPJ: celular da Receita já vem com o 9
publico: admin

### Correções
- A Receita guarda o telefone das empresas no formato antigo, com 8 dígitos. Ao buscar o CNPJ no contrato, o celular agora vem com o 9 da frente, por exemplo (99) 9 9181-1246, e o WhatsApp da empresa funciona. Telefone fixo continua como está.

## 1.228.0 — 2026-12-03
tipo: minor
obrigatoria: nao
titulo: Contrato com empresa: CNPJ preenche os dados da Receita
publico: admin

### Novo
- No contrato com comprador empresa (Empresa/CNPJ), ao terminar de digitar o CNPJ o sistema confere os dígitos e busca os dados públicos da Receita Federal (BrasilAPI).
- Preenche a razão social, o endereço da sede (CEP, rua, número, bairro, cidade e UF), o telefone, o e-mail e os nomes dos sócios. Só preenche o que está vazio: nada do que você digitou é trocado.
- Mostra a situação da empresa na Receita (ativa, baixada, inapta). Se não for ativa, avisa para conferir antes de seguir.
- CPF e WhatsApp de cada sócio continuam com você (a Receita não os divulga).

## 1.227.1 — 2026-12-03
tipo: patch
obrigatoria: nao
titulo: Feriados móveis nos vencimentos, encargos e prazos
publico: admin

### Correções
- O sistema só conhecia os feriados de data fixa. Agora também conta o Carnaval (segunda e terça), a Sexta-feira Santa e o Corpus Christi, calculados pela Páscoa de cada ano.
- Parcela que vence em fim de semana ou feriado pode ser paga no dia útil seguinte sem multa nem juros: vale para a 2ª via, a renegociação e o cálculo de atraso da notificação.
- O prazo de repasse da comissão ao corretor (5 dias úteis) passa a pular os feriados.
- O aviso de horário do escritório mostra "só com agendamento" também nos feriados móveis.

## 1.227.0 — 2026-12-03
tipo: minor
obrigatoria: nao
titulo: Portal da proprietária: "Seu dinheiro no empreendimento"
publico: admin

### Novo
- No portal da proprietária, nova seção "Seu dinheiro no empreendimento", logo depois de Vendas.
- Extrato em cascata: quanto entrou (entradas e parcelas), cada saída lançada com a data e a ciência dela (empréstimo, pagamentos, comissão do corretor e o que foi transferido à gestora) e quanto está em caixa agora.
- O que ainda vai sair: a comissão da gestora já devida, a do corretor a repassar, as concessões a pagar e o que se deve a quem bancou despesas. No fim, o "Livre para você".
- Aviso em destaque quando nenhum valor das entradas foi transferido à gestora.
- "Para onde vai cada entrada": com os números reais de uma venda, mostra quanto da entrada de R$ 10 mil fica com ela, quanto vai ao corretor (2%) e à gestora (3%), e que da 1ª à 4ª parcela sai um pedaço da comissão; da 5ª em diante, a parcela é toda dela.
- "Venda a venda": cada chácara com a situação da comissão na entrada (corretor pago ou a repassar, gestora paga ou devida) e quantas parcelas já tiveram a comissão descontada, mais as concessões.

## 1.226.1 — 2026-12-03
tipo: patch
obrigatoria: nao
titulo: Impressão rápida do contrato e do carnê (sem "achatamento")
publico: admin

### Correções
- A impressão demorava porque o Acrobat "achatava" a transparência página por página: a marca d'água do fundo e os logos são imagens transparentes. No contrato BJ-2026-0008, 48 das 54 páginas tinham transparência.
- Novo botão "Via para imprimir (rápida)" no contrato, ao lado da via assinada. Ele gera a mesma via sem a marca d'água do fundo e com os desenhos opacos: sobram 4 páginas com transparência, só as de selos e cartões com fundo transparente. A via assinada normal continua igual.
- Carnês, boletos, recibos e anexos novos não têm mais transparência: a marca d'água sai pintada sobre o branco e o logo, sobre o verde. O visual é o mesmo.

## 1.226.0 — 2026-12-03
tipo: minor
obrigatoria: nao
titulo: Régua no mapa 3D: distância da chácara até o rio
publico: todos

### Novo
- O mapa 3D do Bom Jardims ganhou o botão "Medir". Com ele ligado, clique e arraste no mapa para medir em linha reta. A medida aparece na linha e no quadro da régua.
- Com a régua ligada, toque numa chácara: o sistema traça a menor distância da divisa dela até o rio e enquadra os dois na tela (por exemplo, C11 até o rio: 484 m).
- Funciona também na página pública de cada chácara, para o cliente ver a distância sozinho. No celular, dois dedos continuam movendo o mapa enquanto a régua está ligada.
- A medida é em linha reta sobre o mapa, a partir do traçado do rio. Serve para orientação.

## 1.225.1 — 2026-12-03
tipo: patch
obrigatoria: nao
titulo: Contrato assinado leve para imprimir
publico: admin

### Correções
- A via assinada do contrato chegava a 12 MB, com fotos, documentos digitalizados e logos em resolução muito maior que a de impressão, o que deixava a impressora lenta ou travada. Agora as imagens saem no tamanho certo para imprimir: o contrato BJ-2026-0008 cai de 12 MB para 4,6 MB, com a mesma aparência.
- A via também avisa a impressora para usar papel A4.
- O arquivo original do contrato e as assinaturas não mudam: a redução é feita só na via baixada.

## 1.225.0 — 2026-12-02
tipo: minor
obrigatoria: nao
titulo: Painel novo, no estilo Tabler
publico: admin

### Novo
- O Painel ganhou o visual do Tabler: cabeçalho com saudação e data, e os atalhos Relatório e Leads no alto.
- Quatro indicadores no topo com mini-gráfico: leads dos últimos 30 dias (com a variação contra os 15 dias anteriores), qualificação completa, leads quentes e custo por lead quente.
- Logo abaixo, quatro cartões pequenos: leads quentes, clientes, imóveis e mensagens enviadas. Toque em qualquer um para abrir a tela correspondente.
- Os cartões de gráficos e tabelas agora têm cabeçalho separado por linha. No celular, os indicadores aparecem em 2 colunas.

## 1.224.1 — 2026-12-01
tipo: patch
obrigatoria: nao
titulo: Carnê e boletos mais leves e certos para imprimir
publico: admin

### Correções
- O carnê pesava 3,2 MB por causa do logo em alta resolução repetido em cada boleto, o que travava ou dava erro em impressoras mais simples. Agora o mesmo carnê sai com cerca de 1,2 MB e o boleto usa um logo pequeno.
- As páginas de boletos do carnê ficaram com margem de 8 mm em cima e embaixo, dentro da área que qualquer impressora alcança. Antes, o primeiro boleto encostava no topo da folha e podia sair cortado.
- Os PDFs financeiros (carnê, boleto, recibo e comissão) avisam a impressora para usar papel A4, e o carnê em livreto já vem marcado para frente e verso virando pela borda curta.
- Contratos e anexos com marca d'água também ficaram mais leves.

## 1.224.0 — 2026-12-01
tipo: minor
obrigatoria: nao
titulo: Carnê para imprimir em livreto (A4, dobrar e grampear)
publico: admin

### Novo
- No contrato, ao lado de "Carnê", há o botão "Carnê p/ imprimir (livreto)". Ele gera o carnê já montado para virar um livreto: imprima em A4 frente e verso virando pela borda curta, junte as folhas na ordem, dobre ao meio e grampeie na dobra.
- Cada página do livreto é meia folha A4 deitada, com a capa, o plano de pagamento, um boleto por página em tamanho real (mesmo código de barras e PIX) e a contracapa com o QR do carnê digital. Páginas de anotações completam o livreto quando faltam.

## 1.223.5 — 2026-12-01
tipo: patch
obrigatoria: nao
titulo: Contato do número pessoal não vira mais lead sozinho
publico: admin

### Correções
- WhatsApp pessoal (Z-API): quem escreve sem código ou link de campanha (amigos, família, clientes antigos) não vira mais lead "WhatsApp direto", o robô não responde e ninguém recebe alerta de atendimento. Lead no número pessoal só pelo código/link da campanha.
- Número oficial continua como está: contato novo vira lead, porque ele só é divulgado pelos links, anúncios e parcerias.

## 1.223.4 — 2026-11-30
tipo: patch
obrigatoria: nao
titulo: Mapa de vendas com o WhatsApp oficial
publico: admin

### Melhorias
- Mapa de vendas do Bom Jardims (robô, folder digital e kit do parceiro): o quadro "Informações e vendas" passa a mostrar o WhatsApp oficial (99) 9 9181-6426 · atendimento 24 h, mantendo o corretor José Romário.

## 1.223.3 — 2026-11-30
tipo: patch
obrigatoria: nao
titulo: Folder digital do Bom Jardims sem preço fixo
publico: admin

### Melhorias
- O folder em PDF que o robô e a página mandam (folder-digital-bom-jardims.pdf) foi refeito sem valores: oferta, como funciona o pagamento e o mapa com a infraestrutura. Os valores atuais seguem no texto, pelo simulador.

## 1.223.2 — 2026-11-30
tipo: patch
obrigatoria: nao
titulo: Artes novas do robô, sem preço fixo
publico: admin

### Melhorias
- Respostas automáticas › Bom Jardims: as imagens OFERTA, CONDIÇÕES e STORY foram trocadas por artes novas sem valores fixos (os valores atuais vão no texto do robô, que puxa do simulador). Também é a imagem que aparece quando o link do Bom Jardims é compartilhado.

## 1.223.1 — 2026-11-30
tipo: patch
obrigatoria: nao
titulo: Liberar os robôs não dispara rajada de follow-up
publico: admin

### Correções
- Respostas automáticas › **Liberar robôs**: os follow-ups que venceram durante a pausa são cancelados na hora de liberar, para não sair uma rajada de mensagens para os leads antigos. O robô volta a responder quem escrever e as sequências novas seguem normalmente.

## 1.223.0 — 2026-11-30
tipo: minor
obrigatoria: nao
titulo: Número oficial separado por sistema (CRM, ZAYRA, AvalieImob)
publico: admin

### Novo
- Caixa de entrada › Número oficial: filtros **CRM · ZAYRA · AvalieImob** e uma etiqueta em cada conversa mostrando de qual sistema ela é (pela última mensagem que nós mandamos).
- Cliente da ZAYRA ou do AvalieImob que responde o número oficial (ex.: quem recebeu recibo ou laudo) **não cai mais no robô de leads do CRM**: a mensagem fica na Caixa com a etiqueta do sistema e aparece no painel daquele sistema. Quem já é lead continua no CRM.

## 1.222.2 — 2026-11-30
tipo: patch
obrigatoria: nao
titulo: Número oficial mostra o telefone brasileiro certo
publico: admin

### Correções
- Caixa de entrada › Número oficial: telefone brasileiro salvo sem o 55 (ex.: 63 8448-4492) aparecia como número estrangeiro (+63…). Agora aparece como +55. O envio já ia certo.

## 1.222.1 — 2026-11-30
tipo: patch
obrigatoria: nao
titulo: Link de campanha abre direto no formulário do Bom Jardims
publico: admin

### Correções
- Links da página do Bom Jardims terminados em #cadastro (ex.: o link da parceria com o @roleacailandia) abrem direto no formulário de cadastro, mesmo sem chácara escolhida.

## 1.222.0 — 2026-11-30
tipo: minor
obrigatoria: nao
titulo: Página da manhã no WhatsApp
publico: admin

### Novo
- Todo dia, a partir das 7h, chega no seu WhatsApp (pelo número oficial) a **Página da manhã**: o que precisa de você hoje, visitas e retornos do dia com horário, leads sem corretor (e os quentes), contratos esperando assinatura com o nome de quem falta, parcelas que vencem hoje e o total em atraso.
- Configurações › **Página da manhã no WhatsApp**: liga/desliga, ver a prévia de hoje e enviar agora.

## 1.221.0 — 2026-11-30
tipo: minor
obrigatoria: nao
titulo: Tamanho do texto ajustável
publico: todos

### Novo
- Menu › Preferências (onde ficam Aparência e Som): **Tamanho do texto** com P, M, G e GG. O sistema inteiro aumenta ou diminui junto. Fica gravado neste aparelho: no celular pode ser maior e no computador normal.

## 1.220.0 — 2026-11-30
tipo: minor
obrigatoria: nao
titulo: Foto da carteirinha se enquadra sozinha
publico: admin

### Novo
- Contratos › Carteirinhas: ao subir a foto, o sistema acha o rosto e já o encaixa no oval (zoom e posição). Você ainda pode arrastar, aproximar e girar. O botão **Centralizar rosto** refaz o enquadramento.
- Tudo roda no próprio celular ou computador: a foto não vai para ninguém e o sistema só acha onde está o rosto, sem reconhecer quem é.

## 1.219.0 — 2026-11-30
tipo: minor
obrigatoria: nao
titulo: Assinatura guarda o identificador do aparelho e cabeçalho com o WhatsApp oficial
publico: admin

### Novo
- Assinatura do contrato: além de data, IP, navegador e localização, a assinatura passa a registrar um identificador estimado do aparelho. Ele aparece no Manifesto de Assinaturas (Anexo VII) como "Aparelho (estimado)". É só prova de autoria e nunca impede ninguém de assinar.
- O termo "Li e concordo" da página de assinatura e a Política de Privacidade avisam desse registro (LGPD).

### Correções
- Cabeçalho dos PDFs do Bom Jardims (contratos, carnês, manifesto): "Atendimento" passa a ser o WhatsApp oficial (99) 9 9181-6426. O número antigo saiu.

## 1.218.4 — 2026-11-30
tipo: patch
obrigatoria: nao
titulo: WhatsApp oficial vira o contato de atendimento
publico: admin

### Correções
- Atendimento agora é o WhatsApp oficial da Romatec, (99) 9 9181-6426, que cai na Caixa de entrada: carnê, boletos e instruções de pagamento, carteirinha ("Administração") e o primeiro botão da página do Bom Jardims.
- Mensagens de contrato e de comissão dizem: "Dúvidas: WhatsApp oficial da Romatec (é só responder esta mensagem) ou José Romário, (99) 9 9181-1246".
- Vendas e corretor continuam com o José Romário.

## 1.218.3 — 2026-11-30
tipo: patch
obrigatoria: nao
titulo: Todo contato de atendimento passa a ser o do José Romário
publico: admin

### Correções
- O (99) 9 9101-1970 saiu de tudo: carnê, boletos e instruções de pagamento (comprovante e dúvidas), carteirinha ("Administração") e página pública do Bom Jardims. Agora é (99) 9 9181-1246, do José Romário.
- Página pública sem corretor parceiro mostra um contato só (não repete o mesmo número).

## 1.218.2 — 2026-11-30
tipo: patch
obrigatoria: nao
titulo: Dúvidas do contrato vão para o José Romário
publico: admin

### Correções
- Convite de assinatura, via assinada do contrato e boletos de comissão: o "Dúvidas" agora diz "responda esta mensagem ou fale com José Romário, (99) 9 9181-1246" (antes ia para o número do empreendimento).

## 1.218.1 — 2026-11-30
tipo: patch
obrigatoria: nao
titulo: Ponte do WhatsApp oficial aceita PDF grande da ZAYRA
publico: admin

### Correções
- Ponte do WhatsApp oficial: a ZAYRA e o AvalieImob agora conseguem mandar PDF de até 25 MB (antes recusava com "HTTP 413" acima de 1 MB). O dossiê assinado do PA chega como arquivo no WhatsApp do associado.

## 1.218.0 — 2026-11-30
tipo: minor
obrigatoria: nao
titulo: Assinaturas do contrato se atualizam sozinhas
publico: admin

### Novo
- Contratos › Assinaturas: botão **Atualizar** ao lado de "Assinaturas · X de Y", com o horário da última atualização. Traz na hora as assinaturas, os envios e a trilha de auditoria, sem sair do contrato.
- Enquanto falta alguém assinar, a aba se atualiza sozinha a cada 15 segundos (com a tela aberta) e também ao voltar para a janela.

## 1.217.0 — 2026-11-29
tipo: minor
obrigatoria: nao
titulo: Ponte do WhatsApp oficial para o AvalieImob e a ZAYRA
publico: admin

### Novo
- WhatsApp oficial: o AvalieImob e a ZAYRA podem mandar mensagens pelo número oficial através do CRM, com as mesmas regras (janela de 24 h e modelo aprovado). Arquivo ou áudio para quem não conversou nas últimas 24 h sai quando a pessoa responder ao aviso.
- Caixa de entrada › Número oficial: cada mensagem mostra de qual sistema saiu (CRM, AvalieImob ou ZAYRA).

## 1.216.0 — 2026-11-29
tipo: minor
obrigatoria: nao
titulo: Caixa de entrada do número oficial e assinatura que não recomeça
publico: todos

### Novo
- Caixa de entrada › Número oficial (administrador e secretária): tudo o que entra e sai pelo WhatsApp oficial — clientes, signatários de contrato, equipe e os avisos do próprio sistema —, com o status de cada envio (enviada, entregue, lida, não chegou). Dá para responder de lá; fora das 24 h a resposta vai pelo modelo aprovado. A tela se atualiza sozinha a cada poucos segundos. Os códigos de assinatura aparecem mascarados.

### Correções
- Assinatura do contrato pelo celular: quem sai para o WhatsApp copiar o código e volta não perde mais a leitura, o aceite nem o campo do código (o navegador do celular fechava a página ao ir para o fundo e a pessoa recomeçava do zero).

## 1.215.1 — 2026-11-29
tipo: patch
obrigatoria: nao
titulo: Códigos de assinatura pelo modelo de Autenticação do WhatsApp
publico: admin

### Correções
- WhatsApp oficial: os códigos de assinatura (contrato, autorização, termo aditivo e ciência de despesa) passam a sair pelo modelo de Autenticação da Meta, com o botão "Copiar código", assim que ele for aprovado e informado no Railway (WHATSAPP_CLOUD_TEMPLATE_CODIGO). Se esse modelo falhar, o código segue pelo caminho normal.

## 1.215.0 — 2026-11-29
tipo: minor
obrigatoria: nao
titulo: Convite e código de assinatura chegam a quem nunca falou com o WhatsApp oficial
publico: admin

### Correções
- WhatsApp oficial: para quem não escreveu ao número nas últimas 24 h, a Meta aceitava a mensagem e depois a descartava sem avisar — o convite de assinatura do contrato, o código de assinatura, os lembretes e os avisos podiam não chegar. Agora o sistema sabe quem escreveu nas últimas 24 h e, para os demais, manda pelo modelo aprovado "aviso_romatec" (o mesmo texto, numa mensagem só). Vale para todos os envios do CRM.

## 1.214.1 — 2026-11-28
tipo: patch
obrigatoria: nao
titulo: Enquadrar a foto: agora dá para arrastar
publico: todos

### Correções
- Contrato › Carteirinhas › Ajustar: a foto agora se move em qualquer direção (antes só girava) e dá para afastar além do tamanho original. O espaço que sobra é preenchido com a própria foto desfocada.

## 1.214.0 — 2026-11-28
tipo: minor
obrigatoria: nao
titulo: Carteirinhas e documentos dos dependentes dentro do contrato, com a foto enquadrada
publico: todos

### Novo
- Contrato › Carteirinhas: ao enviar a foto, abre a tela de enquadrar — arraste para centralizar o rosto, aproxime (ou faça pinça no celular) e gire. A foto sai exatamente assim na carteirinha e no contrato. Para fotos já enviadas, use "Ajustar".
- Minuta e contrato: novo "Complemento do Anexo X — Carteirinhas do condomínio", com uma página por pessoa (titular, cônjuge e cada dependente): a foto no alto, os dados, a carteirinha (frente e verso, como modelo até a assinatura) e o documento do dependente logo abaixo; os demais documentos seguem nas folhas seguintes.

## 1.213.0 — 2026-11-28
tipo: minor
obrigatoria: nao
titulo: Link da proposta com imagem e nome do plano no WhatsApp
publico: todos

### Novo
- Simulador › Proposta PDF › Enviar pelo WhatsApp: o link agora aparece com a imagem do financiamento e o nome da proposta (Proposta A — Plano 13º, Proposta B — Prazo longo, Proposta C — Entrada parcelada, Proposta Entrada 30%) e a chácara. Ao tocar, abre o PDF como antes.

## 1.212.0 — 2026-11-28
tipo: minor
obrigatoria: nao
titulo: Convite do Recrutamento chega a quem nunca falou com o número
publico: admin

### Novo
- Recrutamento: cada convite mostra se o WhatsApp foi enviado, entregue, lido ou se não chegou (com o motivo). Quando não chega, o card avisa para copiar o Link e mandar pelo seu WhatsApp.
- Recrutamento: com o WhatsApp oficial, o convite sai pelo modelo de mensagem aprovado pela Meta, que chega mesmo para quem nunca conversou com o número. Basta aprovar o modelo no WhatsApp Manager e informar o nome dele no Railway (WHATSAPP_CLOUD_TEMPLATE_CONVITE).

## 1.211.3 — 2026-11-28
tipo: patch
obrigatoria: nao
titulo: Cadastros do formulário do Meta chegando direto no CRM
publico: todos

### Correções
- Leads do formulário do Instagram/Facebook: o CRM passou a aceitar o aviso do Meta mesmo quando a chave do app foi colada com espaço no fim, e aceita também a chave do WhatsApp oficial (mesmo app). Antes o cadastro era recusado e só entrava pelo CSV.

## 1.211.2 — 2026-11-27
tipo: patch
obrigatoria: nao
titulo: Aviso de lead novo com a nota do formulário
publico: todos

### Correções
- Aviso de lead novo no WhatsApp: cadastro do formulário do Instagram/Facebook agora chega com a nota A/B/C certa (ex.: "Score 100 (QUENTE)"). Antes o aviso saía antes da nota ser calculada e mostrava "Score 0 (FRIO)" para todos.

## 1.211.1 — 2026-11-27
tipo: patch
obrigatoria: nao
titulo: Nota dos cadastros do formulário do Instagram/Facebook
publico: todos

### Correções
- Leads qualificados: o CRM agora reconhece as respostas do formulário do Meta pelo texto de cada pergunta ("Quando pretende comprar?", "Onde você mora?"...). Antes só lia se o campo tivesse o nome curto (momento, regiao...), e o cadastro chegava sem a nota A/B/C.

## 1.211.0 — 2026-11-27
tipo: minor
obrigatoria: nao
titulo: Lista de associados com parcelas em aberto (PDF)
publico: todos

### Novo
- Financeiro › Extrato por comprador: botão "Devedores (PDF)" com a lista simples dos associados que têm parcelas em aberto: nome, chácara, quantas parcelas estão em aberto (as vencidas em vermelho) e o saldo devedor, com o total no fim.

## 1.210.1 — 2026-11-27
tipo: patch
obrigatoria: nao
titulo: Página de política de privacidade
publico: todos

### Novo
- Página pública de política de privacidade em /privacidade (LGPD), com os dados da Romatec, o que é coletado, para que, com quem é compartilhado, como sair das mensagens e como pedir acesso, correção ou exclusão. É o link exigido pela Meta nos formulários de cadastro dos anúncios.
- O aviso de cookies das páginas de divulgação ganhou o link para a política.

## 1.210.0 — 2026-11-26
tipo: minor
obrigatoria: nao
titulo: Telas mais fáceis no celular (entrega 1)
publico: todos

### Melhorias
- Funil de leads: no celular aparece uma etapa por vez. As etapas ficam numa barra no topo, com a quantidade de leads em cada uma. No computador as colunas continuam lado a lado.
- Lead: mostra o "Próximo passo" (o que falta perguntar ao cliente). O botão "Conversar no WhatsApp" fica sempre ao alcance do polegar no celular. "Marcar perdido" saiu do meio das outras ações.
- Contrato: "Cancelar contrato", "Excluir contrato" e "Solicitar cancelamento" ficam num bloco separado e recolhido no fim, longe do "Gerar definitivo".
- Novo contrato: mostra "Passo X de 3" com barra de progresso. No celular, Voltar e Continuar ficam fixos embaixo.
- Painel: os indicadores de leads aparecem logo no começo. O relógio fica só no computador.
- Botões e filtros maiores para tocar no celular (funil, lead, contratos, painel do lote). No topo do celular, o logo leva ao Painel.

## 1.209.4 — 2026-11-26
tipo: patch
obrigatoria: nao
titulo: Rota do Bom Jardims sai do Centro de Açailândia
publico: todos

### Correções
- Como chegar ao Bom Jardims: o ponto de saída passa a ser o Centro de Açailândia, e não mais a Prefeitura Municipal. Vale para o Passeio no Mapa, a página da rota, os links do Google Maps e do Apple Maps e o texto de divulgação no WhatsApp.

## 1.209.3 — 2026-11-26
tipo: patch
obrigatoria: nao
titulo: Passeio no Mapa: link desligado sai da lista
publico: todos

### Melhorias
- Empreendimento › Passeio › Passeios enviados: ao desligar um link (botão de energia), ele pede confirmação e some da lista. Quem abrir o link antigo vê que o passeio foi encerrado.

## 1.209.2 — 2026-11-26
tipo: patch
obrigatoria: nao
titulo: Passeio no Mapa: pontos de referência no percurso
publico: todos

### Melhorias
- Passeio no Mapa › Como chegar: o percurso mostra os pontos de referência numerados (Prefeitura, BR-222, PRF, entrada da estação ferroviária, duas ferrovias, Balneário Walter Figueiredo e Portal). No mapa entram como pinos os que já têm a localização cadastrada; os demais aparecem na lista do passo até a localização ser informada.

## 1.209.1 — 2026-11-26
tipo: patch
obrigatoria: nao
titulo: Passeio no Mapa: zoom, giro e satélite corrigidos
publico: todos

### Correções
- Passeio no Mapa: o mapa ficava travado. Agora dá para ampliar e reduzir com dois dedos, arrastar, girar e inclinar a qualquer momento, e há os botões de mais, menos e bússola no canto.
- Passeio no Mapa: ao aproximar muito, o satélite virava cinza com "Map data not yet available". Agora a imagem de satélite é ampliada no zoom alto em vez de sumir.
- Passeio no Mapa › Como chegar: se o mapa terminasse de carregar depois de o cliente avançar, a câmera não se afastava para mostrar o trajeto. Agora sempre mostra o caminho inteiro até a entrada.

## 1.209.0 — 2026-11-26
tipo: minor
obrigatoria: nao
titulo: Passeio no Mapa: link para o cliente ver o loteamento passo a passo
publico: todos

### Novo
- Empreendimento › Passeio: gere um link para o cliente (com um lote em destaque, se quiser), copie ou mande no WhatsApp. O cliente abre no celular, sem login, e vê o loteamento em passos: abertura do planeta ao condomínio, como chegar, o sol ao longo do dia, os lotes com área e situação e o botão "Quero este lote", que abre a conversa com você.
- Você e o administrador recebem aviso quando o cliente abre o link e quando toca em "Quero este lote". A lista mostra quantas vezes cada link foi aberto e os cliques.
- O preço só aparece se o link estiver com "Mostrar preço" e o empreendimento liberar preço ao público. Lote vendido nunca aparece como disponível. O link vale 30 dias e pode ser desativado.

## 1.208.5 — 2026-11-26
tipo: patch
obrigatoria: nao
titulo: Cotas do mapa legíveis no celular em qualquer zoom
publico: todos

### Correções
- Mapa do empreendimento › Cotas: as medidas ficavam minúsculas no celular e diminuíam ao ampliar. Agora o código, a área e as medidas dos lados têm tamanho fixo e legível na tela. As medidas dos lados aparecem quando o lote fica largo o bastante para não encavalar com o código.

## 1.208.4 — 2026-11-25
tipo: patch
obrigatoria: nao
titulo: Comissão paga ao corretor não aparece mais duas vezes no Painel financeiro
publico: admin

### Correções
- Painel financeiro › Movimentações: o repasse ao corretor que saiu do caixa aparecia duas vezes, uma como despesa "Comissões" e outra como "Comissão de corretor (repasses)". Agora fica só a despesa, e os totais de saída do período voltam ao valor certo.

## 1.208.3 — 2026-11-25
tipo: patch
obrigatoria: nao
titulo: Certificado guardado na assinatura do demonstrativo e prévia que sempre abre
publico: admin

### Melhorias
- Assinar o demonstrativo: ao escolher o arquivo do certificado, deixe marcado "Guardar este certificado". Ele fica cifrado no CRM (a senha não é guardada) e, nas próximas vezes, só a senha é pedida. A janela mostra qual certificado está guardado e até quando vale.
### Correções
- "Conferir a prévia antes de assinar" sempre gera a prévia na hora, mesmo quando já existia um demonstrativo assinado que não abria.

## 1.208.2 — 2026-11-25
tipo: patch
obrigatoria: nao
titulo: Demonstrativo assinado volta a ser enviado ao corretor
publico: admin

### Correções
- Comissões: o demonstrativo assinado não ia ao corretor (erro "HTTP 401"), porque o serviço de arquivos recusava entregar o PDF. Agora ele fica guardado no próprio CRM. Nas comissões com "assinado (não enviado)", clique em "Assinar de novo e enviar".

## 1.208.1 — 2026-11-25
tipo: patch
obrigatoria: nao
titulo: Leitor de comprovante próprio e recado para a proprietária nas correções
publico: admin

### Melhorias
- Leitor de comprovante: o CRM agora lê sozinho a foto, o print ou o PDF escaneado do comprovante (como os do Pix do Asaas), sem depender da IA. O valor lido é conferido com o da parte da comissão: se não bater, o registro não é feito. Se mesmo assim não conseguir ler, ele pede o valor que está no comprovante e só aceita se for igual ao da comissão.
- Trocar ou remover o comprovante de uma comissão paga e "Debitar do caixa" abrem uma janela com "Recado para a proprietária". O recado vai no topo da mensagem e do documento da ciência, e a ciência é pedida de novo com o documento corrigido. O botão "Usar o texto de correção" preenche um recado pronto para o caso do comprovante anexado à chácara errada.

## 1.208.0 — 2026-11-25
tipo: minor
obrigatoria: nao
titulo: Simulação de CBS/IBS no contrato, demonstrativo assinado e ciência com a base da comissão
publico: admin

### Novo
- Contrato › bloco "CBS/IBS (simulação)", abaixo do Plano, só para o administrador. A simulação usa as calculadoras oficiais da Receita pelo AvalieImob. Você confirma a data da operação e o valor e informa os códigos NBS, CST e cClassTrib confirmados pelo contador (o sistema não sugere código). Na tela aparecem a base, a CBS e o IBS. Cada simulação fica guardada no contrato, e a próxima já vem com os códigos da última. É só estimativa: não substitui o emissor nem o contador. O bloco só aparece quando o simulador está ligado no AvalieImob.
- Comissões: o demonstrativo do corretor só vai a ele depois de assinado com o seu certificado digital. Ao marcar a comissão como paga, o CRM abre "Assinar o demonstrativo": confira a prévia, informe a senha do certificado e ele sai assinado no WhatsApp do corretor. As comissões pagas mostram "aguarda a sua assinatura" ou "assinado e enviado".
- Ciência da proprietária com a base da comissão: a mensagem e o comunicado em PDF mostram o valor de venda, o percentual e o total da comissão, quanto é do escritório e quanto é do corretor, a divisão da parte paga e as condições do comprador, como no contrato.
- Comprovante conferido: ao anexar o comprovante de uma comissão, o CRM lê o valor. Se for diferente do valor da parte, aparece o aviso e o registro não é feito. Nas comissões pagas, você também pode trocar ou remover o comprovante; se o demonstrativo já estava assinado, ele precisa ser assinado de novo.

## 1.207.0 — 2026-11-25
tipo: minor
obrigatoria: nao
titulo: Comissão do corretor com demonstrativo em PDF e saída no caixa da proprietária com ciência
publico: admin

### Novo
- Financeiro › Comissões: ao marcar a comissão como paga, o corretor recebe no WhatsApp um demonstrativo em PDF com o comprovante anexo. O documento traz o valor pago e a parte da comissão (ex.: 50% na entrada), o contrato, a chácara, a vendedora e o comprador, e as condições que ficaram para o comprador. Traz também todas as partes da comissão com a data prevista de cada repasse, em até 5 dias úteis da compensação do pagamento do cliente.
- Botões nas comissões pagas: baixar o demonstrativo, reenviar ao corretor e "Debitar do caixa" para os repasses registrados antes desta versão.
- O repasse ao corretor sai do caixa do empreendimento como despesa "Comissões", desconta do saldo da proprietária e manda a ela o comunicado de saída para dar a ciência. Fica marcado "Pago com o caixa do empreendimento"; desmarque se não for o caso.
- A comissão de gestão foi dividida em duas saídas: a parte do escritório sai quando você registra o recebimento, e a parte do corretor sai no repasse a ele. Cada uma tem a sua ciência, e as duas somam os 5%, sem contar duas vezes. Recebimentos antigos lançados com a parte inteira são corrigidos sozinhos quando o repasse do corretor dessa parte sai do caixa.
- Portal da proprietária: cada comissão mostra quanto foi para o escritório e quanto foi para o corretor, e o que já saiu do caixa.

### Melhorias
- Fábrica de criativos no celular: a prévia das peças ficou no tamanho da tela, as mídias aparecem pelo nome do arquivo e o botão Aprovar some nas peças com erro.

## 1.206.0 — 2026-11-25
tipo: minor
obrigatoria: nao
titulo: Fábrica diária de criativos e nota do lead que muda com o comportamento
publico: admin

### Novo
- Campanhas no Instagram › Fábrica de criativos: todo dia o CRM monta as pautas a partir dos Materiais do Bom Jardims. São quatro peças: Reels de anúncio com entrada e parcelas, Reels para seguidores, carrossel 4:5 e Stories. O tema muda com o dia da semana (obra, natureza, mapa, pagamento, segurança, visita e família), e a mesma mídia não volta antes de 14 dias.
- As peças saem montadas no padrão da marca: gancho no topo, selo verde e dourado e cartão final ("Agende sua visita" ou "+ Seguir").
- Fila de aprovação: ver o vídeo ou as fotos, trocar uma mídia, editar a legenda, aprovar ou descartar. Nada é publicado no Instagram por aqui.
- Catálogo das mídias: marque os temas de cada foto e vídeo e indique quando tem texto ou logo gravado. O CRM sugere temas pelo nome do arquivo. Mídia com "preço", "condições" ou "tabela" no nome fica de fora.
- Condições nas peças com preço: o administrador confirma a entrada e as parcelas. A confirmação vale 30 dias; sem ela, as peças com preço não podem ser aprovadas.
- Gerar sozinho às 6h: o administrador liga ou desliga. Começa desligado.
- Leads do formulário qualificado: a nota passa a mudar com o comportamento. Sobe 10 quando o cliente responde no WhatsApp e 15 quando a visita é agendada ou confirmada. Cai 15 se ele ficar 24 horas sem responder; se responder depois, o desconto sai. Se a nota subir para A, o escritório recebe o aviso para chamar em até 5 minutos.

## 1.205.0 — 2026-11-24
tipo: minor
obrigatoria: nao
titulo: Leads qualificados do Instagram: nota A/B/C, importação da Central de Leads e funil até a venda
publico: admin

### Novo
- Campanhas no Instagram › Leads qualificados: importa o arquivo baixado da Central de Leads da Meta (CSV, inclusive o UTF-16 com tabulação que a Meta gera). O CRM grava as respostas do formulário com filtro (procura, momento, pagamento, prioridade, região e visita), dá a nota de 0 a 100 e separa em A, B e C.
- Lead A (nota 70 ou mais): aviso imediato no seu WhatsApp e no sininho, com as respostas e o link do WhatsApp do cliente, para chamar em até 5 minutos. Lead B: segue no atendimento normal. Lead C: etiqueta "nutricao", fora da fila do corretor.
- Leads que chegam pelo webhook da Meta com esse formulário recebem a mesma nota e o mesmo encaminhamento, sozinhos.
- Reimportar o mesmo arquivo não duplica leads. A mensagem de boas-vindas no WhatsApp é opcional na importação.
- Painel por campanha: leads, % de A, visitas agendadas e feitas, propostas e vendas. Informando o gasto do Gerenciador, mostra custo por lead A, por visita e por venda.
- Projeção do funil: com a verba por mês, as unidades e o prazo, mostra vendas por mês, meses para vender tudo, custo por venda e a verba necessária, nos cenários conservador, base e otimista, ou com as taxas reais do CRM quando houver 20 leads.
- O roteiro do formulário (nomes dos campos, perguntas, pontos e lógica condicional) fica na tela para montar na Meta.

## 1.204.0 — 2026-11-24
tipo: minor
obrigatoria: nao
titulo: Comissão do corretor paga com comprovante e aviso no WhatsApp
publico: todos

### Novo
- Financeiro › Comissões › Marcar paga: dá para anexar o comprovante do Pix ou da transferência (PDF ou foto). O repasse fica registrado como pago, com o comprovante guardado.
- O corretor recebe no WhatsApp o aviso do pagamento (valor, parte da comissão, chácara, contrato, data e forma) com o comprovante anexado. A opção vem marcada e pode ser desligada.
- Nas comissões pagas aparece o link "comprovante".

## 1.203.0 — 2026-11-24
tipo: minor
obrigatoria: nao
titulo: Planejador de campanhas no Instagram (vendas + seguidores)
publico: admin

### Novo
- Conteúdo e atividades › Campanhas no Instagram (administrador e secretária): planeja as duas campanhas da Meta só no Instagram — vendas (conversas no WhatsApp) e seguidores (visitas ao perfil).
- Calcula a campanha anterior a partir do relatório (custo por conversa, CPM, frequência, conversas por 1.000 alcançados). Já vem com os números da BJ_WHATSAPP_2DIAS_2026.
- Divide o orçamento (50/50 por padrão), mostra o valor por dia, os conjuntos frio e remarketing (70/30) e a projeção de conversas e de seguidores. Avisa com clareza quando a meta de seguidores não cabe no orçamento.
- Traz o passo a passo no Gerenciador de Anúncios, as regras de corte (dias 1 a 3) e a preparação do perfil.
- Gera os textos prontos para copiar: anúncio de vendas, anúncio de seguidores, legendas dos dois Reels, mensagem automática do WhatsApp e os ganchos do topo do vídeo, com os dados do empreendimento editáveis.
- Botão "Plano em PDF" com tudo isso.

## 1.202.0 — 2026-11-24
tipo: minor
obrigatoria: nao
titulo: Comissão de gestão paga pela proprietária: registro e saída do caixa
publico: admin

### Novo
- Financeiro › Comissões: quadro "A receber da proprietária — comissões das vendas". O comprador paga a entrada inteira à proprietária e ela repassa os 5% por Pix. Cada parte da comissão fica "Devida" quando o comprador paga a parcela e "Programada" antes disso. O botão "Marcar recebida" registra o Pix.
- Ao marcar a comissão como recebida (das vendas ou das concessões), o sistema lança a saída "Comissões" já paga no caixa do empreendimento. Desfazer o registro cancela essa saída.
- Portal do empreendedor: as comissões aparecem como "a pagar", "programada" ou "paga em …". O saldo dela desconta só as que ainda não pagou; as pagas já saíram do caixa.

## 1.201.0 — 2026-11-24
tipo: minor
obrigatoria: nao
titulo: Despesa bancada por terceiro (empréstimo), saldo da proprietária e divisão da comissão
publico: todos

### Novo
- Despesas: "De onde saiu o dinheiro?" — caixa do empreendimento ou recurso de terceiro. No recurso de terceiro informe quem pagou, CPF/CNPJ, como foi (empréstimo, permuta, adiantamento ou outro) e a finalidade do débito, e anexe o comprovante do pagamento feito da conta dele.
- Recurso de terceiro não sai do caixa: vira saldo devedor do empreendimento com quem pagou. O botão "Devolver" registra a devolução, que sai do caixa na data. O quadro "Dívida do empreendimento com terceiros" mostra quanto cada um bancou, quanto foi devolvido e o que está em aberto.
- O botão "Origem" corrige de onde saiu o dinheiro numa despesa já paga.
- A ciência da proprietária, nessas despesas, vira "Comunicação de saída e reconhecimento de débito": ela confirma a saída e o saldo devedor, com a mesma assinatura por código no WhatsApp.
- Fluxo de caixa: as despesas bancadas por terceiros aparecem à parte, com a dívida em aberto; a devolução entra como saída.
- Portal do empreendedor: "Seu saldo no empreendimento" = caixa menos as comissões de gestão já devidas, as comissões das concessões a pagar e o que deve a quem bancou despesas. Mostra também a comissão integral das concessões (5%), as comissões das vendas devidas e programadas e as despesas bancadas por terceiros.
- Financeiro › Comissões (administrador e secretária): cada concessão mostra a divisão dos 5% — 3% do escritório e 2% para repassar ao corretor; quando o corretor é do escritório, o valor é integral do escritório. Corretor não vê essa informação.

## 1.200.0 — 2026-11-24
tipo: minor
obrigatoria: nao
titulo: Ajudante administrativo, fluxo de caixa da proprietária e assinatura na ciência
publico: todos

### Novo
- Recrutamento: novo perfil "Ajudante administrativo", para quem só atende os leads. O convite e o formulário não pedem CRECI (só selfie, documento com foto e comprovante de residência, opcional). O login é pelo CPF ou e-mail.
- O ajudante vê só os leads encaminhados a ele, sem financeiro, contratos nem disparos (o administrador pode liberar módulos por pessoa em Equipe). Em Leads recebidos, o botão "Passar ao corretor" entrega o fechamento a um corretor ativo, com um recado: o corretor é avisado no WhatsApp e o lead sai da lista do ajudante.
- Portal do empreendedor: nova seção "Fluxo de caixa", com entradas (parcelas recebidas), saídas (despesas do empreendimento), saldo acumulado e previsão. Cada despesa mostra a ciência da proprietária ("Aguardando você" ou "Ciente em …", com o documento assinado).

### Melhorias
- Ciência de despesa: o documento confirmado traz o carimbo da assinatura eletrônica na linha da proprietária (nome, data e hora, IP e o código do documento), e o manifesto passa a indicar o papel de proprietária.
- A proprietária recebe no WhatsApp o comunicado em PDF junto com o link e, depois que confirma, a via assinada.
- Financeiro › Despesas: botão "Enviar via assinada" refaz a via com o carimbo (também para as ciências já confirmadas) e manda no WhatsApp dela. Se o WhatsApp não sair ao pedir a ciência, o aviso agora mostra o motivo.

## 1.199.1 — 2026-11-24
tipo: patch
obrigatoria: nao
titulo: Extrato: concessão assinada não aparece mais como aguardando assinatura
publico: admin

### Correções
- Extrato por comprador: contrato sem parcelas do comprador só aparece como "Aguardando assinatura" se ainda não foi assinado. Concessão da proprietária (como o BJ-2026-0004) aparece como "Concessão (sem cobrança)" e contrato assinado sem parcelas como "Assinado, sem parcelas". Vale também para a tela do empreendedor e a planilha.

## 1.199.0 — 2026-11-24
tipo: minor
obrigatoria: nao
titulo: Ciência da proprietária nas saídas de recursos
publico: admin

### Novo
- Financeiro › Despesas: botão "Pedir ciência" em cada saída de um empreendimento. A proprietária recebe no WhatsApp o valor, o destino, o motivo e a data do pagamento, abre o link, confere o documento com o comprovante anexado e confirma com o código que chega no WhatsApp, como na autorização de venda.
- Na Nova despesa, a opção "Pedir a ciência da proprietária no WhatsApp ao lançar" já vem marcada quando a despesa é de um empreendimento.
- A lista mostra "Aguardando ciência da proprietária" ou "Proprietária ciente em …". Clicando, abre o documento confirmado, com o manifesto de evidências (data, hora, IP e aparelho), para a prestação de contas.
- Dá para reenviar o mesmo link ou gerar um novo pedido (o link anterior deixa de valer).

## 1.198.0 — 2026-11-24
tipo: minor
obrigatoria: nao
titulo: Despesa lê o comprovante e chave geral dos robôs
publico: admin

### Novo
- Financeiro › Despesas › Nova despesa: botão "Ler comprovante". Mande o PDF ou a foto do comprovante (Pix, TED, boleto) e o sistema preenche valor, fornecedor, data, forma de pagamento e anota o ID da transação, o CNPJ e o banco de quem recebeu. O arquivo é anexado sozinho quando a despesa é lançada. Se o valor digitado for diferente do comprovante, o sistema avisa.
- Respostas automáticas: chave geral "Pausar todos os robôs". Para de uma vez o robô do empreendimento, o robô geral, a régua, o follow-up e a retomada dos leads importados. As mensagens recebidas ficam no histórico de quem já é lead, e ninguém novo vira lead enquanto estiver pausado.

### Melhorias
- Robô desligado agora aparece em vermelho na tela de Respostas automáticas.

## 1.197.0 — 2026-11-24
tipo: minor
obrigatoria: nao
titulo: WhatsApp oficial da Meta pronto para ligar
publico: admin

### Novo
- O CRM pode enviar e receber pela API oficial do WhatsApp (Meta), com número verificado que não depende de QR code nem cai. Robô, retomada, avisos ao José e aos corretores, documentos e vídeos passam a sair por ela quando for ligada.
- A retomada dos leads importados sai no modelo aprovado pela Meta, com o primeiro nome do cliente. Avisos e lembretes fora das 24 h saem no modelo padrão.
- Áudio e foto que o cliente manda pela API oficial chegam ao robô e ao agente de imóveis como antes.
- Configurações › WhatsApp oficial: o que falta configurar, situação do número (qualidade e limite de clientes novos por dia), teste de envio e os atalhos que o cliente vê ao abrir a conversa.
- Enquanto a API oficial não for ligada, nada muda: o CRM segue na Z-API.

## 1.196.1 — 2026-11-24
tipo: patch
obrigatoria: nao
titulo: Leads importados: cores por situação, botão "Ao corretor" e remover da lista
publico: admin

### Melhorias
- Leads importados: cada linha ganhou uma cor, com legenda no topo. Azul: respondeu ao robô, pode ir para o corretor. Verde: sem resposta, o robô continua tentando. Amarelo: livre, o robô ainda não mandou mensagem.
- Botão "Ao corretor" em quem respondeu: encaminha ao corretor escolhido e o robô sai da conversa (não manda mais retomada, nem os lembretes de 24 h, 3 e 7 dias, nem responde).
- Botão "Remover" para quem não precisa mais estar na lista, como quem já comprou ou está aguardando retorno. O lead continua no CRM e o robô para de falar com ele. Os removidos ficam no filtro "Removidos da lista", com a opção "Voltar à lista".
- Ao encaminhar um lead que ainda está com o robô (verde), o sistema avisa antes.

## 1.196.0 — 2026-11-24
tipo: minor
obrigatoria: nao
titulo: Tour 3D com cortes no ritmo da música e textos animados
publico: corretor

### Melhorias
- Tour 3D: com a música do sistema (suave, animada ou elegante), as fotos trocam no ritmo da batida. Dá para desligar na opção "Trocar as fotos no ritmo da música".
- A câmera chega mais rápido no enquadramento e desacelera devagar, sem parar no meio da cena.
- Título, preço e contato entram subindo, um depois do outro, e o cartão final aparece linha por linha.
- Nas trocas com zoom ou clarão, a imagem dá uma tremida curta, como um corte de cinema.

## 1.195.3 — 2026-11-23
tipo: patch
obrigatoria: nao
titulo: Leads importados: robô verde ou vermelho e contadores no topo
publico: admin

### Melhorias
- Leads importados: no topo, o robozinho fica verde quando está enviando e vermelho quando está parado, com o motivo (limite do dia, fora do horário, domingo, pausado ou fila vazia).
- Contadores no topo: conversando com o robô, qualificados, com corretor, sem resposta, na fila (ainda sem mensagem) e saíram; tocar em um abre a lista daquele grupo.
- No celular, a lista virou cartões (nome, telefone, situação, respostas e retomada) em vez da tabela larga.

## 1.195.2 — 2026-11-23
tipo: patch
obrigatoria: nao
titulo: Aviso no seu WhatsApp quando o cliente quer
publico: admin

### Novo
- Quando o robô termina a qualificação (finalidade, prazo e pagamento), ou o cliente pede visita ou quer fechar, chega um aviso no WhatsApp do José com o nome, o telefone, as respostas, o link para falar com o cliente e o link do lead no CRM. Um aviso por motivo a cada 24 h por cliente.

### Melhorias
- A persistência do robô continua só com quem conversou: a régua (24 h, 3 dias, 7 dias) recomeça a cada resposta do cliente.

## 1.195.1 — 2026-11-23
tipo: patch
obrigatoria: nao
titulo: Retomada mais devagar e filtro Novos
publico: admin

### Melhorias
- Retomada dos importados mais devagar para proteger o número: uma a cada 7 a 12 minutos, até 30 por dia, de segunda a sábado, das 8 h às 20 h.
- Quem não responde a retomada não recebe mais nenhuma mensagem automática; o robô só conversa com quem responde.
- O robô espera alguns segundos mostrando "digitando…" antes de responder.
- Leads importados: novo filtro "Novos (para trabalhar)", já aberto ao entrar, sem quem foi atendido, está com corretor, pediu para sair ou foi perdido.

### Correções
- Nome de usuário do WhatsApp (ex.: "metalmixma") não vira mais o nome na saudação.

## 1.195.0 — 2026-11-23
tipo: minor
obrigatoria: nao
titulo: Robô do Bom Jardims com vídeos e links das páginas
publico: admin

### Novo
- O robô responde como o corretor manda: o vídeo com áudio (formas de pagamento, mapa 3D, como chegar, visita e retorno, rio e água, escritório, contrato) com o texto na legenda, numa mensagem só.
- Todas as respostas levam o link da página certa (pagamento, mapa 3D, como chegar, agendar visita, rio e água, escritório, contrato e retorno), com o código do corretor do lead.
- Três respostas novas: Como chegar, O rio e a água e Endereço do escritório.

### Melhorias
- Textos mais curtos e com uma pergunta por vez; "Condições especiais" com os planos de entrada a partir de R$ 10 mil e "Mapa com lupa e mapa 3D". A visita fica para quem já decidiu, com busca de carro.
- Quem nunca editou os textos já recebe os novos; texto editado na tela continua o seu (use "Voltar ao padrão" para pegar o novo).

## 1.194.0 — 2026-11-23
tipo: minor
obrigatoria: nao
titulo: Leads importados: tela própria e encaminhamento aos corretores
publico: admin

### Novo
- Leads › Leads importados: os contatos trazidos da agenda do celular ficam numa tela própria, separados dos leads de captação. Mostra a retomada, as respostas ao robô (finalidade, prazo e pagamento) e a situação de cada um, com filtros (sem corretor, responderam, quentes, ainda não responderam).
- Na mesma tela você seleciona os leads e encaminha para um corretor; o encaminhamento entra no relatório da Distribuição. A secretária também tem acesso. A importação do arquivo fica na aba "Importar arquivo" (só administrador).

### Melhorias
- Distribuição: novo filtro "Tipo de lead" (captação ou importados do celular) e a marca "Importado do celular" na lista.

## 1.193.1 — 2026-11-23
tipo: patch
obrigatoria: nao
titulo: Importar contatos: números sem DDD
publico: admin

### Melhorias
- Importar contatos: números salvos sem DDD entram com o DDD 99, e números com código de operadora, como (015 99) 99177-7243, também são reconhecidos.

## 1.193.0 — 2026-11-23
tipo: minor
obrigatoria: nao
titulo: Importar contatos do celular e qualificar pelo robô
publico: admin

### Novo
- Leads › Importar contatos: suba o arquivo de contatos exportado do celular (.vcf ou .csv). Entram só os contatos cujo nome termina com o marcador (ex.: CCBJ), sem repetir quem já está no CRM.
- Cada contato vira lead do Bom Jardims e recebe uma mensagem de retomada pelo número do CRM, aos poucos (uma a cada 2 minutos, das 8 h às 20 h, até 80 por dia), com opção de sair.
- Quando o cliente responde, o robô pergunta finalidade, prazo e forma de pagamento. Quem quer fechar em até 3 meses vai para você com o resumo; os demais seguem com as novidades do robô.
- Acompanhamento na mesma tela: enviados, respostas de cada cliente e etapa, com pausar, continuar e cancelar.

## 1.192.5 — 2026-11-23
tipo: patch
obrigatoria: nao
titulo: Links de divulgação atualizados
publico: corretor

### Melhorias
- Links de divulgação: entraram o link de retorno (ligação ou visita para fechar), a minuta do contrato com áudio e o endereço do escritório. Os textos de agendar visita, como chegar, rio, mapa 3D e formas de pagamento agora citam os áudios e explicam que as dúvidas são tiradas pelo WhatsApp e a visita é para escolher e fechar.

## 1.192.4 — 2026-11-23
tipo: patch
obrigatoria: nao
titulo: Contrato: áudio explicativo e imagem nova
publico: corretor

### Melhorias
- A página da minuta do contrato ganhou um áudio de 2 minutos com os principais pontos, antes do documento. A prévia do link no WhatsApp tem imagem nova.

## 1.192.3 — 2026-11-23
tipo: patch
obrigatoria: nao
titulo: Prévia própria do link do contrato
publico: corretor

### Melhorias
- O link da minuta do contrato do Bom Jardims mostra no WhatsApp a imagem do contrato com "Contrato de compra e venda — Leia a minuta completa com calma".

## 1.192.2 — 2026-11-23
tipo: patch
obrigatoria: nao
titulo: Escritório: foto da Daniele
publico: corretor

### Melhorias
- O contato da Daniele Cavalcante na página do escritório passa a mostrar a foto dela. O contato do corretor mostra a foto do cadastro quando houver.

## 1.192.1 — 2026-11-23
tipo: patch
obrigatoria: nao
titulo: Escritório: contato da Daniele
publico: corretor

### Melhorias
- A página do escritório passa a mostrar também a Daniele Cavalcante, secretária da Romatec, com o botão de WhatsApp dela.

## 1.192.0 — 2026-11-23
tipo: minor
obrigatoria: nao
titulo: Página do escritório renovada
publico: corretor

### Novo
- A página do escritório ganhou foto no topo e um selo que mostra na hora se o escritório está aberto ("Aberto agora · até 12h", "Fechado agora · abre às 15h" ou "Hoje só com agendamento"), no horário de Açailândia e considerando os feriados nacionais de data fixa.
- "Como chegar" vem primeiro, com o Google Maps em destaque. A tabela de horários destaca o dia de hoje. Há um player de áudio novo (52 segundos), o passo a passo da visita, a lista de contatos e a barra fixa "Combinar a visita pelo WhatsApp".

## 1.191.1 — 2026-11-23
tipo: patch
obrigatoria: nao
titulo: Escritório: nova imagem e áudio explicativo
publico: corretor

### Melhorias
- O link do escritório ganhou imagem nova na prévia do WhatsApp e um áudio de 45 segundos com o endereço e o horário de atendimento.

## 1.191.0 — 2026-11-23
tipo: minor
obrigatoria: nao
titulo: Página do escritório com endereço e horário
publico: corretor

### Novo
- Nova página romateccrm.com/escritorio para responder "onde fica o escritório": endereço (Rua São Raimundo, n.º 10, Centro, em frente ao Hotel Girafa), horário de segunda a sexta, das 9h às 12h e das 15h às 17h (sábados, domingos e feriados somente com agendamento), e botões do Google Maps, Waze e Apple Maps. No WhatsApp, o link mostra a imagem do escritório.

## 1.190.3 — 2026-11-22
tipo: patch
obrigatoria: nao
titulo: Prévia do agendar visita com o portal rústico
publico: corretor

### Melhorias
- A prévia do link de agendar visita passa a mostrar o projeto atual do portal rústico, com a guarita à esquerda.

## 1.190.2 — 2026-11-22
tipo: patch
obrigatoria: nao
titulo: Prévia própria do link de agendar visita
publico: corretor

### Melhorias
- O link de agendar visita do Bom Jardims mostra no WhatsApp a imagem do portal de entrada com "Agende sua visita — escolha o dia, o horário e a sua chácara".

## 1.190.1 — 2026-11-22
tipo: patch
obrigatoria: nao
titulo: Rio do Bom Jardims: deck e bangalô no espaço à margem
publico: corretor

### Melhorias
- O espaço de 10 metros lineares à margem segue a cláusula 2.5 do contrato. O condomínio entrega tenda e churrasqueira, e o comprador pode fazer, por conta própria e com aprovação da administração, deck, cabana, quiosque ou bangalô de madeira de até 16 m², sem alvenaria. Atualizado na página do rio, no site, na ficha usada nas respostas e no resumo do contrato.
- A página "O rio e a água" ganhou o áudio com a explicação completa.

## 1.190.0 — 2026-11-22
tipo: minor
obrigatoria: nao
titulo: Nova página: o rio e a água no Bom Jardims
publico: corretor

### Novo
- Página "O rio e a água", para mandar a quem pergunta do rio: explica que o rio não passa dentro das chácaras, que fica na área de preservação (área comum de todos os condôminos), que cada chácara tem a concessão de uso de 10 metros lineares à margem, só para estruturas removíveis, e como chega a água na chácara (poço artesiano, reservatório de 10.000 litros e hidrômetro individual).
- O link está em Links de divulgação, com a mensagem pronta e a imagem de prévia do rio no WhatsApp.

## 1.189.10 — 2026-11-22
tipo: patch
obrigatoria: nao
titulo: Áudio explicativo no como chegar
publico: corretor

### Melhorias
- A página "Como chegar" do Bom Jardims tem um áudio com o caminho passo a passo, do centro de Açailândia ao portal.

## 1.189.9 — 2026-11-22
tipo: patch
obrigatoria: nao
titulo: Áudio explicativo nas formas de pagamento
publico: corretor

### Melhorias
- A página de formas de pagamento do Bom Jardims tem um áudio explicando a entrada de 30% e os planos A, B e C, com o exemplo de uma chácara de R$ 160 mil.

## 1.189.8 — 2026-11-22
tipo: patch
obrigatoria: nao
titulo: Áudio explicativo no mapa 3D do Bom Jardims
publico: corretor

### Melhorias
- A página do mapa 3D tem um áudio de 1 minuto ensinando a girar, aproximar e tocar na chácara para ver a área e a situação.

## 1.189.7 — 2026-11-22
tipo: patch
obrigatoria: nao
titulo: Link de retorno: dúvidas pelo WhatsApp
publico: corretor

### Melhorias
- A página do link de retorno e a mensagem pronta passam a dizer que as dúvidas são tiradas pelo WhatsApp, com a ligação como opção para quem prefere conversar por telefone, como no áudio explicativo.

## 1.189.6 — 2026-11-22
tipo: patch
obrigatoria: nao
titulo: Áudio explicativo no link de retorno
publico: corretor

### Melhorias
- A página do link de retorno do Bom Jardims tem um áudio de 1 minuto e meio explicando as duas etapas do atendimento e as regras da visita.

## 1.189.5 — 2026-11-22
tipo: patch
obrigatoria: nao
titulo: Novas imagens de prévia dos links do Bom Jardims
publico: corretor

### Melhorias
- Mapa 3D, formas de pagamento, como chegar e agende seu retorno ganharam imagens novas na prévia do link no WhatsApp.

## 1.189.4 — 2026-11-22
tipo: patch
obrigatoria: nao
titulo: Prévia própria do link de retorno no WhatsApp
publico: corretor

### Melhorias
- O link de retorno mostra no WhatsApp a imagem de agenda com "Agende seu retorno — escolha o dia e o horário" e o texto explicando que é para marcar a ligação ou a visita para fechar.

## 1.189.3 — 2026-11-22
tipo: patch
obrigatoria: nao
titulo: Link de retorno: regras da visita em destaque
publico: corretor

### Melhorias
- A página do link de retorno ganhou um quadro "Importante sobre a visita": deslocamento de 17 km com hora marcada, só depois de tirar todas as dúvidas por telefone, para escolher a chácara e assinar o contrato, e quais documentos levar.

## 1.189.2 — 2026-11-22
tipo: patch
obrigatoria: nao
titulo: Prévias novas dos links do Bom Jardims no WhatsApp
publico: corretor

### Melhorias
- Ao colar o link no WhatsApp, a miniatura do mapa 3D agora mostra o logo e o slogan "Mais espaço, mais qualidade de vida".
- O link de como chegar mostra o ícone de localização com a distância de 17 km do centro de Açailândia.
- O link das formas de pagamento mostra a proposta com o ícone de R$ e "Financiamento direto, sem banco".

## 1.189.1 — 2026-11-22
tipo: patch
obrigatoria: nao
titulo: Link de retorno com o seu Instagram
publico: corretor

### Melhorias
- A página do link de retorno e a tela de confirmação mostram o botão "Siga no Instagram" com o seu perfil, e a mensagem pronta do link também traz o Instagram.

## 1.189.0 — 2026-11-22
tipo: minor
obrigatoria: nao
titulo: Link de retorno: o cliente marca a ligação ou a visita para fechar
publico: corretor

### Novo
- Novo link de retorno, para mandar quando você estiver ocupado: o cliente escolhe entre ligação para tirar dúvidas ou visita para escolher a chácara e fechar (buscamos de carro), o dia e o horário. Na visita, ele informa o endereço de busca e confirma que já decidiu pela compra.
- A página explica as duas etapas: todas as dúvidas (documentação, obras, valores, parcelas, materiais e contrato) são tiradas por telefone; o deslocamento de 17 km é só para escolher a posição e assinar.
- Só aparecem os horários em que alguém da equipe está livre. Se você já tem compromisso naquele horário, o retorno vai para o próximo corretor da roleta, pela mesma distribuição dos leads, e você recebe o aviso.
- O sistema avisa no WhatsApp perto da hora marcada: 10 minutos antes da ligação e 1 hora antes da saída para a busca. O cliente recebe a confirmação na hora.
- Agenda de visitas: novos botões "Copiar link de retorno" e "Copiar mensagem pronta", e a lista "Retornos marcados pelo link" com Ligar, WhatsApp, Feito e Cancelar.

## 1.188.4 — 2026-11-22
tipo: patch
obrigatoria: nao
titulo: Bom Jardims: textos do site alinhados à campanha
publico: corretor

### Correções
- As páginas do Bom Jardims passam a informar a situação atual: documentação, certificação e licenças em andamento; ruas em piçarra com sarjeta e meio-fio; lançamento oficial em 5 de dezembro; 84 chácaras.
- A margem do córrego aparece como concessão de uso de 10 metros lineares por chácara, só para estruturas removíveis. O deck junto ao rio é da área comum.
- A ficha do Bom Jardims usada nas respostas automáticas foi atualizada com as mesmas informações.

## 1.188.3 — 2026-11-21
tipo: patch
obrigatoria: nao
titulo: Sala de vídeo: câmera e microfone liberados na chamada
publico: corretor

### Correções
- A câmera e o microfone ficavam bloqueados dentro da chamada (no iPhone, no Android e no computador). Agora o navegador pede a permissão e a imagem aparece; compartilhar a tela também passa a funcionar.

## 1.188.2 — 2026-11-21
tipo: patch
obrigatoria: nao
titulo: Sala de vídeo: excluir salas encerradas
publico: corretor

### Melhorias
- Na lista de salas encerradas, o botão da lixeira apaga a sala da lista (pede confirmação). Só quem criou a sala ou o escritório pode excluir.

## 1.188.1 — 2026-11-21
tipo: patch
obrigatoria: nao
titulo: Sala de vídeo: convite sempre com o link do CRM
publico: corretor

### Melhorias
- Dentro da chamada, o convite do 8x8 saiu: para chamar alguém use "Copiar link" ou "Convidar pelo WhatsApp", que mandam o link da sala no CRM (romateccrm.com/sala/…), onde o convidado só digita o nome.
- O topo da chamada mostra o nome da reunião em vez do código da sala.

## 1.188.0 — 2026-11-20
tipo: minor
obrigatoria: nao
titulo: Sala de vídeo para reuniões com corretores e clientes
publico: corretor

### Novo
- Sala de vídeo (menu Relacionamento): crie a sala, convide pelo WhatsApp ou copie o link e faça a reunião pelo navegador — vídeo, áudio, chat, compartilhar tela e levantar a mão. O convidado entra pelo link só digitando o nome, no celular ou no computador.
- Convites de reunião: botão "Usar a sala de vídeo do CRM" cria a sala e já põe o link no convite.
- Quem criou a sala pode encerrá-la; o link deixa de funcionar.

### Avisos
- A chamada abre no Jitsi gratuito, numa aba do navegador (no primeiro acesso, quem cria a sala entra com a conta Google). Para a chamada abrir dentro do CRM, o administrador configura o Jitsi como serviço (JaaS).

## 1.187.1 — 2026-11-20
tipo: patch
obrigatoria: nao
titulo: Tour 3D: música no vídeo em qualquer celular e botão ouvir
publico: corretor

### Correções
- Tour 3D: a música passa a ser colocada no vídeo pelo servidor, no formato do WhatsApp — funciona também nos celulares que não gravam áudio no navegador (o vídeo saía mudo).

### Melhorias
- Botão de play em cada trilha (e na sua música) para ouvir antes de escolher.

## 1.187.0 — 2026-11-20
tipo: minor
obrigatoria: nao
titulo: Tour 3D: cadastrar imóvel novo e salvar o vídeo no imóvel
publico: corretor

### Novo
- Tour 3D: "+ Cadastrar imóvel novo" no seletor de imóvel — nome, endereço, cidade, preço e finalidade já vêm do tour, e as fotos vão junto para o cadastro.
- Depois de gerar, "Salvar no imóvel": o vídeo fica nos vídeos do imóvel (cartão, detalhes, página pública) e em Materiais.
- "Salvar no celular" baixa o MP4 para a galeria do aparelho.

## 1.186.1 — 2026-11-20
tipo: patch
obrigatoria: nao
titulo: Tour 3D: música tocando no WhatsApp
publico: corretor

### Correções
- Tour 3D: em alguns celulares o vídeo chegava mudo no WhatsApp. Agora o som é ajustado para o formato que o WhatsApp e o Instagram tocam (AAC) antes de baixar ou enviar.

## 1.186.0 — 2026-11-20
tipo: minor
obrigatoria: nao
titulo: Tour 3D: música, cômodos, logo, transições e carimbo do corretor
publico: corretor

### Novo
- Música de fundo no vídeo: trilhas Suave, Animada e Elegante criadas pelo próprio sistema (livres para o Instagram), ou uma música do seu aparelho, com volume ajustável e botão Ouvir na prévia.
- Nome do cômodo em cada foto (Sala, Cozinha, Suíte…), que aparece na cena correspondente.
- Logo do escritório no vídeo, no canto que você escolher; fica salvo no aparelho para os próximos vídeos.
- Transições entre as fotos: dissolver, flash, escurecer, deslizar (cima, baixo, esquerda, direita), girar e zoom — uma para o vídeo todo, variado, ou uma por foto.
- Carimbo profissional em todas as cenas: corretor com CRECI-F e imobiliária com CRECI-J. No final: preço, endereço do imóvel e, se quiser, CNPJ, endereço do escritório, Instagram, link do WhatsApp e site.

## 1.185.0 — 2026-11-20
tipo: minor
obrigatoria: nao
titulo: Tour 3D a partir de fotos
publico: corretor

### Novo
- Tour 3D a partir de fotos (menu Conteúdo e atividades): tire ou escolha fotos do imóvel (ou use as de um imóvel cadastrado) e o sistema cria um vídeo com movimento em 3D, com título, preço e seu contato.
- Formatos: Reel/Status (9:16), Apresentação (16:9) e Feed (1:1). Escolha o movimento de cada foto ou deixe no automático.
- Baixe o MP4 ou envie direto pelo WhatsApp e Instagram. As fotos ficam só no seu aparelho.

## 1.184.0 — 2026-11-15
tipo: minor
obrigatoria: nao
titulo: Relatórios fotográficos e menu reorganizado
publico: equipe

### Novo
- Relatórios fotográficos (menu Conteúdo e atividades): registre visitas, vistorias, obras e reuniões com fotos pela câmera ou galeria, legendas e ordem; gere o PDF interno ou a versão do cliente. As fotos são privadas.
- Relatório finalizado fica somente leitura; para corrigir, crie um rascunho de correção a partir dele.
- Tema creme (beta) no rodapé do menu; o tema escuro continua o padrão.

### Melhorias
- Menu organizado em grupos: Relacionamento, Vendas e empreendimentos, Financeiro e jurídico, Conteúdo e atividades, Equipe e administração (os mesmos itens de antes).
- Busca dentro do menu no celular, item ativo destacado em dourado e botão central da barra inferior menor, sem cobrir o conteúdo.

## 1.183.0 — 2026-11-14
tipo: minor
obrigatoria: nao
titulo: Plano padrão em até 180 parcelas
publico: equipe

### Novo
- Forma de pagamento padrão (30% de entrada + saldo pela Tabela Price): nova opção de 180 parcelas no contrato, no simulador, nas tabelas de financiamento e na edição do contrato.

## 1.182.0 — 2026-11-14
tipo: minor
obrigatoria: nao
titulo: Editar contrato: comprador empresa (CNPJ) com sócios
publico: equipe

### Novo
- Editar contrato: escolha "Pessoa física" ou "Empresa (CNPJ)" no comprador, com razão social, CNPJ, sede e os sócios (nome, CPF e WhatsApp).
- A tela do contrato mostra o CNPJ e os sócios que assinam pela empresa.

## 1.181.0 — 2026-11-14
tipo: minor
obrigatoria: nao
titulo: Contrato com comprador empresa (CNPJ) e sócios
publico: equipe

### Novo
- Contrato novo: escolha "Pessoa física" ou "Empresa (CNPJ)" no comprador. Na empresa entram razão social, CNPJ, sede, telefone, e-mail e todos os sócios (nome, CPF e WhatsApp).
- O contrato qualifica a empresa compradora (CNPJ, sede e sócios que a representam) e traz uma linha de assinatura para cada sócio.
- Na assinatura eletrônica, cada sócio recebe o próprio link e código no WhatsApp e assina pela empresa; o boleto da entrada vai com o convite do primeiro sócio.

### Melhorias
- Correção de número de WhatsApp vale também para os sócios; a via assinada segue a mesma regra do comprador.
- Contratos de concessão e documentos de comissão usam a qualificação da empresa e as assinaturas dos sócios.

## 1.180.0 — 2026-11-14
tipo: minor
obrigatoria: nao
titulo: Autorizações: interessado empresa com todos os sócios
publico: equipe

### Novo
- Autorizações: o interessado pode ser pessoa física (nome e CPF) ou empresa.
  - Para empresa: razão social, CNPJ e todos os sócios, com nome e CPF (até 10, com o botão "Adicionar sócio").
  - O sistema confere o CNPJ, o CPF de cada sócio e se ao menos um sócio foi informado.
  - A qualificação completa (empresa, CNPJ e sócios) aparece na autorização da proprietária e na via do cliente.
- A edição da autorização também traz o interessado e os sócios.

## 1.179.0 — 2026-11-14
tipo: minor
obrigatoria: nao
titulo: Editar autorização da proprietária
publico: equipe

### Novo
- Autorizações: novo botão "Editar" enquanto nenhuma chácara da autorização tem contrato.
  - O formulário abre preenchido, para trocar chácara, plano, interessado ou dados da proprietária.
  - Ao salvar, o PDF é refeito com o mesmo número e um link novo vai à proprietária.
  - O link anterior deixa de valer.
  - Se já estava autorizada, a autorização volta a aguardar a assinatura dela, porque o texto mudou.

### Melhorias
- Via do cliente: quando a proprietária é empresa, o selo da assinatura mostra a empresa e quem assinou por ela ("Empresa — por Fulano"), com o CNPJ.

## 1.178.0 — 2026-11-14
tipo: minor
obrigatoria: nao
titulo: Via do cliente da autorização aprovada
publico: equipe

### Novo
- Autorizações: depois que a proprietária assina, aparece o botão "Via do cliente".
  - É o PDF com as condições aprovadas de cada chácara: preço, entrada, parcelas e total.
  - Não traz a comparação com a tabela.
  - Traz o selo da assinatura eletrônica da proprietária sobre a linha de assinatura: nome, documento, data e hora, IP e código de verificação.
  - Pronto para enviar ao interessado pelo WhatsApp ou e-mail.
- A autorização completa, com a comparação, fica como documento interno.

### Melhorias
- Selo de assinatura eletrônica: quando quem assina é uma empresa, mostra o CNPJ formatado (antes saía como CPF).

## 1.177.0 — 2026-11-14
tipo: minor
obrigatoria: nao
titulo: Autorizações da proprietária antes do contrato
publico: equipe

### Novo
- Nova tela "Autorizações da proprietária" (menu Vendas, só o administrador), para pedir a autorização antes de existir contrato:
  - Uma ou várias chácaras na mesma proposta, cada uma com o seu plano: preço negociado (opcional), entrada à vista ou em até 12 vezes, número e valor das parcelas, 1º pagamento e 1º vencimento do saldo.
  - Botão para copiar o plano da 1ª chácara para as outras.
  - Interessado e proprietária: vem a do cadastro jurídico, com empresa, CPF/CNPJ e WhatsApp editáveis.
  - Comparação automática com a tabela, por chácara e no total.
  - Numeração própria: Autorização n.º 1, 2, 3…
- A proprietária autoriza pelo link no WhatsApp, com código de confirmação. O PDF sai com o manifesto de evidências.
- Autorizada, cada chácara tem o botão "gerar contrato". No Novo contrato, o administrador escolhe a autorização da chácara:
  - O plano vem dela, sem redigitar, e o contrato sai no modelo padrão.
  - O PDF assinado vai como anexo do contrato.
  - Cada chácara gera um contrato individual.

### Melhorias
- O plano negociado sai do Novo contrato e do pedido de dentro do contrato: agora ele sempre vem de uma autorização assinada.
- A tela do contrato mostra a autorização vinculada e a comparação com a tabela. O definitivo continua travado se o plano não for o autorizado.

## 1.176.0 — 2026-11-14
tipo: minor
obrigatoria: nao
titulo: Plano negociado com autorização da proprietária
publico: equipe

### Novo
- Novo contrato (administrador): opção "Plano negociado fora da tabela".
  - Você define o preço negociado (opcional), a entrada (à vista ou em até 12 vezes), o número de parcelas, o valor da parcela e o 1º vencimento.
  - O sistema calcula a taxa e mostra na hora a comparação com a tabela: ganho ou perda no total e em valor presente.
- Autorização da proprietária, na tela do contrato:
  - Você clica em "Pedir autorização à proprietária" e ela recebe no WhatsApp o pedido em PDF, com a proposta e a comparação.
  - Ela autoriza assinando com código, e o PDF sai com o manifesto de evidências.
  - O pedido pode ser reenviado, cancelado ou baixado.
- Trava: contrato com plano negociado ou parcela fixada só gera o definitivo com a autorização assinada.
  - A autorização vale para aquele plano. Se o plano mudar, é preciso uma nova.
  - O PDF autorizado entra como anexo do contrato, logo depois do CPCV.

## 1.175.3 — 2026-11-14
tipo: patch
obrigatoria: sim
titulo: Assinatura: posição da assinatura que não existe mais no PDF
publico: equipe

### Correções
- Assinatura avançada falhava com "Página da caixa de assinatura inexistente".
  - Causa: o contrato tinha posições de assinatura gravadas de um envio anterior, com outro número de páginas.
  - Agora essas posições são descartadas no envio. Na hora de assinar, o sistema procura de novo o traço da pessoa no PDF.
  - Uma posição inválida não impede mais a assinatura. O ajuste fica registrado na trilha de auditoria.

## 1.175.2 — 2026-11-14
tipo: patch
obrigatoria: sim
titulo: Assinatura: o código não se perde mais quando algo falha
publico: equipe

### Correções
- Assinatura avançada: se algo falhava depois de o código ser aceito (carimbo no PDF, fechamento do contrato), o código era gasto, a pessoa via erro e ficava pedindo código novo, sem nada registrado.
  - Agora o código continua valendo e a pessoa vê uma mensagem clara.
  - O erro aparece na trilha de auditoria, com a etapa e o motivo.
- A assinatura de quem confirmou não se perde se o fechamento do contrato (manifesto, carteirinhas, ativação) falhar. Nesse caso aparece o botão "Concluir assinatura" no painel.
- O envio das vias assinadas pelo WhatsApp roda em segundo plano, e a confirmação do último signatário responde na hora.
- A tela do código mostra sempre o erro real do servidor. Antes, o aviso de digitação podia escondê-lo.

## 1.175.1 — 2026-11-14
tipo: patch
obrigatoria: sim
titulo: Correção do código de assinatura
publico: equipe

### Correções
- Código de assinatura: com o campo já preenchido, digitar ou colar o código de novo (ou o celular preencher sozinho) mantinha o código antigo e mostrava "O código tem 6 dígitos; confira o que foi colado".
  - Agora vale sempre o código novo.
  - Colar a mensagem inteira do WhatsApp também funciona: o sistema pega o código dentro dela.
- Depois de um código errado ou vencido, o campo limpa sozinho para digitar o código certo. O aviso explica que cada novo pedido troca o código.
- A mensagem do código no WhatsApp traz o código sozinho numa linha e avisa que ele substitui os anteriores. Vale para o contrato e para os termos aditivos.

## 1.175.0 — 2026-11-14
tipo: minor
obrigatoria: nao
titulo: Comissão da concessão paga pelo beneficiário, parcelada
publico: equipe

### Novo
- Concessão: a comissão de gestão (5%) pode ser paga pelo beneficiário em 1, 2, 3 ou 4 vezes, por boleto/PIX ou cartão.
  - O administrador gera, no quadro da concessão do próprio contrato, a proposta de parcelamento: um termo de ciência em que o beneficiário assume o pagamento.
  - A proposta vai para o WhatsApp do beneficiário, que assina com o código.
  - Depois da assinatura, as cobranças saem no Asaas com 100% para a Romatec e os links seguem no WhatsApp dele.
- Revogar: cancela a proposta pendente ou os boletos em aberto, também no Asaas. Depois é só gerar uma nova proposta com o saldo, para subdividir, juntar em um boleto só ou passar para o cartão.

### Melhorias
- A comissão paga pelo beneficiário é só do escritório:
  - Não aparece para a empreendedora, nas parcelas do contrato, nos relatórios e no painel do empreendimento, nem na inadimplência, na régua ou no resumo semanal.
  - O pagamento não gera recibo do empreendimento.
- Em Comissões › Concessões, a situação acompanha os boletos pagos pelo beneficiário.

## 1.174.0 — 2026-11-14
tipo: minor
obrigatoria: nao
titulo: Corrigir o número na assinatura e clientes dos contratos na lista de Clientes
publico: equipe

### Novo
- Assinaturas: botão "Corrigir número" para quem ainda não assinou.
  - O número certo vai para o signatário e para o cadastro do cliente.
  - O código enviado ao número errado deixa de valer, o link é renovado e o convite é reenviado.
  - Tudo fica registrado na trilha de auditoria.
- Clientes: compradores e cônjuges de todos os contratos entram na lista de Clientes, ligados pelo telefone.
  - Se o contato já existia, por exemplo um apelido do WhatsApp, ele passa a ter o nome do cadastro.
  - Os contratos novos e as correções de cadastro entram sozinhos.

## 1.173.0 — 2026-11-14
tipo: minor
obrigatoria: nao
titulo: Declaração de recebimento na concessão e assinaturas empilhadas
publico: equipe

### Novo
- Concessão: o beneficiário assina, junto com o contrato, a Declaração de Recebimento e Quitação.
  - Ele confirma que recebeu a chácara pelo valor de referência.
  - A Declaração também traz as assinaturas do cônjuge e da proprietária.
- Natureza da concessão:
  - **Liberalidade:** é uma doação. O beneficiário declara que não é salário, indenização nem pagamento de dívida.
  - **Acordo:** a chácara quita uma obrigação, por exemplo um acordo com ex-funcionário. O Termo sai como dação em pagamento, e a Declaração dá quitação do que foi descrito.
- A natureza da concessão pode ser ajustada na tela do contrato enquanto ele não for assinado.

### Melhorias
- Assinaturas dos documentos gerados pelo sistema: uma embaixo da outra, centralizadas, com espaço para o selo da assinatura digital.
- O local e a data ficam na mesma página das assinaturas.

## 1.172.0 — 2026-11-14
tipo: minor
obrigatoria: nao
titulo: Posse e uso na concessão
publico: equipe

### Novo
- Contrato de concessão: nova condição específica "Posse e uso na concessão", marcada automaticamente quando o contrato é concessão.
  - O preço fica quitado pela proprietária, então vale a regra do pagamento à vista do CPCV.
  - Imissão na posse por Termo de Entrega e liberação de uso por Termo de Liberação de Uso, em até 15 dias da última assinatura.
  - Sem o mínimo de parcelas para construir; continuam exigidos projeto aprovado, alvará e esgotamento sanitário.
  - A propriedade só passa com a escritura e o registro, depois do registro do parcelamento.
- O Termo Aditivo de Concessão traz a mesma regra (item 3.1.1).

### Melhorias
- Na concessão, a condição "Liberação de uso após a 3ª parcela" deixa de aparecer, porque não há parcelas.

## 1.171.0 — 2026-11-14
tipo: minor
obrigatoria: nao
titulo: Cotas e área das chácaras no mapa 2D
publico: equipe

### Novo
- Mapa 2D do empreendimento: cada chácara mostra o código e a área (m²), alinhados ao comprimento do lote. Ao ampliar o mapa, aparece a medida de cada lado por dentro da borda, sempre do mesmo tamanho na tela.
- Medidas no plano UTM, as mesmas da planta e do memorial descritivo.
- Botão "Cotas" no canto do mapa liga e desliga as medidas. A escolha fica guardada no aparelho.

## 1.170.0 — 2026-11-14
tipo: minor
obrigatoria: sim
titulo: Reserva de chácara vale 24 h e é liberada sozinha
publico: equipe

### Novo
- Motor das reservas: toda chácara reservada volta a ficar livre 24 h depois da reserva, seja pelo contrato novo, pelo controle de lotes ou pelo escritório. Ele confere a cada 5 minutos, registra no histórico da chácara e avisa o 1º da fila de espera.
- Contrato já assinado não perde a chácara. Contrato ainda sem assinatura perde a reserva, e só ativa se a chácara estiver livre.

### Melhorias
- Reserva manual no controle de lotes agora também tem prazo de 24 h (antes ficava reservada sem prazo).
- Prorrogar na fila do escritório soma 24 h. Mensagens do robô atualizadas para 24 horas.
- Novo contrato: a escolha do sinal parcelado (Planos A e B) aparece em destaque no topo do quadro do plano.

## 1.169.0 — 2026-11-14
tipo: minor
obrigatoria: nao
titulo: Sinal parcelado e parcela personalizada nos Planos A e B
publico: equipe

### Novo
- Planos A e B: o sinal (entrada de R$ 10 mil) pode ser dividido em até 6 parcelas mensais sem juros (ex.: 4× R$ 2.500). O financiamento só começa no mês seguinte à última parcela do sinal, ou na data escolhida.
- Administrador: campo "Valor da parcela do saldo". Já vem com a parcela do cálculo e aceita um valor menor, como desconto. O contrato, o carnê e as cobranças usam o valor definido, e a parcela de tabela fica registrada nas condições específicas.
- Condições fora do padrão pedem a senha do administrador para corretor e secretaria: sinal parcelado, entrada dividida boleto/PIX + cartão e 1º vencimento escolhido.

### Melhorias
- A retenção da comissão do ato se distribui pelas parcelas do sinal, e a parte do corretor do ato vence com o sinal quitado.

## 1.168.5 — 2026-11-14
tipo: patch
obrigatoria: nao
titulo: Resetar senha também no Controle de acessos
publico: equipe

### Melhorias
- Controle de acessos: botão "Resetar senha" em cada cartão (corretores, advogados e empreendedores) — senha provisória nova pelo WhatsApp, a antiga deixa de valer e os aparelhos conectados saem; a tela mostra a mensagem para copiar se o WhatsApp do sistema não enviar

## 1.168.4 — 2026-11-14
tipo: patch
obrigatoria: nao
titulo: Resetar senha e enviar senha provisória
publico: equipe

### Novo
- Equipe: botão "Resetar e enviar senha" em cada pessoa da equipe (corretores, secretária, advogados). Gera uma senha provisória, manda pelo WhatsApp do cadastro com o link e o login, derruba os aparelhos conectados e invalida a senha antiga; no 1º acesso o sistema pede para criar a senha nova. Sem o WhatsApp do sistema, a tela mostra a mensagem para copiar e repassar

## 1.168.3 — 2026-11-14
tipo: patch
obrigatoria: nao
titulo: Dispensa da assinatura do cônjuge
publico: equipe

### Novo
- Contrato › Assinaturas: no(a) cônjuge do comprador, a opção "Dispensar a assinatura do(a) cônjuge", com o motivo. O contrato vai para assinatura sem ele(a), fica completo com as assinaturas dos demais e a dispensa (quem, quando e por quê) fica na linha do tempo e no manifesto de assinaturas. A anuência do cônjuge do comprador é cautela: a outorga conjugal (Código Civil, art. 1.647) só é exigida para vender ou gravar imóvel

## 1.168.2 — 2026-11-14
tipo: patch
obrigatoria: nao
titulo: Verificar de novo as pendências do contrato definitivo
publico: equipe

### Melhorias
- Contrato › "Gerar definitivo" travado: botão "Verificar de novo" — depois de corrigir o cadastro (ex.: credenciais do corretor em Equipe), confere outra vez sem recarregar a página
- A pendência das credenciais do corretor parceiro agora diz qual documento falta: carteira CRECI ou certidão de regularidade, com a validade encontrada ("vencida em …" ou "sem validade preenchida")

## 1.168.1 — 2026-11-14
tipo: patch
obrigatoria: nao
titulo: Corretor da venda mais visível no novo contrato
publico: equipe

### Melhorias
- Novo contrato: "Corretor da venda" com os corretores primeiro, em ordem alfabética; ao escolher um lead, o corretor responsável por ele já vem marcado; nos passos Comprador e Revisão aparece o corretor escolhido, com "Trocar"

## 1.168.0 — 2026-11-14
tipo: minor
obrigatoria: nao
titulo: Entrada metade no boleto e metade no cartão, 1º vencimento das parcelas e rascunho do contrato
publico: equipe

### Novo
- Novo contrato (Planos A, B e C): a entrada de R$ 10 mil pode ser dividida no ato — R$ 5 mil por boleto/PIX e R$ 5 mil no cartão de crédito (link de pagamento do Asaas). O Quadro-Resumo e a Cláusula 3 já saem com as duas partes; o convite de assinatura leva o boleto e o link do cartão; a via assinada, a linha do tempo e a comissão do ato só contam a entrada como paga com as duas partes pagas
- Novo contrato (Planos A, B e C): campo "1º vencimento das parcelas" — as parcelas começam na data escolhida (ex.: 15/03/2027) e seguem mês a mês, no mesmo valor. Também dá para mudar na edição do contrato
- Novo contrato: rascunho salvo automaticamente neste aparelho — se fechar a tela, os dados digitados voltam ao reabrir (botão para descartar)
- Novo contrato: ao digitar o CPF de quem já tem cadastro, o sistema oferece "Preencher automaticamente" (com o cônjuge do último contrato). O corretor só encontra clientes dos contratos dele
- Contrato e carnê digital: a parte da entrada no cartão aparece marcada como "cartão", com o botão "Pagar no cartão" no lugar do boleto

## 1.167.8 — 2026-11-14
tipo: patch
obrigatoria: nao
titulo: Aviso de validação das assinaturas para os advogados
publico: equipe

### Novo
- Portal jurídico: ao entrar, o advogado recebe o aviso "Assinaturas digitais: como validar" (onde ficam os documentos, validador do ITI, Adobe e validade jurídica); some depois de "Entendi" e pode ser reaberto na aba Assinaturas pelo botão "Como validar as assinaturas". O painel da empreendedora também traz o passo a passo

## 1.167.7 — 2026-11-14
tipo: patch
obrigatoria: nao
titulo: Como validar a assinatura digital
publico: equipe

### Melhorias
- Documentos e assinaturas: link "validar no ITI" em cada documento assinado e o passo a passo para validar (validador oficial do ITI e confiança na raiz ICP-Brasil no Adobe)

## 1.167.6 — 2026-11-14
tipo: patch
obrigatoria: nao
titulo: Excluir documento jurídico
publico: equipe

### Novo
- Documentos e assinaturas: o administrador pode excluir um documento (teste ou peça gerada por engano), com confirmação; ele some do portal para todos e a exclusão fica na linha do tempo do contrato

### Correções
- O campo de título do documento não é mais preenchido pelo navegador com o usuário do login

## 1.167.5 — 2026-11-14
tipo: patch
obrigatoria: nao
titulo: Selo da assinatura travado
publico: equipe

### Melhorias
- O selo visível da assinatura digital fica travado no PDF: no Adobe e em outros leitores ninguém consegue mover, editar nem apagar

## 1.167.4 — 2026-11-14
tipo: patch
obrigatoria: nao
titulo: Envio de documento para assinar mais simples
publico: equipe

### Correções
- Documentos e assinaturas: ao escolher o PDF, o título vem do nome do arquivo (dá para editar) e o botão "Enviar para assinar" já fica ativo — antes ele ficava apagado até digitar um título, sem avisar
- Depois do envio, o campo da senha do certificado abre direto no documento novo

## 1.167.3 — 2026-11-14
tipo: patch
obrigatoria: nao
titulo: Correção da inicialização do servidor
publico: equipe

### Correções
- O servidor voltou a iniciar: a versão 1.167.2 carregava um módulo interno da biblioteca de assinatura de um jeito que o servidor de produção não aceita

## 1.167.2 — 2026-11-13
tipo: patch
obrigatoria: nao
titulo: Assinatura com certificado visível no documento
publico: equipe

### Correções
- Assinatura com certificado digital: o PDF assinado passa a mostrar o selo da assinatura em cima do traço de quem assinou (nome, CPF mascarado, data e hora) — antes a assinatura existia no arquivo, mas não aparecia na página. A empreendedora assina no traço da vendedora; quem não tem o nome no documento usa um traço livre ou a página "Assinaturas digitais" criada no fim
- O selo é acrescentado sem regravar o arquivo: as assinaturas anteriores do mesmo PDF continuam válidas
- Corrigida a posição final da tabela de referências do PDF assinado, que fazia o Adobe Reader acusar "Pelo menos uma assinatura é inválida"

## 1.167.1 — 2026-11-13
tipo: patch
obrigatoria: nao
titulo: Certificado guardado volta a abrir na assinatura
publico: equipe

### Correções
- Assinatura com certificado guardado: o certificado salvo antes da configuração da chave de cifra do servidor volta a abrir e é recifrado sozinho com a chave atual — não precisa reenviar o arquivo
- Se o certificado não puder mais ser aberto, a tela do certificado avisa e a mensagem explica o motivo e a alternativa (assinar escolhendo o .pfx em "Outro certificado")
- O navegador não preenche mais a senha do certificado com a senha do login, nem o título do documento avulso com o seu usuário

## 1.167.0 — 2026-11-13
tipo: minor
obrigatoria: nao
titulo: Imóveis: compartilhar em um toque, filtros e cards novos
publico: equipe

### Novo
- Imóveis: botão Compartilhar em cada imóvel e no detalhe, com WhatsApp (ficha pronta com preço, quartos, banheiros, vagas, áreas e link), envio com fotos pelo celular, outros apps (Instagram Direct, Messenger, SMS), copiar link, copiar anúncio, baixar todas as fotos para Instagram e Status, Facebook, Telegram, e-mail, QR da placa e página pública
- O link compartilhado registra o canal e o corretor (UTM): o lead que chega pela página do imóvel mostra de onde veio

### Melhorias
- Imóveis: filtros por situação (com contagem), finalidade e tipo; ordenação por mais recentes, menor e maior preço; busca também por código e tipo
- Card mais limpo: Compartilhar e Ver detalhes em destaque, edição, QR, página e exclusão em ícones; a foto abre o detalhe; "Oferta" só aparece quando o preço de oferta é menor (de/por)

## 1.166.0 — 2026-11-12
tipo: minor
obrigatoria: nao
titulo: Peças da consolidação do bem e aba Legislação no portal jurídico
publico: equipe

### Novo
- Portal jurídico › Inadimplência: novas peças geradas com os dados do contrato e assináveis com certificado digital — memorial de cálculo do débito (correção, multa e juros parcela a parcela), requerimento de cancelamento do registro do compromisso no Registro de Imóveis (Lei de Registros Públicos, art. 251-A) e memorial de cálculo da restituição pelos tetos do art. 32-A da Lei n.º 6.766/1979 (fruição, cláusula penal, encargos, débitos do lote e corretagem, com o saldo em até 12 parcelas)
- Portal jurídico › Legislação: biblioteca por tema (inadimplência e consolidação do bem, associação e estatuto, condomínio, regimento e diretrizes de uso, compra e venda e corretagem, registro de imóveis, posse e reintegração, assinatura digital e LGPD), com o resumo de cada dispositivo, quando usar, link para o texto oficial, botão para copiar o fundamento na peça, súmulas e temas do STJ/STF e doutrina de referência. Busca por assunto em todos os temas
- Portal jurídico › Documentos: sub-abas por grupo (Associação, Compra e venda, Pagamento), cada uma com atalho para a legislação do grupo

### Melhorias
- Requerimento de intimação passa a citar o art. 251-A da Lei de Registros Públicos e a intimação por edital (Lei n.º 6.766/1979, art. 49); a ata lembra que a nova venda depende do início da restituição (art. 32-A, § 2º)
- Passo a passo da consolidação do bem atualizado com as cinco peças e a base legal de cada etapa

## 1.165.5 — 2026-11-12
tipo: patch
obrigatoria: nao
titulo: Inadimplência — ato jurídico de consolidação do bem
publico: equipe

### Melhorias
- Portal jurídico: a seção de inadimplência passa a se chamar "Inadimplência — ato jurídico de consolidação do bem", e o passo a passo mostra o caminho até a chácara voltar ao empreendimento

## 1.165.4 — 2026-11-12
tipo: patch
obrigatoria: nao
titulo: Passo a passo da inadimplência no portal jurídico
publico: equipe

### Melhorias
- Portal jurídico › Inadimplência: linha do tempo didática do procedimento, em 8 etapas — parcela vencida, notificação de constituição em mora (30 dias), requerimento ao cartório (Registro de Imóveis ou Títulos e Documentos), prazo da intimação, certidão e ata de resolução, cancelamento no registro, acerto de contas (art. 32-A) e a chácara de volta à venda. Cada etapa mostra o prazo, quem faz, a peça a gerar e a base legal
- Fica aberta quando não há contrato em atraso e recolhível quando há casos na lista

## 1.165.3 — 2026-11-12
tipo: patch
obrigatoria: nao
titulo: Assinatura com certificado em qualquer PDF
publico: equipe

### Correções
- Assinatura com certificado digital: PDFs enviados de fora (Word, navegador, celular) com tabela de referências compactada agora são assinados — antes a assinatura falhava. O conteúdo do documento não muda
- Quando a assinatura não puder ser feita, aparece o motivo em português; se o servidor estiver atualizando, o aviso pede para tentar de novo em um minuto

## 1.165.2 — 2026-11-12
tipo: patch
obrigatoria: nao
titulo: Portal jurídico em abas
publico: equipe

### Melhorias
- Portal jurídico: os botões do topo (Inadimplência, Assinaturas, Documentos, Pontuações, Contratos, Financeiro, Certificado) viraram abas independentes — cada uma abre só a sua seção, e a aba aberta fica destacada em dourado. O endereço guarda a aba (dá para voltar direto nela)
- "Pontuar" num documento ou contrato abre a aba de Pontuações já com o documento escolhido

### Correções
- Campo "Cláusula / artigo / página" da pontuação não é mais preenchido sozinho pelo navegador

## 1.165.1 — 2026-11-12
tipo: patch
obrigatoria: nao
titulo: Inadimplência a partir da primeira parcela vencida
publico: equipe

### Melhorias
- Portal jurídico › Inadimplência: o caso fica em destaque já a partir da primeira parcela vencida e não paga (CPCV, Cláusula 8ª)

## 1.165.0 — 2026-11-12
tipo: minor
obrigatoria: nao
titulo: Inadimplência no portal jurídico e assinatura com certificado digital
publico: equipe

### Novo
- Portal jurídico › Inadimplência: contratos com parcela vencida e não paga, com os valores atualizados pela Cláusula 7ª do CPCV (IPCA, multa de 2% e juros de 1% ao mês). A partir de 3 parcelas o caso fica em destaque
- Peças geradas para cada caso (Lei n.º 6.766/1979, arts. 32 e 32-A; CPCV, Cláusulas 8ª e 9ª): 1) notificação extrajudicial de constituição em mora, com 30 dias para purgar; 2) requerimento ao Oficial — Registro de Imóveis (intimação do art. 32, § 1º) ou Títulos e Documentos (enquanto o compromisso não estiver registrado); 3) ata de constatação do inadimplemento e resolução do contrato, só depois de 30 dias da intimação sem pagamento
- Assinatura com certificado digital ICP-Brasil A1: advogados, administrador, secretária e empreendedora assinam as peças, ofícios, alterações e solicitações. Várias pessoas assinam o mesmo PDF sem invalidar as assinaturas anteriores. O comprador continua assinando pelo WhatsApp
- Meu certificado digital (Meu cadastro, portal jurídico e portal do empreendedor): guarde o .pfx uma vez; ele fica cifrado no servidor e a senha nunca é guardada — o sistema pede a senha a cada assinatura. Só certificado ICP-Brasil, dentro da validade e com o CPF do seu cadastro. Também dá para assinar enviando o .pfx na hora, sem guardar
- Portal jurídico › Documentos e assinaturas: envio de PDF avulso (ofício, alteração, solicitação) para assinar; lista com quem já assinou
- Portal do empreendedor › Documentos jurídicos: a empreendedora vê e assina com o certificado os documentos do empreendimento
- Linha do tempo do contrato: documento jurídico gerado e assinado com certificado digital

### Avisos
- A ata não cancela o contrato sozinha: depois dela, cancele o contrato no CRM para a chácara voltar à venda

## 1.164.1 — 2026-11-12
tipo: patch
obrigatoria: nao
titulo: Abertura do portal jurídico mais apresentável no celular
publico: equipe

### Melhorias
- Portal jurídico: o topo agora traz o selo da balança com o slogan "Ética, segurança jurídica e transparência", o título menor, o nome do empreendimento numa linha só, o texto justificado e os contadores (abertas, respondidas, resolvidas) numa faixa embaixo. No celular, os botões de cada documento vão abaixo do nome

## 1.164.0 — 2026-11-12
tipo: minor
obrigatoria: nao
titulo: Login próprio do corpo jurídico
publico: equipe

### Novo
- Login do portal jurídico em /juridico/entrar, com a identidade jurídica: selo com a balança da justiça e os louros, logotipo Romatec | JURÍDICO e o dourado mais vivo. O advogado entra com CPF ou e-mail e vai direto ao portal
- A mensagem de acesso do advogado (aprovação no Recrutamento) leva o link do login jurídico; ao sair ou quando a sessão expira, o advogado volta para esse login

## 1.163.2 — 2026-11-12
tipo: patch
obrigatoria: nao
titulo: Cortesia do advogado com prazo definido pelo administrador
publico: equipe

### Melhorias
- Corpo jurídico: o advogado entra como o corretor, com cortesia até a data que você escolher na aprovação (Recrutamento › Conferir e aprovar › "Cortesia até"; padrão: 90 dias). Vencida a cortesia, passa à mensalidade do corretor; prorrogue, cobre ou bloqueie em Controle de acessos
- Conferência do formulário mostra o n.º e a seccional da OAB

## 1.163.1 — 2026-11-12
tipo: patch
obrigatoria: nao
titulo: Advogados em cortesia, com a opção de passar a cobrar
publico: equipe

### Melhorias
- Corpo jurídico: o advogado aprovado (ou criado em Equipe) entra em cortesia, sem data de fim, no plano do corretor. Os advogados aparecem em Controle de acessos: dali você tira a cortesia, passa a cobrar a mesma mensalidade dos corretores ou bloqueia, quando quiser
- Com a cortesia encerrada, o advogado vê a área do assinante para pagar e voltar ao portal

## 1.163.0 — 2026-11-12
tipo: minor
obrigatoria: nao
titulo: Portal do corpo jurídico (advogados do empreendimento)
publico: equipe

### Novo
- Novo perfil "Jurídico (advogado)", ligado a um empreendimento, como o do empreendedor. O advogado só abre o Portal jurídico do empreendimento dele; o resto do CRM fica fechado. Acesso liberado, sem cobrança de licença
- Convite por link: Recrutamento › Convidar › "Advogado(a) — corpo jurídico", com o empreendimento. O advogado preenche o formulário com o n.º e a seccional da OAB e anexa a carteira da OAB (e a certidão, opcional); você aprova e ele recebe o login e a senha provisória pelo WhatsApp
- Portal jurídico: documentos do empreendimento (Estatuto, Diretrizes, CPCV de cada plano, intermediação, tabela, carnê e recibo) em PDF com as opções de baixar e compartilhar; contratos com a via assinada e os termos aditivos; financeiro do empreendimento (contratado, recebido, em aberto e vencido)
- Pontuações jurídicas: o advogado registra alterações necessárias, indagações e observações por documento (com cláusula/artigo); o escritório recebe o aviso e responde no próprio portal; a pontuação fica aberta, respondida ou resolvida
- Administrador: menu "Portal jurídico" para ver o portal de cada empreendimento e responder as pontuações. Bloqueio do advogado em Equipe (desativar o login)

## 1.162.1 — 2026-11-12
tipo: patch
obrigatoria: nao
titulo: Parcelas em ordem de vencimento
publico: equipe

### Correções
- Contrato › Financeiro, ficha do cliente e portal do comprador: as parcelas aparecem em ordem de vencimento. Antes, no Plano C, o complemento da entrada (que vence anos depois) aparecia misturado no meio das parcelas do saldo

## 1.162.0 — 2026-11-12
tipo: minor
obrigatoria: nao
titulo: Dia de vencimento do carnê escolhido pelo comprador
publico: equipe

### Novo
- Contrato › Financeiro › "Dia de vencimento do carnê": o escritório escolhe o dia (ex.: 25) e o mês da 1ª parcela do saldo (padrão: o mês seguinte ao pagamento da entrada). O sistema mostra a prévia e, ao aplicar, remarca todas as parcelas ainda não emitidas (saldo, complemento da entrada e reforços) para esse dia, mantendo a sequência e os valores. Dia 29, 30 ou 31 em mês curto cai no último dia do mês
- A alteração entra na linha do tempo do contrato e na auditoria do financeiro

### Avisos
- Parcela já emitida no Asaas não é remarcada: cancele a cobrança dela e emita de novo. A emissão do carnê continua pelo botão "Emitir no Asaas"; deixe a "Cobrança automática" desligada para o escritório emitir cada carnê

## 1.161.2 — 2026-11-12
tipo: patch
obrigatoria: nao
titulo: Carimbo de assinatura centralizado
publico: equipe

### Melhorias
- Carimbo da assinatura eletrônica centralizado: nas linhas de assinatura longas (CPCV, Estatuto) o carimbo fica do tamanho do texto, no meio do traço; em todas as caixas o texto sai centralizado. Vale para todos os contratos

### Avisos
- BJ-2026-0002: rode "Corrigir posicionamento" mais uma vez para a via sair com os carimbos centralizados

## 1.161.1 — 2026-11-11
tipo: patch
obrigatoria: nao
titulo: Correção de posicionamento também no termo, na intermediação e no Anexo VIII
publico: equipe

### Correções
- Assinaturas: o sistema agora reconhece também a linha de assinatura desenhada (traço em linha ou retângulo fino), como no termo de anuência e no contrato de intermediação gerados antes da versão 1.160.1 e no Anexo VIII (tabela de água). Antes, nesses documentos o carimbo não saía
- Linha de assinatura com o papel escrito embaixo, no lugar do nome ("VENDEDORA", "COMPRADOR(A)", "GESTORA"): passa a receber o carimbo da pessoa daquele papel
- O espaço do cabeçalho é medido na própria página (faixa da marca), e não mais por uma margem fixa: anexos sem cabeçalho assinam no alto da página
- A borda de um carimbo ou de uma caixa não conta mais como linha de assinatura

### Avisos
- BJ-2026-0002: rode de novo "Corrigir posicionamento" (aba Assinaturas) para incluir os carimbos do termo de anuência, do Anexo VIII e do contrato de intermediação. A correção parte sempre da versão enviada para assinatura, sem carimbos

## 1.161.0 — 2026-11-11
tipo: minor
obrigatoria: nao
titulo: Correção de posicionamento das assinaturas
publico: equipe

### Novo
- Contrato assinado › aba Assinaturas › "Corrigir posicionamento" (só o administrador, com a senha): refaz a via a partir da versão enviada para assinatura (sem carimbos) e recoloca o carimbo de cada pessoa no lugar certo, com os mesmos dados da assinatura dela (data, hora, IP e código). Ninguém assina de novo. Sai uma versão nova, o manifesto é refeito com o novo SHA-256 e uma nota da correção, e a correção entra na linha do tempo do contrato. A "Via assinada" passa a sair corrigida
- Contratos antigos sem espaço acima da linha de assinatura (bloco colado no cabeçalho): o carimbo vai logo abaixo do bloco da pessoa, sem cobrir texto

## 1.160.1 — 2026-11-11
tipo: patch
obrigatoria: nao
titulo: Assinaturas sempre no lugar certo, sem sobreposição
publico: equipe

### Correções
- Assinatura eletrônica: o carimbo de cada pessoa agora vai só onde há uma linha de assinatura (o traço) com o nome dela embaixo. Antes, o nome da gestora numa célula do Quadro-Resumo e o nome da compradora num documento anexado (conta de luz) recebiam carimbo por engano
- A caixa do carimbo fica em cima do traço, na largura dele, e a altura se ajusta ao espaço livre: não cobre texto, cabeçalho nem outra assinatura. Caixas repetidas no mesmo lugar viram uma só
- CPCV (Planos padrão, A, B e C) e Estatuto: cada bloco de assinatura tem espaço reservado acima do traço e nunca se separa do nome na quebra de página
- Contrato de intermediação, termo de anuência, aditivos e requerimentos: o mesmo espaço reservado acima de cada assinatura
- Ao gerar um definitivo novo, as posições de assinatura antigas são apagadas (eram do PDF anterior, como no caso da troca de compradora); no envio, o sistema localiza de novo e grava as posições, e cada assinatura carimba exatamente nelas
- Carimbo: o nome e os dados cabem sempre dentro da caixa (a letra diminui se precisar), sem quebrar linha por cima do texto

## 1.160.0 — 2026-11-11
tipo: minor
obrigatoria: nao
titulo: Via oficial automática pelo WhatsApp e linha do tempo do contrato
publico: equipe

### Novidades
- Assinatura concluída: assim que o último envolvido assina, o sistema manda a via oficial assinada (PDF com o contrato, as assinaturas e o manifesto, mais o link de conferência) pelo WhatsApp a cada envolvido: proprietária, gestora, testemunhas e o corretor do contrato. O(a) comprador(a) e o cônjuge recebem quando a entrada for paga, como já era a regra. Cada pessoa recebe uma vez só
- Linha do tempo do contrato (auditoria): contrato preenchido, minuta, definitivo, envio para assinatura, a assinatura de cada um, manifesto, entrada paga, via enviada pelo WhatsApp a cada pessoa e contrato ativo, com data e hora. Etapa concluída fica verde. Fica na lista de contratos (botão "Linha do tempo") e no topo do contrato

### Melhorias
- Lista de contratos: cada contrato mostra o plano numa linha (ex.: Plano C, entrada no ato + parcelas), as assinaturas (verde quando todos assinaram) e as observações: complemento congelado, concessão e condições específicas

## 1.159.2 — 2026-11-11
tipo: patch
obrigatoria: nao
titulo: Via assinada do contrato num botão só, para o cliente e para o arquivo
publico: equipe

### Melhorias
- Contratos: novo botão "Via assinada" nos contratos assinados, ativos e quitados, na lista e no topo do contrato. Ele gera um PDF único com o contrato e todas as assinaturas, mais o manifesto das assinaturas (Anexo VII) no final, com as opções Abrir, Baixar, WhatsApp, Copiar link e Compartilhar. É a via para mandar ao cliente e imprimir para o arquivo
- Aba Assinaturas: o mesmo botão "Via assinada completa" ao lado do Manifesto

## 1.159.1 — 2026-11-11
tipo: patch
obrigatoria: nao
titulo: Cartão padrão do Kit com a foto do corretor responsável
publico: usuarios

### Melhorias
- Kit para prospecto ou para parceira sem corretor da casa: o cartão "Seu corretor" agora traz a foto e o carimbo do corretor responsável da Romatec (o contato padrão), em vez das iniciais

## 1.159.0 — 2026-11-11
tipo: minor
obrigatoria: nao
titulo: Cartão do corretor com foto em todos os PDFs comerciais
publico: usuarios

### Melhorias
- O cartão "Seu corretor" (foto redonda do cadastro, nome, CRECI, WhatsApp, Instagram e e-mail do Meu carimbo) agora sai também em: Todas as condições de pagamento, Tabela de financiamento, Tabela geral de financiamento e Kit do parceiro/corretor
- No Kit, o cartão mostra quem atende: o próprio corretor no kit dele, ou o corretor da casa definido para a parceira
- Sem foto no cadastro, o cartão mostra as iniciais. Contratos, recibos e termos continuam sem o cartão, por serem documentos jurídicos

## 1.158.8 — 2026-11-11
tipo: patch
obrigatoria: nao
titulo: Proposta em PDF com o cartão do corretor e a foto redonda
publico: usuarios

### Melhorias
- Proposta do simulador: a faixa vermelha do atendimento virou um cartão "Seu corretor", com a foto do cadastro em círculo e aro dourado, o nome em destaque, o CRECI e, cada um na sua linha, WhatsApp, Instagram e e-mail (do Meu carimbo). Sem foto no cadastro, aparecem as iniciais

## 1.158.7 — 2026-11-11
tipo: patch
obrigatoria: nao
titulo: Proposta do simulador: baixar, WhatsApp, link e compartilhar, com o seu carimbo
publico: usuarios

### Melhorias
- Simulador: o botão "Proposta PDF" agora abre as mesmas opções dos outros PDFs do sistema: Abrir, Baixar, WhatsApp (com link válido por 30 dias), Copiar link e Compartilhar o arquivo pelo celular. Vale para a entrada de 30% e para os Planos A, B e C
- A proposta em PDF sai carimbada com os dados de Materiais › Meu carimbo (nome, CRECI, WhatsApp, Instagram e e-mail), em destaque no fim e no rodapé de todas as páginas. Sem carimbo salvo, usa o seu cadastro
- Página de impressão da proposta: as mesmas opções do PDF ao lado do botão Imprimir

## 1.158.6 — 2026-11-11
tipo: patch
obrigatoria: nao
titulo: Contrato reconhece a certidão do CRECI já enviada no cadastro
publico: equipe

### Correções
- Contrato: com a certidão de regularidade válida no cadastro, mas sem o número preenchido (a tela nem tinha esse campo), o "Gerar definitivo" travava em "Falta: Nº da certidão de regularidade". Agora o sistema lê o número/código no PDF da certidão e grava no cadastro. Se não achar, usa "constante da certidão anexa", porque a certidão vai anexa ao contrato de intermediação
- A data de emissão da certidão, quando não informada, sai como a validade menos 30 dias

### Melhorias
- Meu cadastro › Certidão de Regularidade (CRECI): novo campo "Nº / código da certidão", para conferir ou corrigir o número que sai no contrato

## 1.158.5 — 2026-11-11
tipo: patch
obrigatoria: nao
titulo: Proposta em PDF também nos Planos A, B e C
publico: usuarios

### Correções
- Simulador: o botão "Gerar proposta PDF" ficava cinza nos Planos A, B e C e só funcionava na entrada de 30%. Agora a proposta sai em qualquer plano, com a entrada de R$ 10 mil no ato, o resto da entrada sem juros (Plano C), os reforços anuais (Plano A), o saldo, as parcelas, os juros e o total

## 1.158.4 — 2026-11-11
tipo: patch
obrigatoria: nao
titulo: Credenciais do corretor anexas ao contrato de intermediação
publico: equipe

### Melhorias
- Contrato (minuta e definitivo): logo depois do Contrato de Intermediação entra o anexo "Credenciais do corretor intermediador", com a carteira CRECI e a certidão de regularidade puxadas do cadastro de cada corretor (responsável técnico e, se houver, o corretor parceiro), com a validade de cada uma
- Trava do definitivo: o aviso diz de qual corretor é a carteira ou a certidão vencida ou sem validade e onde atualizar (Equipe › corretor › Credenciais)

## 1.158.3 — 2026-11-11
tipo: patch
obrigatoria: nao
titulo: Pendências do contrato definitivo logo abaixo do botão
publico: equipe

### Melhorias
- Ficha do contrato: quando o "Gerar definitivo" está travado, a lista do que falta (travas e campos) aparece no próprio quadro "Documento", logo abaixo dos botões. Antes ficava só no quadro do lado, no fim da página no celular
- Venda antes do registro: lei municipal e TRT do responsável técnico ainda não informados saem como "a informar por termo aditivo" / "a emitir" e não travam o definitivo

## 1.158.2 — 2026-11-11
tipo: patch
obrigatoria: nao
titulo: Liberar venda antes do registro sem protocolo
publico: admin

### Melhorias
- "Liberar venda antes do registro": o protocolo fica de fora por padrão (opção "Já tenho o protocolo"). Libera só com o prazo, a ciência e a senha; o protocolo e o registro entram depois, por termo aditivo, quando saírem as certidões

## 1.158.1 — 2026-11-11
tipo: patch
obrigatoria: nao
titulo: Botão "Liberar venda antes do registro" ao lado do "Gerar definitivo"
publico: admin

### Melhorias
- Ficha do contrato, quadro "Documento": com o parcelamento ainda não registrado, aparece um aviso e, para o administrador, o botão "Liberar venda antes do registro" ao lado do "Gerar definitivo". Antes ele ficava só no quadro "Para o contrato definitivo", no fim da página no celular. Depois de liberada, o aviso mostra que a venda na planta está liberada, com o protocolo e o prazo

## 1.158.0 — 2026-11-11
tipo: minor
obrigatoria: nao
titulo: Via assinada do contrato liberada só depois do pagamento da entrada
publico: equipe

### Novo
- O comprador (e o cônjuge) lê o contrato normalmente para assinar. Depois de assinar, a via assinada só abre quando a entrada (ou o pagamento à vista) for compensada, tanto pelo link de assinatura quanto pelo Portal do comprador. Até lá aparece o aviso "liberada após a compensação da entrada"
- Paga a entrada e com todos assinados, o sistema manda ao comprador pelo WhatsApp o link da via assinada, com o manifesto e o carnê, uma vez só. Vale para pagamento pelo Asaas, para a baixa manual da "entrada paga no ato" e para a entrada paga antes da última assinatura
- Vendedora, gestora e escritório veem o contrato normalmente. Concessão não tem essa trava

## 1.157.1 — 2026-11-11
tipo: patch
obrigatoria: nao
titulo: Mapa do Bom Jardims sincronizado com o projeto V2 (ruas e chácaras)
publico: equipe

### Correções
- Mapa do Bom Jardims: nomes e posições das ruas e geometria de todas as chácaras regravados a partir do projeto V2 atual (portal na entrada, ruas renomeadas). A aplicação do V2 podia ter parado na proteção do A02 e deixado o desenho antigo, e por isso a D16 saía de frente para a Rua Walter e Maria em vez da Rua Jatobá. Não mexe em situação, cliente nem contrato
- Contratos: o memorial (Anexo I) e a "frente para a rua" do Quadro-Resumo saem com as ruas do V2 na próxima minuta ou definitivo

## 1.157.0 — 2026-11-11
tipo: minor
obrigatoria: nao
titulo: Boleto da entrada vai junto com o link de assinatura
publico: equipe

### Novo
- Ao "Enviar para assinatura", o sistema grava o plano de cobranças e emite no Asaas só o boleto da entrada (ou do pagamento à vista). O WhatsApp da compradora leva, junto com o link para ler e assinar, o valor e o vencimento da entrada, o boleto em PDF (link de 15 dias) e o link do Pix
- Os reenvios do convite para a compradora também levam o boleto enquanto ele não for pago. Os demais signatários recebem só o link de assinatura
- O carnê do saldo continua saindo na ativação (depois de todas as assinaturas), sem duplicar a entrada. Sem Asaas configurado, o envio segue sem o boleto e a tela avisa o motivo

## 1.156.1 — 2026-11-11
tipo: patch
obrigatoria: nao
titulo: Termo de anuência da proprietária ao congelamento do Plano C
publico: admin

### Melhorias
- Contrato do Plano C com o complemento congelado: entra, logo depois do CPCV, o "Termo de Anuência da Promitente Vendedora ao Congelamento do Complemento da Entrada". Ele traz o valor, as parcelas, o mês de início e o 1º vencimento, sem juros nem correção no período e sem novação. É assinado pela proprietária, pelo comprador (e cônjuge) e pela gestora, na mesma rodada de assinaturas, com as caixas colocadas pelos nomes

## 1.156.0 — 2026-11-11
tipo: minor
obrigatoria: nao
titulo: Venda na planta antes do registro do parcelamento (liberação do administrador)
publico: admin

### Novo
- Contrato › "Para o contrato definitivo": quando a trava "Parcelamento não registrado" aparece, o administrador pode liberar a venda antes do registro, com o protocolo no Registro de Imóveis, o prazo para o registro e a senha. Vale para o empreendimento e fica na trilha de auditoria
- Com a liberação, o CPCV (4 modelos) sai com a Cláusula 2.2 dizendo a situação real: imóvel matriculado, parcelamento ainda não registrado, registro e aprovações por termos aditivos e, sem registro no prazo, devolução integral e corrigida ao comprador. Registro, aprovação, LI e associação ainda inexistentes saem como "a informar por termo aditivo"
- Depois de registrado, o aditivo "Registro do loteamento" (Aditivos em lote) grava o número e a data, e os contratos novos voltam a sair com a declaração do registro

## 1.155.0 — 2026-11-11
tipo: minor
obrigatoria: nao
titulo: Assinaturas posicionadas sozinhas pelos nomes e documentos das partes no contrato
publico: equipe

### Novo
- Assinaturas: o sistema coloca sozinho uma caixa em cada linha de assinatura com o nome da pessoa, em todas as páginas (CPCV, contrato de intermediação, anexos). A gestora também é achada pela razão social. Quem assina pelo link recebe o carimbo em todas as suas caixas
- Posicionar assinaturas: abre já com as caixas automáticas e tem o botão "Localizar pelos nomes". Cada pessoa pode ter várias caixas, e o × tira uma
- Contrato (minuta e definitivo): novo Anexo X com as cópias dos documentos do comprador e do cônjuge enviados na ficha (RG/CNH, CPF, comprovantes, certidão), com capa e índice. Fotos em WEBP também entram

### Correções
- Posições salvas: antes só valia uma caixa por pessoa, e se alguém ficasse sem caixa o sistema descartava todas. Agora quem ficar sem caixa ganha o quadro de assinaturas no fim e as demais posições ficam como estão

## 1.154.0 — 2026-11-11
tipo: minor
obrigatoria: nao
titulo: Condições específicas pré-redigidas no contrato
publico: equipe

### Novo
- Condições específicas do contrato (Novo contrato e Editar contrato): é só marcar as condições-padrão e, se precisar, escrever outra no campo livre
- "Liberação de uso após a 3ª parcela do financiamento": o uso da chácara (cercar, edificar, criar, plantar) fica liberado depois do valor do ato e da quitação da 3ª parcela do saldo, com Termo de Liberação de Uso
- "Congelamento do complemento da entrada (Plano C)", só para o administrador: o texto já sai com o mês de início, e marcar a condição liga o complemento congelado no plano de pagamento

## 1.153.1 — 2026-11-11
tipo: patch
obrigatoria: nao
titulo: Órgão emissor do RG: sem "SSP" automático, com SEJUSP nas sugestões
publico: equipe

### Correções
- Cadastro do comprador e do cônjuge (contrato, edição e clientes): o campo "Órgão" não vem mais preenchido com "SSP". Ele sugere os órgãos ao digitar (SEJUSP, SSP, SESP, SSPDS, PC, DETRAN e outros) e grava em maiúsculas. Confira sempre no documento: na CNH do Maranhão, por exemplo, vem "SEJUSP MA"

## 1.153.0 — 2026-11-11
tipo: minor
obrigatoria: nao
titulo: Plano C com o complemento da entrada congelado (definido pela gestão)
publico: admin

### Novo
- Plano C ganha a forma "Complemento congelado", só para o administrador. O cliente paga os R$ 10 mil no ato (boleto único), as parcelas do financiamento começam no mês seguinte, e o resto da entrada fica congelado, sem juros nem correção, até o mês definido pela gestão (de 2 a 60 meses depois do ato). A partir daí ele vem em carnê à parte, sem somar à parcela
- Aparece no Novo contrato (Plano C) e em Editar contrato › Mudar o plano de pagamento, para contrato ainda não assinado e sem boleto emitido
- Carnês: com o complemento congelado, os carnês da entrada e do saldo saem primeiro e os do complemento saem separados, de 12 em 12
- Contrato (Plano C): Quadro-Resumo e Cláusulas 3.2 e 3.3 trazem o congelamento, o mês e a data do 1º vencimento do complemento

## 1.152.0 — 2026-11-11
tipo: minor
obrigatoria: nao
titulo: Editar e excluir contratos (só o administrador)
publico: admin

### Novo
- Contrato: botões "Editar contrato" e "Excluir contrato", só para o administrador e sempre confirmados com a senha de login. Na lista, o administrador vê "Editar" e "Excluir"; os demais veem só "Abrir"
- Editar: comprador, cônjuge, corretor e condições específicas; o plano de pagamento muda só antes da assinatura e sem boleto emitido. Contrato já gerado ou em assinatura volta a rascunho para gerar o PDF novo, e as assinaturas pendentes são descartadas. Contrato assinado: só correção do cadastro, e o PDF assinado continua o oficial (para mudar condições, use termo aditivo)
- Excluir: só contrato sem boleto emitido, pagamento, recibo ou repasse. A chácara volta a disponível e a trilha de auditoria fica guardada. Com pagamento, o caminho é Cancelar

## 1.151.0 — 2026-11-11
tipo: minor
obrigatoria: nao
titulo: Todos os PDFs com baixar, WhatsApp, copiar link e compartilhar
publico: todos

### Novo
- Os PDFs do sistema ganham o botão de opções com Abrir, Baixar, WhatsApp, Copiar link e Compartilhar (no celular, manda o próprio arquivo). Vale para condições de pagamento, versões do contrato, carnê, boletos, recibos, declarações de quitação, termos aditivos, manifesto das assinaturas, kit do parceiro, formulário de credenciamento, talões e documentos internos do escritório
- O link enviado abre o PDF sem login por 30 dias, exatamente como quem enviou o vê. Só abre aquele documento e para de abrir se a pessoa for desativada ou tiver o perfil trocado
- "Baixar" agora baixa o arquivo em todos os PDFs (antes alguns só abriam)

### Correções
- Chácara concedida pela proprietária passa a contar sempre como venda à vista, pelo valor à vista, nas vendas e no valor vendido, inclusive enquanto o contrato de concessão está em andamento. As concessões já lançadas foram corrigidas. As demais vendas seguem o próprio contrato

## 1.150.0 — 2026-11-10
tipo: minor
obrigatoria: nao
titulo: Tabela de comissão: baixar, enviar pelo WhatsApp e copiar o link
publico: equipe

### Novo
- O PDF da tabela de comissão (aba Comissões do empreendimento) ganha os botões Abrir, Baixar, WhatsApp, Copiar link e Compartilhar. "Compartilhar", no celular, manda o próprio arquivo pelo WhatsApp, e-mail etc.
- WhatsApp e Copiar link usam um link seguro, válido por 30 dias, que abre o PDF sem login: dá para mandar ao empreendedor ou a quem não tem acesso ao sistema. O PDF sai como na tela de quem enviou e o link para de abrir se essa pessoa for desativada
- Administrador: opção de enviar o PDF pelo WhatsApp do sistema, informando o número

### Correções
- "Baixar" agora baixa o arquivo; antes só abria o PDF no navegador

## 1.149.4 — 2026-11-10
tipo: patch
obrigatoria: nao
titulo: Avisos antigos das versões privativas saem do sino da equipe
publico: admin

### Correções
- Os avisos "Sistema atualizado" das versões só do administrador (contrato de gestão, taxas, valores) que já tinham chegado à secretária saem do sino dela; corretores e empreendedores não os tinham recebido. A limpeza roda a cada subida do servidor

## 1.149.3 — 2026-11-10
tipo: patch
obrigatoria: nao
titulo: Novidades "Só administrador" ficam privativas do administrador
publico: admin

### Correções
- As novidades marcadas "Só administrador" (contrato de gestão, taxas, valores, recibos e aditivos) deixam de aparecer para a secretária, no painel e no aviso por WhatsApp; corretores e empreendedores já não as viam
- A tela, os downloads (PDF e Word) e as funções do contrato de gestão continuam restritos ao administrador

## 1.149.2 — 2026-11-10
tipo: patch
obrigatoria: nao
titulo: Estatuto e contratos de venda indicam a Romatec como administradora do condomínio
publico: admin

### Melhorias
- Estatuto da associação v1.5, Art. 22, §§ 1º a 4º: a Romatec fica indicada como administradora e prestadora de portaria, limpeza e conservação e administração da associação, e executa as construções das áreas comuns. Vale por no mínimo 60 meses a partir da Assembleia de instalação, que a ratifica; a substituição só ocorre por justa causa; a remuneração entra no orçamento, com reajuste pelo IPCA; a Romatec tem preferência na renovação
- Contratos de venda (entrada de 30% e Planos A, B e C): nova Cláusula 14.6, em que o comprador declara ciência e concordância com a administradora indicada no Estatuto e com a exclusividade das obras das áreas comuns
- Valem para os contratos gerados a partir de agora; os já gerados mantêm o PDF da época

### Correções
- Estatuto, Art. 22: o percentual de transição da administração, que saía em branco, passa a 2/3 (dois terços) dos lotes quando não configurado

## 1.149.1 — 2026-11-10
tipo: patch
obrigatoria: nao
titulo: Contrato de gestão: Romatec como construtora e exclusividade dos serviços do condomínio
publico: admin

### Melhorias
- Cláusula 4ª-A: as obras e os serviços de engenharia são executados pela própria Romatec (J R P Bezerra Ltda), que também atua como construtora; saem os campos de construtora separada
- Nova Cláusula 4ª-B: exclusividade da Romatec para todas as edificações e construções civis do empreendimento e para os serviços ao condomínio (portaria, limpeza e conservação, administração), com indicação no estatuto e nos contratos de venda por 60 meses a partir da instalação, ratificação em assembleia, valores fixados antes de cada serviço e preferência na renovação

## 1.149.0 — 2026-11-10
tipo: minor
obrigatoria: nao
titulo: Recibos com comprovantes anexos e cláusula de engenharia e obras no contrato de gestão
publico: admin

### Novo
- Cada recibo de adiantamento aceita anexos (PDF, PNG ou JPG, até 10 MB): o comprovante do pagamento e o documento de origem (medição, boletim de horas da máquina, orçamento). Eles saem no PDF do recibo, logo depois dele, e no fim do contrato de gestão, cada página com a tarja "Recibo n.º … · Anexo …"
- Nova Cláusula 4ª-A no contrato de gestão: projetos de engenharia e de legalização, acompanhamento de terraplenagem, aterro do arruamento, drenagem, obras elétricas e do poço, e as obras civis (stand de vendas, portal de entrada) ficam fora da gestão e da agrimensura. São executados pela construtora da Romatec, com escopo e valor fixados em termo aditivo antes do início de cada frente
- Arquitetura (projeto urbanístico, stand, portal) e locação das obras ficam expressamente incluídas no valor da agrimensura
- Novo tipo de aditivo "Frente de engenharia ou obra (Cláusula 4ª-A)" e campos da construtora (razão social e CNPJ) nas condições do contrato

## 1.148.2 — 2026-11-10
tipo: patch
obrigatoria: nao
titulo: Recibos de adiantamento interligados ao contrato e aos aditivos
publico: admin

### Melhorias
- Lançamento de adiantamento ganha "Valor total contratado" e "Documento de origem" (medição, proposta, orçamento): o recibo mostra o quadro contratado / adiantado / saldo a pagar e avisa que o saldo, quando pago, sai em novo recibo vinculado
- Cada recibo leva número próprio (001/2026, 002/2026…) e a linha de vínculo: Contrato de Gestão n.º, Cláusula 5ª e Anexo I, e o Termo Aditivo que o reconheceu
- Anexo I do contrato ganha as colunas Vínculo e Situação; a lista da aba mostra em qual aditivo cada recibo entrou

## 1.148.1 — 2026-11-10
tipo: patch
obrigatoria: nao
titulo: Contrato de gestão: cláusula dos tributos
publico: admin

### Melhorias
- Cláusula 6ª passa a "Da prestação de contas e dos tributos": todos os tributos sobre os recebimentos, as movimentações financeiras e os ativos do empreendimento ficam com a proprietária, conforme as alíquotas vigentes, inclusive quando os valores transitarem pelo CNPJ da Romatec; a Romatec responde só pelos tributos da própria remuneração e pode reter e provisionar os tributos dos recebimentos, com prestação de contas

## 1.148.0 — 2026-11-10
tipo: minor
obrigatoria: nao
titulo: Motor de termos aditivos: contrato de gestão e contratos de venda, em PDF e Word
publico: admin

### Novo
- Motor único de termos aditivos: número por extenso (PRIMEIRO, SEGUNDO…), partes qualificadas, objeto, alterações numeradas, valor por extenso, ratificação sem novação, assinatura eletrônica e foro
- Contrato de gestão › Termos aditivos: reconhecimento de adiantamentos (com a tabela dos recibos escolhidos e o total), valores a receber, novos serviços e atribuições, ajuste de valores e prazos, transferência do imóvel e outros; cada termo em PDF e Word
- Contratos de venda › Termo aditivo (texto livre): o administrador escreve o objeto e as alterações, confirma com a senha e o comprador recebe o link no WhatsApp para assinar com o código, com manifesto de evidências; Word também disponível. Nada muda nas parcelas automaticamente

## 1.147.2 — 2026-11-10
tipo: patch
obrigatoria: nao
titulo: Contrato de gestão: 86 unidades locadas, pontos de banho no rio e termos aditivos
publico: admin

### Melhorias
- Agrimensura: locação e piqueteamento com marcos de concreto de 86 unidades (85 lotes + área administrativa e stand de vendas), a R$ 850,00 por unidade = R$ 73.100,00
- Novo serviço a receber: piqueteamento e locação de 85 pontos de banho na lâmina d'água do rio, a R$ 200,00 por ponto = R$ 17.000,00 (total da topografia a receber: R$ 90.100,00)
- Cláusula de termos aditivos: novos adiantamentos e valores a receber, novos serviços e atribuições, ajustes de valores e prazos e a transferência do imóvel
- Campos novos na tela: áreas extras locadas, quantidade e valor dos pontos de banho

## 1.147.1 — 2026-11-10
tipo: patch
obrigatoria: nao
titulo: Contrato de gestão: agrimensura a R$ 850,00 por lote
publico: admin

### Melhorias
- Serviços de agrimensura e topografia do contrato de gestão passam a R$ 850,00 por lote (85 lotes = R$ 72.250,00). Condições já salvas com R$ 800,00 são atualizadas automaticamente

## 1.147.0 — 2026-11-10
tipo: minor
obrigatoria: nao
titulo: Contrato de gestão do empreendimento (proprietária × Romatec) com recibos de adiantamento
publico: admin

### Novo
- Vendas › Contrato de gestão (só o administrador): contrato de prestação de serviços de gestão integral entre a proprietária e a J R P Bezerra Ltda (Romatec), gerado com a qualificação completa cadastrada no jurídico
- Remuneração da gestão de 5% sobre todas as alienações, em qualquer modalidade (venda pela Romatec, por corretor ou imobiliária parceira, venda direta da proprietária, concessão, permuta, dação e venda em bloco); a corretagem do parceiro sai desses 5%
- Serviços de agrimensura e topografia: R$ 800,00 por lote (85 lotes = R$ 68.000,00), com locação individual dos lotes, marcos, pontos de locação do rio e da área de vivência, memoriais e TRT; ruas já locadas
- Adiantamentos com recursos próprios da Romatec: cada lançamento gera um Recibo de Adiantamento numerado (Anexo I), ressarcido com os recebimentos do empreendimento, com controle de ressarcido / a ressarcir
- Promessa de transferência do imóvel à Romatec (ou incorporadora indicada), com direito de preferência até a escritura definitiva
- Download em PDF (com a marca do empreendimento) e em Word (.docx editável); recibo avulso em PDF
- Condições editáveis na tela: percentuais, valor por lote, quantidade de lotes, retenção, prazo, multa, data e testemunhas

## 1.146.0 — 2026-11-10
tipo: minor
obrigatoria: nao
titulo: Rede de Parceiros: busca no Google Maps e Kit do Parceiro em PDF
publico: equipe

### Novo
- Prospecção B2B › "Buscar no Google Maps": escolha a cidade e os tipos (imobiliárias, corretores, construtoras…), veja telefone, site, nota e avaliações e importe só os selecionados. O CRM avisa quem já é parceira ou já está na prospecção. Usa a API oficial do Google (Places)
- A prospecção agora tem dois objetivos: "Parceria Bom Jardims" e "AvalieImob (laudos)". A IA e a mensagem-modelo escrevem o convite certo para cada um
- Kit do Parceiro em PDF, gerado na hora: capa com o nome da imobiliária, o empreendimento com o mapa de vendas e a documentação, como funciona a parceria, a comissão dela e o QR code do portal exclusivo. Opcional: tabela de preços das chácaras disponíveis
- "Virar parceira": o prospecto que aceitou vira imobiliária parceira com portal próprio (comissão padrão de 2%, ajustável)
- Kit do corretor: apresentação do Bom Jardims com o cartão e o link/QR do corretor (os leads que chegarem por ali ficam com ele). O corretor baixa o dele no Painel do corretor; o escritório baixa o de qualquer corretor em Imobiliárias parceiras

### Como ativar a busca
- O administrador cadastra a chave da Places API (New) do Google em Prospecção B2B › Buscar no Google Maps (ou na variável GOOGLE_PLACES_API_KEY do servidor)

## 1.145.0 — 2026-11-10
tipo: minor
obrigatoria: nao
titulo: Privacidade e acessibilidade nas páginas públicas
publico: equipe

### Melhorias
- Páginas públicas acessíveis (WCAG 2.2 AA verificado com axe nas 12 páginas): zoom liberado no celular, botões verdes com contraste adequado, campos com rótulo e links que não dependem só da cor
- Formulário dos anúncios (/i/…): o consentimento de contato passa a ser registrado com texto, data e origem, como nos demais formulários
- Página das obras: o texto de consentimento registrado é exatamente o que a pessoa leu
- Aviso de cookies dos anúncios com texto correto sobre o que é gravado
- A IA de atendimento usa o CNPJ e o nome corretos da Romatec (17.261.987/0001-09, CRECI J-1234)

### Correções
- Dados pessoais reais removidos dos arquivos de exemplo e de teste do sistema (substituídos por dados fictícios)

## 1.144.0 — 2026-11-09
tipo: minor
obrigatoria: nao
titulo: Contrato com os documentos de origem do imóvel (Anexo IX)
publico: equipe

### Novo
- Contrato (CPCV): novo Anexo IX — Documentos de origem do imóvel. Capa com os dados do imóvel (matrícula de origem, CCIR, CIB, certificação SIGEF) e índice com as folhas; em seguida, a certidão de inteiro teor da matrícula, o CCIR, o recibo do ITR e os mapas e memoriais da certificação SIGEF/INCRA
- Empreendimento › Arquivos: novo tipo "Documento de origem (vai no contrato)". Tudo o que for enviado com esse tipo entra em todo contrato gerado, na ordem certa (matrícula, CCIR, ITR, SIGEF parcela I e II)
- O administrador pode mudar o tipo de um arquivo já enviado direto na lista

### Melhorias
- Cláusulas 2.4 e 23.4 dos modelos do CPCV citam o Anexo IX
- Configuração jurídica do Bom Jardims: 85 lotes, 84 comercializáveis (projeto V2)

## 1.143.0 — 2026-11-09
tipo: minor
obrigatoria: nao
titulo: Bom Jardims — projeto V2: portal e stand na entrada, A02 desmembrado, A03 e B14 à venda
publico: equipe

### Novo
- Projeto V2 do Bom Jardims aplicado uma vez no banco: geometria oficial de todos os lotes (área, perímetro, vértices e polígono do DXF atualizado), ruas do desenho e contagem de chácaras
- A02 desmembrado: A02 (1.100,04 m²) vira a área técnica do poço e reservatório; o novo A02A (1.925,07 m²) entra à venda
- A03 e B14 liberados para venda — agora são 84 chácaras à venda (85 lotes)
- Portal de entrada (PA-01 rev. V2): atravessa a Rua Walter e Maria na esquina com a Rua Cedro, do ponto inicial no limite da fazenda (E 235.955,872 · N 9.454.732,409) até o canto da área do stand — sem ala lateral, guarita na área administrativa, portão de giro automatizado. Fachada, planta, implantação e PDF A3 na página do empreendimento
- Área administrativa e stand de vendas na entrada (4.125 m², fora do condomínio), com planta de implantação em PDF

### Melhorias
- Mapas 2D, 3D, temático e KML: portal no novo ponto, área administrativa destacada, A02 como área técnica; rotas do Google Maps terminam na via de entrada, em frente ao stand
- Memorial descritivo e anexos dos contratos: lote desmembrado aparece como "Lote 02-A da Quadra A" e as confrontações listam todos os vizinhos de cada lado
- Modelos de contrato (CPCV) e estatuto da associação atualizados (A02 área técnica; sede na área administrativa da entrada)
- Mapa de vendas para divulgação atualizado (84 chácaras, A02A, ADM/stand e portal)
- Importador de DXF aceita lotes desmembrados ("2A")

### Correções
- Se o A02 já tiver cliente, reserva ou contrato, o desmembramento não é aplicado automaticamente (fica para decisão manual)

## 1.142.0 — 2026-11-09
tipo: minor
obrigatoria: nao
titulo: Documentos e plantas fora do banco de dados (armazenamento privado)
publico: admin

### Melhorias
- Documentos dos usuários (originais e páginas), documentos do recrutamento e plantas dos imóveis passam a ficar num armazenamento privado, fora do banco: o banco fica leve e as telas não carregam mais megabytes a cada consulta
- Os arquivos que já existem são movidos aos poucos, um de cada vez, e cada um é conferido antes de sair do banco; se algo falhar, o arquivo continua no banco
- Ao remover ou trocar um documento, o arquivo também é apagado do armazenamento; uma faxina diária remove o que ficou sem registro
- Configurações › Banco de dados: quadro "Arquivos fora do banco" com o andamento da migração

### Correções
- Ao substituir o cartão/certidão CRECI ou o CNAI, as páginas do documento anterior ficavam guardadas sem uso; agora saem junto

## 1.141.0 — 2026-11-09
tipo: minor
obrigatoria: nao
titulo: Documentos e contratos mais leves no banco; registro das consultas lentas do CRM
publico: admin

### Melhorias
- Miniaturas e páginas dos documentos dos usuários não leem mais o arquivo original inteiro do banco a cada exibição (antes, cada miniatura puxava vários MB)
- Geração de contrato e modelo: os dados do CRECI do corretor são lidos sem carregar os arquivos dos documentos
- Configurações › Banco de dados: lista das consultas do CRM que passaram de 1 segundo desde o último deploy (só o texto da consulta, sem dados de clientes), para achar a origem das consultas lentas

## 1.140.3 — 2026-11-09
tipo: patch
obrigatoria: nao
titulo: Banco de dados: consultas mais demoradas
publico: admin

### Melhorias
- Configurações › Banco de dados: lista as consultas que mais demoraram desde que o banco ligou (quantas vezes rodaram, tempo médio e máximo), para achar a origem das consultas lentas

## 1.140.2 — 2026-11-09
tipo: patch
obrigatoria: nao
titulo: Banco de dados: logs internos desligados aparecem como "desligado"
publico: admin

### Correções
- Configurações › Banco de dados: quando os logs internos do MySQL (binlog) estão desligados, o quadro mostra "desligado (não ocupa espaço)" em vez de erro de consulta

## 1.140.1 — 2026-11-09
tipo: patch
obrigatoria: nao
titulo: Configurações: conexões do banco de dados no próprio CRM
publico: admin

### Melhorias
- Configurações › Banco de dados: além do espaço, mostra o limite de conexões do MySQL, quantas estão abertas agora, o pico desde que o banco ligou, conexões recusadas por falta de vaga e quem está conectado (CRM, ZAYRA e outros), sem precisar do console da Railway

## 1.140.0 — 2026-11-08
tipo: minor
obrigatoria: nao
titulo: Assinatura com código: nova confirmação e proteção contra assinatura duplicada; banco mais estável
publico: equipe

### Melhorias
- Assinatura avançada do contrato: campo do código em 6 casas (aceita colar e o preenchimento automático do celular) e confirmação animada que só aparece depois que o sistema aceita o código
- Mensagens claras para código incorreto (com as tentativas restantes), expirado, tentativas esgotadas e falta de conexão; reenvio do código com contagem de 60 segundos
- Conexão com o banco: uma única conexão compartilhada desde a partida, fila com limite, conexões ociosas mantidas vivas e encerramento organizado no deploy
- Lista de rascunhos de imóveis mais leve: as fotos são contadas numa única consulta

### Correções
- Dois cliques (ou duas abas) confirmando o mesmo código ao mesmo tempo podiam registrar a assinatura e carimbar o contrato duas vezes; agora o código vale uma única vez

## 1.139.0 — 2026-11-08
tipo: minor
obrigatoria: nao
titulo: Painel financeiro: meta do mês, filtros por categoria e cliente, comissões no fluxo
publico: equipe

### Novo
- Meta de recebimentos do mês: o administrador digita o valor (do mês ou padrão para todos) e o painel mostra quanto já foi recebido e o percentual
- Filtros por categoria (entradas e saídas) e por cliente/fornecedor, valendo para todos os números, o gráfico e as listas
- Comissões no mesmo fluxo de caixa: comissão de gestão das concessões entra como recebimento; repasses aos corretores entram como pagamento (pagos) ou a pagar (liberados)
- Histórico da posição em aberto: o sistema passa a guardar a posição uma vez por dia; quando houver o período anterior, a comparação aparece nos cartões de a receber, a pagar e vencidos

## 1.138.0 — 2026-11-08
tipo: minor
obrigatoria: nao
titulo: Painel financeiro: caixa do período, posição em aberto, pendências e movimentações
publico: equipe

### Novo
- Financeiro › Painel financeiro (menu e botão no Financeiro; administrador e secretária)
- Recebido, pago e resultado de caixa do período, com a comparação com o período anterior equivalente
- Posição atual: a receber, a pagar e recebíveis vencidos (com os que vencem hoje à parte)
- Gráfico de entradas e saídas por dia, semana ou mês, e a distribuição dos recebimentos por tipo de parcela
- Pendências: parcelas em atraso (mais antigas primeiro) e despesas que vencem nos próximos 7 dias, com atalho para o contrato
- Listas de movimentações, a receber e a pagar; filtros de período (mês atual, anterior, 30 dias, ano, personalizado) e de empreendimento
- Exportar: planilha com todas as movimentações do período
- Mesma base do Fluxo de caixa (parcelas recebidas e despesas pagas, pela data do pagamento): nenhuma fonte nova de dados

## 1.137.2 — 2026-11-08
tipo: patch
obrigatoria: nao
titulo: Concessão: vencimento da comissão editável no próprio contrato
publico: admin

### Melhorias
- Novo contrato de concessão: campo "Vencimento da comissão" (padrão: 30 dias) e "Forma / observação do pagamento"; a data vai no Termo Aditivo
- Tela do contrato: quadro da concessão com o vencimento e a forma editáveis pelo administrador; muda na hora em Financeiro › A receber da proprietária
- Contrato ainda não assinado: gere de novo para o termo sair com a nova data; já assinado: muda só o controle do Financeiro

## 1.137.1 — 2026-11-08
tipo: patch
obrigatoria: nao
titulo: Concessões: comissão da gestora a receber no Financeiro e chácara já marcada no mapa
publico: admin

### Melhorias
- Financeiro › Comissões a pagar: novo quadro "A receber da proprietária — concessões" com a comissão de gestão de cada contrato de concessão, desde a criação do contrato, em nome do corretor administrador
- Sem boleto e sem Asaas: o recebimento é marcado à mão (data e forma), e o administrador pode desfazer um registro feito por engano
- O contrato de concessão fica sempre com o corretor administrador (responsável técnico da gestora)
- A chácara pode ser marcada antes no mapa como "Concedida pela proprietária": ela aparece em Novo contrato e já seleciona a forma "Concessão da proprietária"

## 1.137.0 — 2026-11-08
tipo: minor
obrigatoria: nao
titulo: Concessão da proprietária: chácara concedida a terceiro, sem venda, com Termo Aditivo
publico: admin

### Novo
- Novo contrato › Forma de pagamento › "Concessão da proprietária (sem venda)" (só o administrador): para a chácara que a proprietária concede a uma pessoa indicada por ela
- O contrato do beneficiário sai com o Termo Aditivo de Concessão logo depois do CPCV, assinado pela proprietária, pelo beneficiário e pela gestora: quitação do preço por liberalidade, valor à vista do imóvel como valor de referência para a transferência e o imposto, despesas da transferência e a comissão de gestão paga pela proprietária
- Não é venda: ao ativar, não gera boleto nem carnê, a chácara fica "Concedida pela proprietária" e não entra nas vendas, no financeiro nem nas comissões de corretor
- A comissão de gestão (padrão: % sobre o valor à vista, ajustável) e o prazo de pagamento ficam no termo
- Nova situação de chácara "Concedida pela proprietária" no mapa, indisponível no site

## 1.136.2 — 2026-11-08
tipo: patch
obrigatoria: nao
titulo: Desativar o login direto no Recrutamento
publico: equipe

### Melhorias
- Recrutamento: no cartão de quem já tem acesso, botão "Desativar login" — a pessoa sai de todos os aparelhos, não entra mais e não recebe lead nenhum (mesmo efeito do Controle de acessos)

## 1.136.1 — 2026-11-08
tipo: patch
obrigatoria: nao
titulo: Corretor sem acesso (licença bloqueada ou sem pagamento) não recebe lead
publico: equipe

### Correções
- A roleta só escolhe corretores com a licença liberada: quem está bloqueado, sem pagamento ou com a licença vencida fica de fora, mesmo marcado para receber leads
- Lead que estava com um corretor sem acesso volta para a distribuição (no automático, a roleta escolhe outro corretor)
- Nenhum aviso, link ou lembrete de lead vai para o WhatsApp de corretor sem acesso
- Na Distribuição, o corretor sem acesso aparece como "sem acesso — licença bloqueada" e não pode ser escolhido; o servidor também recusa

## 1.136.0 — 2026-11-08
tipo: minor
obrigatoria: nao
titulo: Prazo de 6 horas para o corretor confirmar o lead recebido
publico: equipe

### Novo
- Todo lead encaminhado (manual ou pela roleta) dá ao corretor 6 horas para tocar em "Confirmar que recebi"
- Sem a confirmação no prazo, o sistema devolve o lead para o escritório: ele volta para Distribuição › Não encaminhados, pronto para um novo corretor
- Os links do aviso daquele corretor são cancelados, e ele recebe no WhatsApp a mensagem "Que pena, esse lead escapou por tempo de recebimento!"
- O administrador recebe no WhatsApp e no sininho o aviso "Lead voltou para o CRM", com o link da distribuição
- O aviso de encaminhamento, a tela Leads recebidos e o relatório da distribuição mostram até que horas o corretor tem para confirmar
- No relatório, o desfecho aparece como "Não confirmou em 6 h (voltou ao escritório)" e não conta como lead perdido do corretor

## 1.135.1 — 2026-11-08
tipo: patch
obrigatoria: nao
titulo: Troca de corretor anula os links do aviso anterior; leads da secretária na distribuição
publico: equipe

### Correções
- Ao trocar o corretor de um lead, os links do aviso que o anterior recebeu ("Confirmar que recebi", "Atender no WhatsApp", "Já atendi") deixam de valer: abrem a tela "Este lead foi passado para outro corretor" e não confirmam nem abrem o cliente
- O corretor anterior recebe no WhatsApp o aviso de que o lead foi passado para outro
- Os links dos novos avisos são de cada corretor (o de um não serve para o outro)
- Distribuição › Não encaminhados: leads que estavam com a secretária (ex.: conversa do Instagram virada em lead) voltam a aparecer para serem encaminhados a um corretor

## 1.135.0 — 2026-11-08
tipo: minor
obrigatoria: nao
titulo: PDF com todas as condições de pagamento para mandar ao cliente
publico: equipe

### Novo
- Simulador › "Todas as condições — chácara padrão": um PDF com todas as formas de comprar a chácara padrão de 3.025 m² — à vista, entrada de 30% (à vista ou de 2× a 6×, com todos os prazos) e Planos A, B e C com todos os prazos
- Botões: Baixar PDF, Enviar no WhatsApp (com ou sem o número do cliente) e Compartilhar; o cliente abre o PDF pelo link, sem login
- O PDF sai com a marca do empreendimento, o nome, o CRECI e o WhatsApp do corretor que enviou, e o aviso de valores de referência
- Depois que o cliente escolhe a chácara, o corretor faz a proposta exclusiva dela no mesmo Simulador
- Área do corretor: atalho "Todas as condições (PDF)" em cada empreendimento

## 1.134.0 — 2026-11-08
tipo: minor
obrigatoria: nao
titulo: Corretor muda a situação das chácaras: reserva, sinal e venda
publico: equipe

### Novo
- O corretor agora marca no mapa a situação da chácara: interesse, reserva, entrada/sinal, vendido parcelado e vendido à vista
- Vale nas chácaras disponíveis ou que já estão com ele; "Disponível" desfaz a reserva dele
- Bloqueio e quitação continuam só com o escritório; a chácara de outro corretor ou bloqueada aparece só para consulta
- O corretor fica automaticamente como responsável e só vincula os leads dele; tudo vai para o histórico da chácara

## 1.133.5 — 2026-11-08
tipo: patch
obrigatoria: nao
titulo: Trocar o corretor direto no relatório da distribuição
publico: equipe

### Melhorias
- Distribuição de leads › Relatório: nos leads "aguardando" (o corretor ainda não confirmou o recebimento), além de "Reenviar" há o botão "Trocar corretor"
- Escolha o novo corretor ali mesmo: o lead passa para ele, o anterior fica como "Repassado a outro corretor" e o novo recebe o aviso no sistema e no WhatsApp, sem precisar voltar à aba Distribuir

## 1.133.4 — 2026-11-08
tipo: patch
obrigatoria: nao
titulo: Mesma pessoa não vira dois leads (celular com e sem o 9)
publico: equipe

### Correções
- O WhatsApp entrega alguns celulares sem o 9 (ex.: 55 99 9209-8091) e o formulário do Meta com o 9 (55 99 99209-8091): o sistema tratava como pessoas diferentes e criava dois leads
- Agora todas as buscas de lead e de contato reconhecem o número com ou sem o 9 e com ou sem "+": a mesma pessoa fica num lead só, com as origens e o histórico juntos
- Leads duplicados que já existiam foram juntados no mais antigo, levando mensagens, eventos, visitas, interesses e encaminhamentos; a junção fica registrada no histórico do lead

## 1.133.3 — 2026-11-08
tipo: patch
obrigatoria: nao
titulo: Notificações no celular: botão Fechar grande, abas sempre visíveis e sem travar
publico: todos

### Correções
- Painel de Notificações no celular: o título e as abas não ficam mais escondidos atrás do relógio e da barra do telefone
- Botão "Fechar" grande no topo, sempre à mão; o cabeçalho e as abas ficam fixos e só a lista rola
- Novidades: mostra as 20 versões mais recentes e carrega as anteriores no botão "Ver versões anteriores" (a lista inteira travava a rolagem)
- Versões do mesmo dia na ordem certa, da mais nova para a mais antiga; cartões e toques maiores

## 1.133.2 — 2026-11-08
tipo: patch
obrigatoria: nao
titulo: Sistema mais rápido: respostas comprimidas e imagens da marca mais leves
publico: todos

### Melhorias
- Páginas, scripts e dados do sistema agora chegam comprimidos (Brotli ou gzip): até 3 vezes menos dados, mais rápido no celular e em rede fraca
- Logotipos da Romatec em WebP, no tamanho de exibição: de 667 KB para 215 KB, a mesma arte
- Chamadas a serviços externos (IA, transcrição, mapas, envio de arquivos) com tempo máximo de espera, para nenhuma tela ficar presa se o serviço não responder

## 1.133.1 — 2026-11-07
tipo: patch
obrigatoria: nao
titulo: Aviso de registro no cartório só para o administrador
publico: admin

### Melhorias
- O aviso "Empreendimento sem registro no cartório informado" (na tela do empreendimento e na lista de empreendimentos) agora aparece só para o administrador; secretária, corretores e empreendedores não veem mais

## 1.133.0 — 2026-11-07
tipo: minor
obrigatoria: nao
titulo: Comissões a pagar no Financeiro e painel de comissões do corretor
publico: equipe

### Novo
- Financeiro › Comissões a pagar (administrador e secretária): a partir de cada contrato assinado, todas as partes da comissão de venda de cada corretor, com a data em que devem ser pagas
- Cada parte é liberada quando o comprador paga a parcela correspondente (entrada, 2º pagamento da entrada, 1ª a 4ª do saldo nos planos) e deve ser repassada em até 5 dias úteis; antes disso aparece a previsão
- Cartões: a pagar agora, repasses atrasados, previsto e já pago; gráfico de repasses por mês; filtro por corretor; planilha para baixar
- "Marcar paga" registra a data e a forma do repasse (Pix, transferência, dinheiro ou split); o administrador pode desfazer um registro feito por engano
- Financeiro › Minhas comissões (corretor): suas vendas, comissão total, já recebido e a receber, gráfico dos recebimentos e das vendas por mês e a lista com as datas
- Área do corretor: atalho para as comissões

## 1.132.0 — 2026-11-07
tipo: minor
obrigatoria: nao
titulo: Aba Comissões dentro de cada empreendimento: comissão de gestão e comissão de venda
publico: equipe

### Novo
- Empreendimento › Comissões: as tabelas ficam vinculadas a cada empreendimento, com os percentuais das condições dele
- Comissão de gestão (gestora geral, 5%) e comissão de venda (corretor, 2%): administrador e secretária veem as duas; o corretor vê só a de venda
- Em todas as tabelas, na tela e no PDF: Romatec Consultoria Total · CRECI J-1234 · CNPJ e o responsável técnico pelas transações imobiliárias, José Romário Pinto Bezerra · CRECI/MA F-4.705

### Melhorias
- Nomes padronizados: "Comissão de gestão" e "Comissão de venda" na Área do corretor, no painel do empreendedor e nos PDFs

## 1.131.0 — 2026-11-07
tipo: minor
obrigatoria: nao
titulo: Tabelas de comissão por empreendimento: corretor (2%) e escritório (5%), com PDF
publico: equipe

### Novo
- Área do corretor › "Sua comissão por empreendimento": cada corretor vê o percentual dele e, para cada forma de pagamento (à vista, entrada de 30% à vista ou parcelada, Planos A, B e C), quanto recebe e em que momento
- Valores calculados para a chácara escolhida, com a faixa das chácaras à venda
- Administrador e secretária: "Comissões por empreendimento" com as duas tabelas, Corretor (repasse) e Escritório (integral, 5% paga pelo empreendimento)
- Painel do empreendedor: nova seção "Tabela de comissão" com a comissão integral do escritório
- Botão "Baixar PDF" nas tabelas: regras de pagamento, valores de exemplo e a comissão de cada chácara à venda, com a marca do empreendimento
- A tabela do corretor não depende do Simulador liberado; a do escritório não aparece para corretores

## 1.130.1 — 2026-11-07
tipo: patch
obrigatoria: nao
titulo: Delimitação das chácaras: tela permitida e regras de madeira e arame mais claras
publico: equipe

### Correções
- Tela deixa de ser proibida: permitida para galinheiro, viveiro e cercados de aves e pequenos animais, fixada em piquetes de eucalipto tratado ou em muro
- Diretrizes de Uso (v1.2) com itens separados: a única madeira permitida é o eucalipto tratado (madeira nativa proibida) e arame farpado proibido (somente arame liso)
- Mesmo texto na cláusula 6.3.1 do contrato (todos os planos), no Regimento Interno (Estatuto v1.4) e no checklist para o cliente

## 1.130.0 — 2026-11-07
tipo: minor
obrigatoria: nao
titulo: Padrão de delimitação das chácaras: muro de alvenaria/bloco ou cerca de eucalipto tratado com arame liso
publico: equipe

### Melhorias
- Diretrizes de Uso (Anexo IV, v1.1): muro permitido na frente, laterais e fundos, somente em alvenaria ou bloco de concreto, até 2,00 m
- Cerca de arame: padrão obrigatório com piquetes de eucalipto tratado e arame liso
- Qualquer outro tipo de delimitação é proibido (madeira nativa, mourões de concreto, arame farpado, telas, pallets e similares)
- Contrato (CPCV, todos os planos): nova cláusula 6.3.1 com o padrão de delimitação, e a restrição a averbar (15.1) passa a citar esse padrão
- Regimento Interno (Estatuto v1.3) atualizado com o mesmo padrão; checklist de restrições e página do contrato para o cliente também

## 1.129.0 — 2026-11-07
tipo: minor
obrigatoria: nao
titulo: Mapas em tela cheia, no computador e no celular
publico: todos

### Novo
- Botão de tela cheia no canto de cima dos mapas (Mapa 2D, Mapa 3D e o mapa de vendas do site): o mapa ocupa a tela toda para navegar à vontade
- No Mapa 3D, ao entrar e ao sair da tela cheia o empreendimento é reenquadrado; a legenda e a chácara escolhida aparecem por cima do mapa
- Para sair: o mesmo botão, a tecla Esc ou o voltar do navegador; no iPhone o mapa cobre a tela inteira, acima do cabeçalho e da barra de baixo

## 1.128.0 — 2026-11-07
tipo: minor
obrigatoria: nao
titulo: Boletos no padrão da Gestão de PA: confirmação com versículo, Pix copia e cola e compensação de parcelas
publico: equipe

### Novo
- Confirmação automática de pagamento no WhatsApp: agradecimento ao comprador com o resumo (parcela, valor, data, forma, recibo em PDF, parcelas em aberto) e um versículo em rodízio
- Aviso ao administrador a cada pagamento recebido, com o total do dia no empreendimento e se o comprador foi avisado
- Se o WhatsApp estiver fora, o sistema tenta de novo sozinho (sem repetir o que já foi entregue)
- Boleto e carnê com o botão "TOQUE AQUI PARA COPIAR O PIX": abre uma página com o código Pix para copiar com um toque, o QR Code e o link do boleto
- Lembretes de vencimento levam o link do Pix copia e cola
- Compensação de pagamento: quando o comprador pagou o boleto de outro mês, o pagamento passa para a parcela certa, a outra reabre, o boleto antigo é cancelado no Asaas e um novo é emitido

### Melhorias
- Contrato › Parcelas: o recibo mostra se o comprador foi avisado no WhatsApp; o reenvio manda a confirmação completa com o recibo

## 1.127.0 — 2026-11-07
tipo: minor
obrigatoria: nao
titulo: Talão de recibo para imprimir, no mesmo padrão do talão de contrato
publico: equipe

### Novo
- Talonários: talão de recibo — uma folha por número, com 2 vias e linha de corte (1ª via para quem pagou, 2ª via volta ao escritório na prestação de contas)
- Campos: quem pagou, CPF, WhatsApp, valor em número e por extenso, a que se refere (sinal, parcela, intermediação, taxa de cessão), contrato/talão, chácara, forma de pagamento, data e assinatura de quem recebeu
- Recebido em nome da promitente vendedora; rodapé com Romatec Consultoria Total · CRECI J-1234
- Mesmo fluxo do contrato: escolha o corretor e a quantidade, os números seguem a sequência própria dos recibos, ficam no nome do corretor e sai um PDF por recibo; visualizar dentro do sistema e baixar de novo pelo bloco

## 1.126.0 — 2026-11-07
tipo: minor
obrigatoria: nao
titulo: Termos aditivos em lote: registro do loteamento e liberação para transferência
publico: equipe

### Novo
- Contratos › Aditivos em lote: quando sair o registro do loteamento ou a liberação para transferência, o administrador preenche os dados uma vez e o sistema gera um Termo Aditivo para cada contrato assinado do empreendimento
- Registro: número do registro, data, cartório, matrícula do empreendimento e as matrículas das chácaras; opcionalmente grava tudo no cadastro do empreendimento, e os contratos novos, o modelo e o talão já saem com o registro
- Liberação: data e fundamento (ex.: termo de aceite das obras), cessão de direitos com anuência e escritura definitiva após a quitação
- Cada comprador recebe o link no WhatsApp e assina com o código de confirmação, como na renegociação; o termo assinado fica no contrato, com o manifesto de evidências
- Andamento por empreendimento: quantos assinaram, quantos aguardam e quem está sem WhatsApp
- Gerar pede a senha do administrador; a secretária acompanha e reenvia o link

## 1.125.1 — 2026-11-07
tipo: patch
obrigatoria: nao
titulo: Talão: visualizar dentro do sistema e tela mais clara
publico: equipe

### Melhorias
- "Visualizar modelo" abre o talão dentro do sistema, em tela cheia: rolar as páginas, zoom (− e +), baixar, imprimir e botão Voltar — sem abrir outra aba nem tela branca (no iPhone aparecem todas as páginas)
- Em cada bloco, "Visualizar nº 000011" mostra o talão de um corretor antes de baixar
- Tela de Talonários em dois passos (1. veja o modelo · 2. gere os talões do corretor), arrumada para o celular
- A capa do talão mostra a data em que foi gerado e a versão do contrato: o talão sempre sai do contrato matriz atual (cláusulas, registro e licença do empreendimento)

## 1.125.0 — 2026-11-07
tipo: minor
obrigatoria: nao
titulo: Talões numerados por corretor, com capa, sumário e checklist de anexos
publico: equipe

### Novo
- Talonários › Imprimir talões para um corretor: escolha o corretor e a quantidade; o sistema pega os próximos números da sequência (ex.: 000011 a 000020), registra o bloco no nome dele para a prestação de contas e baixa um PDF separado por talão
- O talão ganhou capa (número, comprador, chácara, corretor e data) e sumário com as páginas de cada parte
- Último item: anexação de documentos com checklist — documentos do comprador e do cônjuge, carteira do CRECI do corretor com validade vigente (ou certidão de regularidade + RG/CNH), comprovante do sinal e conferência do escritório — e folha com os espaços para grampear as cópias
- O contrato de intermediação continua no talão, preenchido pelo corretor e assinado pelo corretor e pelo comprador
- Em cada bloco, "Baixar de novo os talões" (um PDF por talão)

## 1.124.0 — 2026-11-07
tipo: minor
obrigatoria: nao
titulo: Talão de contrato para imprimir (contrato completo em branco)
publico: equipe

### Novo
- Talonários: talão de contrato em PDF para usar sem sistema (falta de energia ou de internet) — ficha cadastral do comprador e do cônjuge, quadro de condições de pagamento, o contrato completo com todas as cláusulas (o mesmo modelo do sistema) e os campos em branco para o cliente, a chácara, as condições, o corretor intermediador e o percentual da intermediação
- Junto: Anexo III (Estatuto da Associação), Anexo IV (Diretrizes de Uso) e o Contrato de Intermediação, com campos para as assinaturas e as testemunhas
- "Modelo em branco" no topo da tela; em cada bloco de contratos, "Imprimir talão numerado" (até 10 folhas por arquivo), com o número da folha no topo de todas as páginas
- Dados do empreendimento, da vendedora, do registro e da licença já saem preenchidos; rodapé com Romatec Consultoria Total · CRECI J-1234

## 1.123.0 — 2026-11-07
tipo: minor
obrigatoria: nao
titulo: Emissão automática dos boletos no Asaas ao assinar o contrato
publico: equipe

### Novo
- Financeiro › Cobrança automática › Emissão automática no Asaas: quando todos assinam o contrato, o carnê 1 (entrada e primeiras parcelas) sai no Asaas com boleto e Pix, sem ninguém clicar
- Os carnês seguintes saem sozinhos 45 dias antes da primeira parcela de cada um vencer
- Travas: só com o Asaas configurado e o cadastro do comprador completo (CPF, endereço e telefone); parcela já vencida nunca é emitida sozinha; o que travar aparece no sino do escritório, e o botão "Emitir no Asaas" continua
- No contrato, aba Financeiro: "Entrada paga no ato da assinatura" (dinheiro, Pix direto ou maquininha) — a entrada não vira boleto; depois é só registrar o pagamento manual para sair o recibo
- Prévia do que sairia hoje, contrato por contrato, com o que falta no cadastro
- Começa desligada: só o administrador liga

### Correções
- A cobrança automática no WhatsApp agora só lembra de parcela já emitida no Asaas, sempre com o link do boleto/Pix (antes podia lembrar de parcela sem boleto)

## 1.122.0 — 2026-11-07
tipo: minor
obrigatoria: nao
titulo: Busca no R da barra de baixo (celular)
publico: equipe

### Melhorias
- No celular, a busca agora é o R grande do meio da barra de baixo (com o selo da lupa): toque e abre um balão grande e translúcido, perto do polegar, para digitar nome, telefone, chácara ou contrato
- O balão sobe junto com o teclado, para a caixa de busca nunca ficar escondida
- A Área do corretor (novo lead, novo cliente, agendar visita) continua a um toque, logo no balão
- A lupa pequena do topo saiu do celular; no computador e no tablet a busca segue no menu e no Ctrl+K

## 1.121.0 — 2026-11-07
tipo: minor
obrigatoria: nao
titulo: Vista de satélite em todos os mapas
publico: todos

### Novo
- Botão "Satélite" em todos os mapas: mapa 3D (junto com Plano, Alto relevo e Vista de cima), planta do Bom Jardims no site e mapa dos empreendimentos no sistema
- A foto de satélite fica por baixo das chácaras, que ficam translúcidas nas cores da situação; dá para combinar com o Alto relevo no mapa 3D
- A escolha fica salva no aparelho: quem ligou o satélite vê assim nos outros mapas

## 1.120.2 — 2026-11-07
tipo: patch
obrigatoria: nao
titulo: Robô de vendas volta a mandar a proposta de financiamento dos 7 bancos
publico: admin

### Correções
- As respostas do robô (nome, renda, financiamento ativo, FGTS e entrada) ficavam gravadas em campos errados: a renda aparecia como "prazo" no CRM e a proposta dos bancos nunca saía. Agora cada resposta vai para o campo da pergunta feita
- Valores como "R$ 350 mil" e "R$ 80 mil" eram lidos como 350 e 80: a simulação dos bancos e as sugestões de imóveis agora usam o valor certo
- Imóveis sugeridos na proposta vêm da carteira do CRM (imóveis disponíveis), não de uma lista antiga
- Quando nenhum banco aprova no valor pedido, a mensagem mostra até quanto a renda comporta, em vez de falar em regularizar CPF
- Toda proposta sai com Romatec Consultoria Total · CRECI J-1234 e o CRECI/MA F-4.705 do corretor responsável
- A última resposta do robô podia levar mais de 20 segundos e falhar no cálculo da nota do lead; corrigido

## 1.120.1 — 2026-11-07
tipo: patch
obrigatoria: nao
titulo: Correções internas e do robô de vendas antigo
publico: admin

### Correções
- Robô de vendas: "Não quero", "Não tenho interesse" e "Obrigado, não" eram entendidos como interesse; agora encerram a conversa educadamente
- Robô de vendas: renda escrita com ponto ("R$ 3.500") deixava de contar na classificação do lead
- Quem recusa ou pede para parar antes de ter cadastro agora fica bloqueado de verdade (não volta a ser abordado)
- Gerar descrição do imóvel: usa tipo, áreas, quartos, banheiros e vagas, e corrige a palavra "urgência" que saía embaralhada
- Tela da Zaira: removido o indicador "Autonomia —%", que nunca tinha valor
- Base técnica: zerados os 63 erros de tipagem e os 22 testes automáticos que falhavam (todas as 1054 verificações passam)

## 1.120.0 — 2026-11-07
tipo: minor
obrigatoria: nao
titulo: Lançamento: mapa de vendas ao vivo na TV e recepção por QR code
publico: equipe

### Novo
- Mapa de vendas ao vivo para a TV do evento (/bom-jardims/ao-vivo): as chácaras mudam de cor poucos segundos depois da reserva, aparece o aviso "Chácara B13 acabou de ser reservada!", os contadores de disponíveis, reservadas e vendidas e um QR para o cliente escolher a chácara pelo celular. Rodapé com Romatec Consultoria Total · CRECI J-1234
- Quem confirma presença no convite recebe o QR de entrada na própria página do convite
- Convites › Recepção: lê o QR pela câmera do celular, registra a entrada pelo nome e cadastra na hora quem chegou sem convite; mostra quantos já chegaram
- Quem confirma presença ou chega a um evento de empreendimento vira lead para os corretores (origem "Evento / lançamento"), sem mensagem automática

## 1.119.0 — 2026-11-07
tipo: minor
obrigatoria: nao
titulo: Cobrança automática das parcelas no WhatsApp
publico: equipe

### Novo
- Financeiro › Cobrança automática: o comprador recebe no WhatsApp o aviso da parcela 3 dias antes, no dia do vencimento, com 3 dias de atraso e com 10 dias de atraso (último aviso; depois o escritório assume)
- Cada aviso leva o link de pagamento (Pix ou boleto), o Pix copia e cola (antes e no dia), o carnê digital e a assinatura Romatec Consultoria Total · CRECI J-1234
- Só contratos assinados ou ativos e parcelas em aberto; cada parcela recebe cada aviso uma única vez; envios só entre 9h e 19h
- Tela com a prévia dos avisos de hoje (dá para ler cada mensagem antes), botão Enviar agora, alerta de comprador sem telefone e histórico dos envios
- Começa desligada: revise a prévia e ligue quando quiser

## 1.118.0 — 2026-11-07
tipo: minor
obrigatoria: nao
titulo: Resumo da semana no WhatsApp do administrador
publico: admin

### Novo
- Toda segunda, a partir das 8h, chega no WhatsApp do administrador o resumo da semana anterior: leads novos e de onde vieram, leads esperando corretor, visitas, contratos novos e chácaras, reservas, cancelamentos, valor recebido, parcelas em atraso, parcelas vencendo nos próximos 7 dias, corretores usando e parados, quem mais divulgou e licenças vencendo ou bloqueadas
- Configurações › Resumo da semana: ligar ou desligar, ver a prévia da mensagem e enviar agora
- Sai uma vez por semana, mesmo que o servidor reinicie

## 1.117.0 — 2026-11-06
tipo: minor
obrigatoria: nao
titulo: Ficha completa do cliente: tudo de uma pessoa numa tela
publico: usuarios

### Novo
- Ficha do cliente com resumo (contratos, recebido, em aberto, vencido com os dias de atraso e a próxima parcela), contato e origem, linha do tempo, contratos com as parcelas, visitas, documentos e as últimas mensagens da conversa
- Linha do tempo única: quando chegou como lead, encaminhamentos, visitas, contrato, cada pagamento e a última mensagem, do mais recente para o mais antigo; um toque abre o contrato ou o lead
- Junta o que é da mesma pessoa mesmo sem ligação formal: o lead e o comprador do contrato se encontram pelo telefone
- Abre pela busca (lead ou comprador), pelo botão "Ficha completa" no lead e "Ficha do cliente" no contrato; atalhos para WhatsApp e ligar
- Corretor abre a ficha dos clientes dele (com o CPF mascarado e só os contratos dele); o escritório vê tudo

## 1.116.0 — 2026-11-06
tipo: minor
obrigatoria: nao
titulo: Busca única: ache qualquer coisa no CRM em uma caixa só
publico: usuarios

### Novo
- Lupa no topo (celular) e "Buscar no CRM" no menu (computador); no computador também abre com Ctrl+K ou a tecla /
- Digite nome, telefone, CPF, código da chácara (B13), número do contrato ou CRECI: aparecem juntos leads, compradores, contratos, chácaras, imóveis, equipe, materiais e as telas do sistema
- Um toque (ou Enter) abre direto: o lead, o contrato, a chácara já marcada no mapa, o imóvel
- Cada pessoa só vê o que já pode ver: o corretor acha os leads e contratos dele e os empreendimentos habilitados; equipe e compradores só para o escritório; CPF aparece mascarado na lista
- Busca sem acento e sem maiúscula ("jose" acha "José"); telefone e CPF com ou sem pontuação; as últimas buscas ficam guardadas no aparelho

## 1.115.1 — 2026-11-06
tipo: patch
obrigatoria: nao
titulo: CRECI de pessoa física com F e CRECI J mais visível
publico: usuarios

### Melhorias
- CRECI de pessoa física agora sai com o F, para diferenciar do CRECI jurídico da imobiliária (J): corretores ficam "CRECI/MA F-4.705"; a Romatec segue "CRECI J-1234"
- Vale para tudo: faixa e cartão final das mídias, texto do WhatsApp, contratos (corretor, parceiro e intermediador), carteirinhas, credenciamento, mensagens do robô, ranking, páginas do Bom Jardims e anúncios
- A linha "Romatec Consultoria Total · CRECI J-1234" ficou um pouco maior nas fotos, vídeos, PDFs e folders, mais fácil de ler

## 1.115.0 — 2026-11-06
tipo: minor
obrigatoria: nao
titulo: CRECI J-1234 da Romatec em toda publicidade, contratos e documentos
publico: usuarios

### Novo
- Toda peça baixada ou enviada em Materiais (foto, vídeo e PDF) sai com "Romatec Consultoria Total · CRECI J-1234" na faixa do corretor e no cartão final do vídeo, junto com o CRECI dele
- O texto que acompanha o material, a assinatura do WhatsApp e o carimbo do corretor levam a mesma linha
- Contratos (promessa de compra e venda e comissão): a gestora sai qualificada com o CRECI/MA J-1234; o contrato definitivo deixa de ficar travado por falta desse dado
- Documentos oficiais (carnê, boleto, recibo, declaração de quitação, tabelas, credenciamento, documentos do cliente), rodapés do site do Bom Jardims, oferta, agendamento, pagamento e anúncios dos portais imobiliários com o CRECI J-1234

## 1.114.0 — 2026-11-06
tipo: minor
obrigatoria: nao
titulo: Prorrogar, desbloquear e dar cortesia só com a senha do administrador
publico: equipe

### Novo
- Controle de acessos › Prorrogar / Desbloquear: nova data de vencimento, com pagamento (valor) ou cortesia, desbloqueando quem estiver bloqueado
- A secretária faz o pedido e recebe um código; o administrador recebe o aviso no sininho e no celular e autoriza com a senha dele (no aparelho dele ou digitando no aparelho da secretária)
- Só a senha do administrador libera: senha errada não muda nada, 5 erros cancelam o pedido, e o pedido vale por 48 horas
- Quadro "Pedidos de prorrogação" com os pedidos aguardando e os decididos na semana; o administrador pode recusar, a secretária pode cancelar o pedido dela
- Tudo fica no histórico da pessoa: quem pediu, quem autorizou, a data e o motivo

### Mudanças
- O antigo "Liberar licença" direto saiu: liberar agora sempre passa pela senha do administrador. Bloquear e ativar/desativar o login continuam com a secretária

## 1.113.0 — 2026-11-06
tipo: minor
obrigatoria: nao
titulo: Controle de acessos: uso dos materiais e contador das licenças
publico: equipe

### Novo
- Controle de acessos mostra quanto cada corretor usou os materiais do empreendimento nos últimos 30 dias: fotos, vídeos, PDFs e textos baixados, enviados ou copiados
- Só estatística: o sistema conta o uso, mas não guarda para quem o material foi enviado nem o conteúdo das conversas
- Quadro "Materiais usados" com o total da equipe e quantos corretores usaram; filtro "Usaram / Não usaram" e ordem por "Mais materiais" ou "Último uso"
- Contador das licenças: quantos estão pagos, em cortesia, em teste, atrasados, bloqueados, vencidos e sem licença; um toque filtra a lista

## 1.112.0 — 2026-11-06
tipo: minor
obrigatoria: nao
titulo: Controle de acessos dos corretores para o escritório
publico: equipe

### Novo
- Administração › Controle de acessos (administrador e secretária): cada corretor e empreendedor com login ativo ou desativado, situação do pagamento (pago, cortesia, em teste, atrasado, bloqueado, sem licença), uso do sistema (usando, pouco uso, parado, nunca entrou), último uso, entradas nos últimos 30 dias e último pagamento
- Números do topo (ativos, usando, parados, pagos, em teste, pendentes) filtram a lista com um toque; busca por nome, CRECI ou telefone
- Ações com motivo registrado: ativar ou desativar o login, liberar a licença até uma data (quem não tem licença ganha uma cortesia), bloquear a licença e desconectar de todos os aparelhos
- Histórico de cada pessoa: entradas no sistema, liberações e bloqueios, com quem fez e o motivo

## 1.111.0 — 2026-11-06
tipo: minor
obrigatoria: nao
titulo: Carrossel das fotos em Materiais: para cima baixa, para baixo envia no WhatsApp
publico: usuarios

### Novo
- Toque numa foto de Materiais e ela abre em tela cheia, num carrossel com todas as fotos do empreendimento
- Arraste para cima: baixa a foto na galeria, já com o seu carimbo (no iPhone, toque em "Salvar imagem")
- Arraste para baixo: envia pelo WhatsApp, com a foto carimbada e o texto com o seu link
- Arraste para o lado: próxima ou anterior. Também tem os botões Baixar e Enviar no WhatsApp e a escolha do formato (Feed, Stories, Quadrado, WhatsApp leve)

## 1.110.3 — 2026-11-06
tipo: patch
obrigatoria: nao
titulo: Telas ajustadas para o celular
publico: usuarios

### Correções
- Menu lateral no celular: o seu nome, as notificações e o botão Sair aparecem inteiros, acima da barra de baixo
- iPhone com o app instalado: o conteúdo não passa mais por trás do relógio e da bateria, e a barra de gestos não cobre os botões
- Telas que passavam da largura do celular: botões do topo de Leads e do Painel quebram linha, números de Campanhas e Leads se ajustam à tela, topo do portal do empreendedor mais enxuto, abas do imóvel com rolagem
- Tabelas largas rolam para o lado dentro do quadro, sem cortar a tela

## 1.110.2 — 2026-11-06
tipo: patch
obrigatoria: nao
titulo: Sem tela de erro quando sai versão nova
publico: equipe

### Correções
- Quem estava com o sistema aberto na hora da atualização via "Failed to fetch dynamically imported module" ao trocar de tela; agora o sistema recarrega sozinho e já abre a versão nova
- Tela de erro em português, com o botão Recarregar

## 1.110.1 — 2026-11-06
tipo: patch
obrigatoria: nao
titulo: Selo Romatec CRM no player de vídeo
publico: equipe

### Correções
- O player de vídeo de Materiais passa a mostrar o selo oficial Romatec CRM no canto, no lugar da assinatura dourada

## 1.110.0 — 2026-11-06
tipo: minor
obrigatoria: nao
titulo: Player de vídeo da Romatec em Materiais
publico: usuarios

### Novo
- Player próprio da Romatec CRM para os vídeos de Materiais e do portal do empreendedor: logo no canto, play e pausa, voltar e avançar 10 segundos, barra de tempo, volume e tela cheia, nas cores do sistema
- No computador também funciona pelo teclado: espaço toca e pausa, setas voltam e avançam
- Aviso em Materiais e no sininho mostrando que dá para assistir aos vídeos sem baixar: toque em Assistir no vídeo

## 1.109.0 — 2026-11-06
tipo: minor
obrigatoria: nao
titulo: Assista aos vídeos dos Materiais sem baixar
publico: usuarios

### Novo
- Vídeos da galeria de Materiais e do portal do empreendedor agora têm botão de play: o vídeo abre numa janela dentro do sistema, com tela cheia, volume e avanço, sem precisar baixar
- Assista antes de enviar e, quando quiser, use Baixar ou Enviar: o arquivo continua saindo com o seu carimbo e o seu cartão final
- Leve no celular: o vídeo só carrega quando você aperta o play e vem em qualidade ajustada à sua conexão

## 1.108.0 — 2026-11-06
tipo: minor
obrigatoria: nao
titulo: Materiais organizados: os mais recentes aparecem primeiro
publico: equipe

### Novo
- Botão "Organizar" em Materiais: mais recentes primeiro (padrão), mais antigos primeiro, nome (A a Z) ou tipo de peça. A escolha fica lembrada no seu aparelho
- O material que acabou de ser enviado aparece no topo, para o corretor achar logo; o portal do empreendedor também mostra os mais novos primeiro

## 1.107.2 — 2026-11-06
tipo: patch
obrigatoria: nao
titulo: Capa nos vídeos e acabamento final das telas
publico: equipe

### Melhorias
- Vídeos do Bom Jardims em Materiais e no painel do empreendedor mostram a capa oficial "Seu refúgio na natureza" antes de tocar
- Vídeos de imóveis (cadastro, landing e página pública) mostram como capa o primeiro segundo do próprio vídeo
- Cores de estado (verde, amarelo, vermelho, azul…) com nomes do CRM, mesmo visual de antes
- Textos com aspas e reticências tipográficas, cabeçalhos e barras sem efeito de vidro, rodapé com contraste certo

## 1.107.1 — 2026-11-05
tipo: patch
obrigatoria: nao
titulo: Acabamento visual do CRM, mantendo a marca e o layout
publico: equipe

### Melhorias
- Todas as cores das telas passam por tokens (client/src/styles/tokens.css), sem mudar o visual: base para unificar a paleta com a marca
- Animações só de cor, opacidade e posição (nada de largura ou "transition: all"); quem pede menos movimento no celular não vê animação
- Rótulos pequenos sem maiúsculas espaçadas; ícones de biblioteca no lugar de emoji nas telas; foco visível em todo controle e estado de pressionado nos botões
- Acessibilidade: ícones decorativos escondidos do leitor de tela, rótulo no quadro de posicionar assinaturas, vídeos carregando só o primeiro quadro

## 1.107.0 — 2026-11-05
tipo: minor
obrigatoria: nao
titulo: Avisos certos para cada perfil: sistema para o escritório, empreendimento para a equipe de vendas
publico: equipe

### Novo
- Atualização do sistema (sininho, push e "Novidades da versão") vai só para administrador e secretária; corretor e empreendedor só recebem quando muda uma ferramenta que eles usam
- Novidades do empreendimento para corretores (com o empreendimento liberado), empreendedor e escritório: reserva, venda, chácara liberada/cancelada (como já era) e agora também material novo em Materiais, termo aditivo assinado e mudança nos planos de pagamento
- Publicar atualização: escolha do público (só escritório, + corretores, + empreendedores, todos)

## 1.106.1 — 2026-11-05
tipo: patch
obrigatoria: nao
titulo: Caixa de entrada com a conversa completa do WhatsApp

### Correções
- A Caixa de entrada mostrava só os lembretes automáticos: as mensagens dos clientes e as respostas do robô não ficavam no histórico (só as do caminho da IA). Agora toda mensagem do cliente, toda resposta do robô e o que a equipe manda pelo celular da Romatec entram na conversa, sem repetir
- Vale daqui para frente: as conversas de antes desta versão continuam só com o que já estava gravado

## 1.106.0 — 2026-11-05
tipo: minor
obrigatoria: nao
publico: corretor
titulo: Robô encaminha na hora quem escolhe chácara; confirmação de lead em 1 toque

### Novo
- Robô do WhatsApp: quem escolhe "4 · Chácara" (ou escreve chácara/sítio) vai NA HORA para o sistema como lead do Bom Jardims, com aviso ao escritório/corretor — em modo manual cai em Distribuição › Não encaminhados. O cliente recebe que um corretor vai chamar agora
- Aviso de lead encaminhado: "✅ Confirmar que recebi (1 toque)" confirma sem precisar entrar no CRM; tocar em "Atender no WhatsApp" também confirma
- Distribuição › Relatório: botão "Atualizar" e atualização sozinha a cada 20 segundos

### Correções
- Robô parava depois da pergunta do tipo de imóvel: repetia a mesma pergunta (barrada pelo antirrepetição) e as seguintes ficavam uma atrasada

## 1.105.6 — 2026-11-05
tipo: patch
obrigatoria: nao
titulo: Tirar o escritório de responsável dos leads não encaminhados

### Novo
- Leads › Distribuição › Não encaminhados: botão "Tirar o escritório de todos" — os leads que estavam no nome do administrador ficam "sem responsável", aguardando o encaminhamento ao corretor de plantão (lead que já é de corretor não muda)

## 1.105.5 — 2026-11-05
tipo: patch
obrigatoria: nao
titulo: Correção do pagamento em dobro acha o lançamento manual e deixa uma nota só

### Correções
- "Corrigir pagamento em dobro" não achava o lançamento à mão quando a observação já citava o Pix do MP. Agora acha, mantém a fatura do Pix (competência certa), cancela o lançamento em dobro com a NFS-e pendente dele, volta o vencimento um ciclo e manda a ressalva
- A ligação automática Pix × lançamento à mão usa a mesma regra
- O caso da Lidiany é corrigido sozinho 1 minuto depois de subir: vencimento 05/12/2026, uma NFS-e (competência 11/2026) e a mensagem de correção

## 1.105.4 — 2026-11-05
tipo: patch
obrigatoria: nao
titulo: Correção do pagamento somado em dobro (Lidiany) e ressalva ao assinante

### Correções
- O Pix que já tinha sido registrado à mão foi somado como pagamento novo (vencimento 05/01/2027 em vez de 05/12/2026): a data do lançamento manual vinha ilegível do banco e a ligação falhava. Agora a data é lida em qualquer formato e, na dúvida, o sistema liga ao lançamento em vez de somar outro mês
- O caso da Lidiany é corrigido sozinho ao subir: vencimento volta para 05/12/2026, a fatura em dobro é cancelada (com a NFS-e pendente dela) e ela recebe a mensagem de correção

### Novo
- Admin › SaaS › Mercado Pago: "Corrigir pagamento em dobro" pelo número da operação, para qualquer caso igual

## 1.105.3 — 2026-11-05
tipo: patch
obrigatoria: nao
titulo: Conferir pagamento: aviso quando o número usado é o código com letras

### Correções
- "Conferir este pagamento" explica que vale o número só com algarismos (no PDF: "Número da transação do Mercado Pago"; no Pix: o que vem depois de "mpqrinter"), e não o código com letras do app do Mercado Pago

## 1.105.2 — 2026-11-05
tipo: patch
obrigatoria: nao
titulo: Conferir um pagamento pelo número do comprovante

### Novo
- Admin › SaaS › Mercado Pago: campo "Nº da operação do Mercado Pago" + "Conferir este pagamento". Busca o pagamento no MP, aplica na assinatura certa (ou liga ao lançamento manual, sem somar outro mês) e manda a confirmação ao assinante

## 1.105.1 — 2026-11-05
tipo: patch
obrigatoria: nao
titulo: Pagamento pela tela de assinatura do Mercado Pago também compensa sozinho

### Correções
- Quem assinava pela tela do Mercado Pago (cartão, saldo ou Pix pela página do MP) só tinha o pagamento reconhecido pelo aviso do webhook; sem ele, o dinheiro caía na conta e a assinatura ficava parada. A conferência automática e o botão "Conferir pagamentos agora" agora procuram também esses pagamentos
- Se o escritório já registrou esse pagamento à mão, o sistema liga os dois, não soma outro mês e manda a confirmação ao assinante se ele ainda não tinha recebido

## 1.105.0 — 2026-11-05
tipo: minor
obrigatoria: nao
titulo: Distribuição de todos os leads, modo manual, exclusão de vez e confirmação de pagamento

### Novo
- Leads › Distribuição abre em "Não encaminhados": todo lead ativo, quente, morno ou frio, que ainda não foi para um corretor (antes só apareciam os "sem responsável", e os que estavam com o escritório ficavam de fora). Mostra a temperatura e quantos faltam
- Chave Distribuição AUTOMÁTICA × MANUAL: no manual a roleta para e todo lead novo espera a secretária ou o escritório encaminhar; no automático a roleta segue como antes
- Pagamento recebido (Pix, boleto, cartão ou lançado pelo escritório): o assinante recebe no WhatsApp a confirmação do valor e um agradecimento, e o escritório recebe o aviso

### Melhorias
- Descartar um lead (administrador e secretária) agora exclui de vez: some de todas as telas, inclusive de "Descartados". Lead com contrato ou chácara fica descartado
- Descartados › "Excluir todos de vez" (administrador, com a senha) limpa os que já estavam lá

## 1.104.4 — 2026-11-05
tipo: patch
obrigatoria: nao
titulo: Simulação do webhook do Mercado Pago não fica pendente

### Correções
- Aviso de um recurso que não existe no Mercado Pago (como o "Simular notificação" do painel, id 123456) é encerrado na hora, sem 10 novas tentativas nem "pendente" na lista

## 1.104.3 — 2026-11-05
tipo: patch
obrigatoria: nao
titulo: Pix pago sempre compensa na assinatura

### Correções
- Gerar o Pix de novo apagava o pagamento anterior da fatura: quem pagava o QR antigo tinha o dinheiro na conta, mas o sistema conferia só o QR novo e não liberava. Agora, enquanto o Pix vale, sai o MESMO QR; se precisar de outro, o antigo é cancelado no Mercado Pago
- A conferência automática (a cada 10 min) e o botão "Conferir pagamentos agora" procuram no Mercado Pago qualquer pagamento aprovado da fatura, não só o último QR
- Pix aprovado que o escritório já registrou à mão (mesmo valor, lançado depois): o sistema liga os dois e não soma outro mês

### Avisos
- Confira no Mercado Pago (Suas integrações › Webhooks) se a URL do CRM está no "Modo produtivo": sem ela a confirmação depende da conferência de 10 em 10 minutos

## 1.104.2 — 2026-11-05
tipo: patch
obrigatoria: nao
publico: usuarios
titulo: Dois reels novos do Bom Jardims em Materiais

### Novo
- Materiais › Bom Jardims: "Obras avançando e lançamento 14/11" e "Área plana, alta e ventilada (topografia e natureza)", com imagens reais de 05/11
- No download do corretor sai o WhatsApp do escritório e o cartão final da Romatec; entra o carimbo de cada um

## 1.104.1 — 2026-11-05
tipo: patch
obrigatoria: nao
titulo: Assinatura: aviso claro quando o Mercado Pago recusa a credencial

### Correções
- Assinar plano: em vez de "Mercado Pago recusou (401): Unauthorized use of live credentials", o corretor vê que o pagamento online está em ajuste, que o acesso não é cortado por isso e que pode falar com a Romatec; o motivo técnico (modo teste, credencial de produção não ativada ou token recusado) aparece para o escritório e fica no log

## 1.104.0 — 2026-11-05
tipo: minor
obrigatoria: nao
publico: corretor
titulo: Cadastro pelo WhatsApp: autorização pelo plano, link direto e excluir rascunho

### Novo
- A autorização do WhatsApp não tem mais os 30 dias fixos: administrador e secretária ficam sem prazo; o corretor acompanha o próprio plano (teste ou assinatura) e renova sozinho quando o plano renova
- Plano vencido ou bloqueado: o agente avisa no WhatsApp e manda o link para renovar o plano; o rascunho fica salvo
- Excluir rascunho (lixeira na lista e no detalhe): tira o rascunho e as fotos dele da lista; o imóvel já cadastrado continua em Imóveis
- Excluir o imóvel em Imóveis tira da lista o rascunho que o gerou

### Melhorias
- "Imóvel cadastrado!" no WhatsApp abre direto o imóvel em Imóveis (não mais a lista)
- Sai o botão "Renovar por 30 dias"

## 1.103.6 — 2026-11-05
tipo: patch
obrigatoria: nao
publico: corretor
titulo: Cadastro pelo WhatsApp entende o tipo do imóvel do jeito que você fala

### Correções
- O tipo agora é reconhecido por variações: "casa térrea", "sobrado", "residência", "apto", "cobertura", "sítio", "loja/ponto comercial", "barracão"… (antes só a palavra exata, e ficava "Falta: Tipo")
- CONCLUIR com pendência mostra primeiro e só o que falta (o resumo completo vem na revisão)

## 1.103.5 — 2026-11-05
tipo: patch
obrigatoria: nao
publico: corretor
titulo: Aviso claro quando a transcrição de áudio está sem créditos

### Correções
- Cadastro pelo WhatsApp: quando a OpenAI recusa o áudio por falta de créditos ou limite, o corretor recebe o motivo e o pedido para mandar por texto, em vez de "não consegui entender"

### Avisos
- A transcrição de áudio usa a conta da OpenAI (OPENAI_API_KEY). Sem créditos em platform.openai.com › Billing, áudios não são transcritos (texto e fotos funcionam normalmente)

## 1.103.4 — 2026-11-05
tipo: patch
obrigatoria: nao
publico: corretor
titulo: Áudio do WhatsApp transcrito no cadastro de imóveis

### Correções
- Cadastro pelo WhatsApp: o áudio respondia "Não consegui entender o áudio" porque o formato do WhatsApp (ogg/opus) não era reconhecido e o arquivo ia sem extensão válida para a transcrição; agora é reconhecido (vale também para o bot de leads)
- Mandar "1" e depois "cadastrar imóvel" não abre mais um segundo rascunho vazio

## 1.103.3 — 2026-11-05
tipo: patch
obrigatoria: nao
publico: corretor
titulo: Vínculo do WhatsApp sem "código inválido" repetido

### Correções
- Cadastro pelo WhatsApp: quem já está vinculado e manda o código de novo recebe "já está vinculado" e o menu, em vez de "código inválido"
- A mensagem de código inválido agora explica que só vale o último código gerado, por 10 minutos

## 1.103.2 — 2026-11-05
tipo: patch
obrigatoria: nao
publico: corretor
titulo: Atalho do cadastro pelo WhatsApp na tela de Imóveis

### Melhorias
- Imóveis: novo botão "Pelo WhatsApp" ao lado de "Novo Imóvel" (administrador, secretária e corretor) leva direto ao vínculo e aos rascunhos
- No celular, os botões do topo de Imóveis quebram de linha em vez de ficarem cortados

## 1.103.1 — 2026-11-05
tipo: patch
obrigatoria: nao
titulo: Publicação do cadastro de imóveis pelo WhatsApp

### Correções
- A publicação da 1.103.0 falhou no servidor de build (instabilidade de rede ao baixar pacotes); a montagem agora tenta de novo sozinha antes de desistir

## 1.103.0 — 2026-11-05
tipo: minor
obrigatoria: nao
publico: corretor
titulo: Cadastro de imóveis pelo WhatsApp com IA

### Novo
- Imóveis › Cadastro pelo WhatsApp (administrador, secretária e corretor): vincule o seu WhatsApp uma vez e cadastre imóveis conversando com o WhatsApp da Romatec, o mesmo dos leads
- Mande "cadastrar imóvel": o agente manda o checklist, você envia áudio ou texto e as fotos reais, e a IA organiza tipo, finalidade, cidade, bairro, preço, áreas e características, perguntando só o que faltar ou estiver contraditório
- Responda CONCLUIR: chega a revisão com os dados e o link da galeria; confirme e o imóvel é cadastrado em Imóveis com código IMV, galeria (capa primeiro), especificações e campanha pausada, como interno (não é publicado)
- Na tela do CRM: corrigir campos, escolher a capa, tirar fotos, trocar o responsável (escritório) e confirmar

### Avisos
- Empreendedor não usa esta função
- Sair do CRM, trocar a senha ou "sair de todos os aparelhos" desligam a autorização do WhatsApp; renove com 1 toque na tela (o rascunho fica salvo)
- Precisa de ANTHROPIC_API_KEY ou OPENAI_API_KEY no Railway para a organização por IA, e OPENAI_API_KEY para transcrever áudio

## 1.102.1 — 2026-11-04
tipo: patch
obrigatoria: nao
publico: usuarios
titulo: Enviar a ficha de credenciamento pelo celular

### Correções
- Ficha de credenciamento › Enviar pelo WhatsApp: no iPhone aparecia "The request is not allowed by the user agent…" porque o PDF demora a ficar pronto e o celular nega o compartilhamento; agora a ficha fica pronta e aparece o botão "Enviar agora" (um toque abre o WhatsApp)
- Em navegador que não compartilha arquivo (ex.: o navegador interno do Instagram ou computador), o PDF é baixado e o WhatsApp abre com o texto e o link de verificação para anexar
- Painel do empreendedor: o mesmo ajuste ao enviar as artes

## 1.102.0 — 2026-11-04
tipo: minor
obrigatoria: nao
publico: todos
titulo: Alterar senha e sair de todos os aparelhos

### Novo
- Meu cadastro › Senha e acesso (para todos): alterar a senha informando a atual; por padrão já desconecta os outros celulares e computadores e você continua logado no aparelho em que está
- Botão "Sair de todos os outros aparelhos": derruba na hora qualquer outro lugar logado na sua conta (celular perdido, senha emprestada, computador de outra pessoa)
- Equipe (administrador): botão "Desconectar aparelhos" em cada pessoa

### Melhorias
- "Redefinir senha" da Equipe e a senha provisória nova do Recrutamento agora também desconectam todos os aparelhos que estavam com a senha antiga

## 1.101.2 — 2026-11-04
tipo: patch
obrigatoria: nao
titulo: Recrutamento nunca vira lead

### Correções
- Candidato do Recrutamento (convidado como corretor, secretária, empreendedor ou administrador) não vira lead nem recebe as mensagens do robô de captação quando responde o convite, mesmo antes de virar usuário do sistema
- A regra vale para todas as entradas de lead (WhatsApp, formulários, Instagram, anúncios) e para o follow-up automático, que deixa de mandar mensagem para número da equipe ou do recrutamento

### Avisos
- Leads criados por engano antes desta correção aparecem na lista "Leads da equipe" (tela Leads, administrador) para apagar

## 1.101.1 — 2026-11-04
tipo: patch
obrigatoria: nao
titulo: Reenviar o aviso de lead para quem não confirmou

### Melhorias
- Relatório de distribuição: botão "Reenviar aviso aos sem confirmação" (todos de uma vez) e "Reenviar" em cada linha aguardando; o corretor recebe de novo o aviso no sistema e no WhatsApp com o link de confirmar
- Distribuir: encaminhar um lead para o mesmo corretor que já é o responsável agora entra no controle e pede a confirmação (para os leads encaminhados antes do registro)

## 1.101.0 — 2026-11-04
tipo: minor
obrigatoria: nao
publico: corretor
titulo: Corretor confirma o recebimento de cada lead

### Novo
- Leads › Leads recebidos: o corretor vê todos os leads encaminhados para ele e confirma o recebimento com um botão; o aviso no WhatsApp traz o link
- Na ficha do lead aparece "Lead encaminhado para você" com o botão Confirmar recebimento
- Botão "Não deu certo": o corretor informa que o cliente desistiu, não atendeu, não é qualificado ou comprou em outro lugar (com detalhe); o atendimento é finalizado e o lead vai para Perdido no funil com o motivo
- O sistema finaliza sozinho como Vendido quando a venda é lançada na chácara, o contrato é emitido para o lead ou o lead vai para Fechado no funil

### Melhorias
- Relatório de distribuição: colunas Recebimento (data da confirmação ou "aguardando") e Desfecho, total aguardando confirmação e vendidos, e por corretor quantos confirmou, venderam e perderam
- Lead repassado para outro corretor fecha o encaminhamento anterior como "Repassado"

## 1.100.0 — 2026-11-04
tipo: minor
obrigatoria: nao
titulo: Distribuição manual de leads com relatório

### Novo
- Leads › Distribuição de leads (administrador e secretária): escolha um ou vários leads (sem responsável, aguardando atendimento ou dos últimos 30 dias), o corretor e clique em Encaminhar; o corretor recebe o aviso no sistema e no WhatsApp
- Observação opcional em cada encaminhamento (vai para o relatório)
- Aba Relatório: quais leads foram encaminhados para quais corretores, por quem, quando, de quem saiu e se o lead continua com ele; filtro por período, corretor e tipo (manual ou automático), total por corretor e planilha CSV

### Melhorias
- A troca de responsável na tela do lead também entra no relatório como encaminhamento manual
- A roleta automática continua ligada e passa a registrar no relatório (tipo Automático) cada lead que entrega ou repassa

## 1.99.2 — 2026-11-04
tipo: patch
obrigatoria: nao
publico: usuarios
titulo: Prévia do carimbo antes de salvar

### Melhorias
- Materiais › Meu carimbo: prévia ao vivo da faixa (nome, CRECI, WhatsApp, Instagram, e-mail e QR do seu link), igual à que sai nas artes e vídeos; muda enquanto você digita
- No computador a prévia fica ao lado dos campos; no celular, logo abaixo

## 1.99.1 — 2026-11-04
tipo: patch
obrigatoria: nao
publico: usuarios
titulo: Texto das mídias com o seu carimbo

### Melhorias
- Materiais: o texto que vai junto com a mídia (Enviar e Copiar texto) também sai com os dados do Meu carimbo: nome, CRECI, WhatsApp, Instagram e e-mail
- Instagram e e-mail só aparecem no texto se estiverem preenchidos no carimbo

## 1.99.0 — 2026-11-04
tipo: minor
obrigatoria: nao
publico: usuarios
titulo: Meu carimbo: os dados que saem nas suas mídias

### Novo
- Materiais › Meu carimbo: cada usuário (corretor, secretária, empreendedor e administrador) define uma vez o nome, o WhatsApp, o Instagram e o e-mail que saem na faixa das imagens, vídeos e PDFs, e clica em Salvar carimbo
- Tudo o que você baixar ou enviar a partir daí sai com esses dados, sem precisar digitar de novo; o que ficar em branco não aparece

### Avisos
- O CRECI entra automático, pelo seu cadastro
- Sem carimbo salvo, as mídias continuam saindo com os dados do seu cadastro

## 1.98.0 — 2026-11-04
tipo: minor
obrigatoria: nao
publico: usuarios
titulo: Materiais só com o seu contato e no formato que você quiser

### Novo
- Materiais: escolha o formato em cada peça antes de baixar ou enviar: Feed 4:5 (1080×1350), Stories/Reels 9:16 (1080×1920), Quadrado 1:1, WhatsApp (leve) ou Original
- A peça encaixa no formato sem esticar nem cortar a arte (o fundo é a própria imagem desfocada)

### Melhorias
- O arquivo baixado sai só com o contato de quem baixa: o rodapé com o telefone, CRECI e Instagram do escritório sai da arte e do vídeo, e entram a sua faixa (nome, CRECI, WhatsApp, o seu Instagram e o QR do seu link) e, no vídeo, o seu cartão final no lugar do cartão do escritório
- Os vídeos do Bom Jardims já vêm com o contato do escritório mapeado; o escritório ajusta em cada peça ("Contato do escritório": tamanho do rodapé e do cartão final)

### Avisos
- Vídeo leva alguns segundos para montar na primeira vez (deixe a tela aberta); depois sai na hora

## 1.97.0 — 2026-11-04
tipo: minor
obrigatoria: nao
titulo: Comentou CHÁCARA no Instagram, recebe a simulação no Direct

### Novo
- Instagram: quem comenta CHÁCARA, QUERO, SIMULAÇÃO, VALOR ou INFO em qualquer post do @avalieimob recebe no Direct o link da simulação com as condições completas (e ROTA recebe o caminho até o Bom Jardims), com uma resposta curta embaixo do comentário
- A conversa aparece na Caixa de entrada e quem atende recebe o aviso; uma resposta por pessoa por post

### Avisos
- Para funcionar, o app da Meta precisa da permissão instagram_manage_comments e do campo "comments" assinado no webhook do Instagram. Para desligar: IG_COMENTARIO_AUTO=off no Railway

## 1.96.3 — 2026-11-03
tipo: patch
obrigatoria: nao
publico: usuarios
titulo: Novos vídeos da obra nos Materiais

### Melhorias
- Materiais › Bom Jardims: Reels com imagens reais da obra de 03/11 (deck saindo do papel e ruas abertas) e a nova versão do vídeo do córrego, deck e areia
- O vídeo antigo que falava em "chácaras vendidas" passa a "não divulgar"

## 1.96.2 — 2026-11-03
tipo: patch
obrigatoria: nao
titulo: Texto pronto para pedir os documentos do contrato

### Novo
- Contratos › Pedir documentos: texto pronto para o cliente com os documentos e dados do contrato (RG/CNH, CPF, comprovante de residência, certidão, estado civil e regime de bens, dados do cônjuge, forma de pagamento, dia do vencimento e dependentes para as carteirinhas). Preencha o nome e a chácara, copie ou abra direto no WhatsApp do cliente

## 1.96.1 — 2026-11-03
tipo: patch
obrigatoria: nao
publico: usuarios
titulo: Vídeos de divulgação do Bom Jardims nos Materiais

### Melhorias
- Materiais › Bom Jardims: os 13 vídeos de divulgação (Reels do lançamento, comparativo, rota, deck, obras e versões para WhatsApp) e as 3 vinhetas da logo já entram prontos para baixar e enviar
- As vinhetas ficam marcadas como "não divulgar" (são para edição); os Reels com preço não aparecem na galeria da página pública

## 1.96.0 — 2026-11-03
tipo: minor
obrigatoria: nao
titulo: Base de conhecimento da equipe

### Novo
- Menu › Base de conhecimento: artigos para consultar e treinar a equipe, com busca (sem acento) e filtro por categoria
- Já vem com 8 artigos: ficha do Bom Jardims, formas de pagamento e planos, regras de anúncio, do lead ao contrato, portal do comprador, cobrança e inadimplência, divulgação no Instagram e prospecção B2B
- O administrador cria e edita os artigos em Markdown com pré-visualização, define se é para toda a equipe ou só para o escritório e pode deixar como rascunho

## 1.95.0 — 2026-11-03
tipo: minor
obrigatoria: nao
titulo: Portal do comprador com Imposto de Renda e planilha do contador

### Novo
- Portal do comprador (carnê digital): aba "Imposto de Renda" com o demonstrativo anual dos valores pagos (pagos no ano, total até 31/12 do ano anterior e do ano), pronto para imprimir ou salvar em PDF, com a orientação para a ficha Bens e Direitos
- Portal do comprador: barra da situação das parcelas (pagas, em atraso e a vencer) com o percentual pago
- Financeiro › Extrato: planilha anual "Contador / DIMOB" com contrato, comprador, CPF/CNPJ, valor da operação, pago no ano e acumulado até 31/12

## 1.94.7 — 2026-11-02
tipo: patch
obrigatoria: nao
titulo: Cartão da Spedy mostra o ambiente também sem conexão

### Melhorias
- Quando a Spedy recusa a chave, o cartão mostra se o CRM está em sandbox ou em produção, para saber qual chave conferir

## 1.94.6 — 2026-11-02
tipo: patch
obrigatoria: nao
titulo: Cartão da Spedy mostra o erro real

### Correções
- O cartão da Spedy só mostra "conectada" quando a Spedy aceita a chave; chave de outro ambiente aparece como "sem conexão" com o motivo (403), em vez de "informe SPEDY_EMPRESA_ID"
- Sem SPEDY_EMPRESA_ID, o cartão diz se a conta tem nenhuma ou várias empresas

## 1.94.5 — 2026-11-02
tipo: patch
obrigatoria: nao
titulo: ID da empresa da Spedy na tela

### Melhorias
- O cartão da Spedy (SaaS e assinaturas › NFS-e) mostra o ID da empresa encontrado pela chave; um toque copia para colar em SPEDY_EMPRESA_ID no Railway

## 1.94.4 — 2026-11-02
tipo: patch
obrigatoria: nao
titulo: PDF e XML da NFS-e abrem direto

### Correções
- Os botões PDF e XML das notas emitidas pela Spedy agora usam o link público do painel (abre no celular e pode ser enviado ao cliente); antes apontavam para a API, que pedia a chave e não abria. Vale também para as notas já emitidas

## 1.94.3 — 2026-11-02
tipo: patch
obrigatoria: nao
titulo: NFS-e só sai com a empresa da Spedy identificada

### Correções
- Em produção, se o CRM não conseguir identificar a empresa na Spedy (SPEDY_EMPRESA_ID ou conta com uma só empresa), a emissão é recusada em vez de seguir sem conferir o ambiente da NFS-e

## 1.94.2 — 2026-11-02
tipo: patch
obrigatoria: nao
titulo: NFS-e pronta para a produção

### Melhorias
- Com a Spedy em produção, o CRM não emite se a NFS-e da empresa no painel da Spedy ainda estiver em simulação ou homologação (evita nota "de mentira" com aviso de produção)
- Notas emitidas só na simulação ganham o botão "Emitir NFS-e real" quando o CRM passa para produção

## 1.94.1 — 2026-11-02
tipo: patch
obrigatoria: nao
titulo: Endereço do tomador na NFS-e sem número repetido

### Correções
- NFS-e pela Spedy: quando o número da casa foi digitado junto com a rua ("Rua São Paulo, 161"), a nota saía como "Rua São Paulo, 161, N° 161"; agora vai "Rua São Paulo, N° 161"

## 1.94.0 — 2026-11-02
tipo: minor
obrigatoria: nao
titulo: Prospecção B2B para o AvalieImob

### Novo
- Vendas › Prospecção B2B: lista de imobiliárias, correspondentes, engenharia e topografia, construtoras, cartórios, bancos e escritórios de advocacia da região para apresentar o AvalieImob
- Importação por CSV (sem repetir empresa) e cadastro manual; o script scripts/prospeccao/overture_lugares.py gera a lista de Açailândia, Imperatriz e cidades vizinhas a partir do Overture Maps
- "Ler site": o CRM abre o site da empresa (início, contato e sobre) e completa WhatsApp, e-mail e Instagram
- "Escrever mensagem": a IA escreve a primeira mensagem com um fato da empresa (só usa o que está no site ou no campo de fato) e sempre com a saída "SAIR"
- Nada sai sem aprovação: só o administrador aprova e envia, uma vez por empresa, só para celular, com limite de 20 por dia (variável PROSPECCAO_LIMITE_DIA)
- Respostas de empresas contatadas ficam no cartão da empresa e não acionam o robô de compradores; quem responde SAIR sai da lista e recebe a confirmação

## 1.93.3 — 2026-11-01
tipo: patch
obrigatoria: nao
titulo: Webhook do WhatsApp (Z-API) protegido por token

### Correções
- O webhook da Z-API exige o token (?k=) em produção; sem a variável ZAPI_WEBHOOK_TOKEN ele fica fechado, em vez de aceitar avisos só pelo ID da instância

## 1.93.2 — 2026-11-01
tipo: patch
obrigatoria: nao
titulo: Proteções gerais do servidor

### Melhorias
- Rotas públicas e webhooks aceitam até 1 MB por requisição (antes 50 MB); o CRM logado continua com 50 MB para fotos e documentos, e os uploads de arquivo mantêm os limites de cada tela
- Limite de requisições por IP nas rotas da API: 180 por minuto sem login e 1.200 com login; webhooks (Asaas, Meta, Spedy, Z-API) ficam de fora
- Cabeçalhos de segurança: o CRM só pode ser exibido dentro dos domínios da Romatec (proteção contra roubo de clique), HTTPS obrigatório no navegador, câmera, microfone e localização só no próprio site, sem expor a versão do servidor

## 1.93.1 — 2026-11-01
tipo: patch
obrigatoria: nao
titulo: Reforços de segurança

### Correções
- Carnê digital, portal do comprador e assinatura de contratos: o limite de consultas e o IP gravado como evidência da assinatura usam o IP real (visto pelo servidor), não o informado pelo navegador
- Código de confirmação (assinatura de contrato e de termo aditivo): as tentativas são contadas de forma atômica — palpites em paralelo não passam do limite
- Escritas com a sessão vindas de outro site são recusadas (proteção contra requisição forjada)
- Links assinados (cartão do corretor, "já atendi" e feed dos portais) exigem o segredo do servidor em produção

## 1.93.0 — 2026-11-01
tipo: minor
obrigatoria: nao
titulo: Plano C: boleto único ou primeiro a entrada

### Novo
- Novo contrato › Plano C (entrada parcelada em 36×): botões para escolher como o cliente paga o resto da entrada
- **Boleto único** (padrão): paga os R$ 10 mil no ato e, a partir do mês seguinte, um boleto só por mês com o resto da entrada + a parcela (ex.: R$ 2.290,07 nos 36 primeiros meses e depois R$ 1.234,51)
- **Primeiro a entrada** (caso a caso): paga as 36 parcelas do resto da entrada e só depois começa o financiamento, com a mesma parcela e o mesmo total (sem juros sobre o saldo no período, como na entrada de 30% parcelada)

### Melhorias
- O contrato do Plano C sai com o texto da forma escolhida (Quadro-Resumo item 10 e Cláusulas 3.2 e 3.3); o Anexo II, o carnê e o boleto mostram "Saldo 1/120 + Compl. 1/36" no boleto único
- Corretagem no "Primeiro a entrada": 50% no ato e as 4 partes nas 4 primeiras parcelas do resto da entrada

## 1.92.0 — 2026-11-01
tipo: minor
obrigatoria: nao
titulo: "Siga meu Instagram" nos Links de divulgação

### Novo
- Campanhas › Links de divulgação: cartão "Siga meu Instagram" com o texto pronto para o fim do atendimento: agradecimento, versículo bíblico (Provérbios 16:3, Salmos 37:5 ou Números 6:24-25) e o pedido para o cliente seguir o perfil e compartilhar com familiares e amigos; botões Enviar no WhatsApp, Copiar, Compartilhar e QR
- O cartão usa o Instagram do cadastro de quem está logado (corretor, secretária, empreendedor ou administrador); sem ele, vai o @avalieimob com o aviso para cadastrar

### Melhorias
- Meu cadastro e Equipe: o campo Instagram aceita o @usuário ou o link do perfil copiado do app (até o link do QR); o sistema guarda só o usuário

## 1.91.0 — 2026-10-31
tipo: minor
obrigatoria: nao
titulo: Comissão dos planos A, B e C: 50% no ato + 4 partes nas primeiras parcelas

### Melhorias
- Planos A, B e C: a comissão (5%) é retida 50% na entrada do ato e os outros 50% em 4 partes iguais, da 1ª à 4ª parcela do saldo (chácara de R$ 160 mil: R$ 4.000 + 4 × R$ 1.000); o corretor recebe na mesma proporção
- Entrada de 30%: continua como antes (50% no 1º e 50% no 2º pagamento da entrada; à vista, 100% no ato)
- Split do boleto, CPCV dos planos (Quadro-Resumo item 14, Cláusulas 19.1 e 19.1.2), Contrato de Intermediação e Contrato de Comissão Empreendedora × Romatec com a nova divisão
- Simulador: quadro de comissão (administrador) e "Sua comissão" (corretor) mostram o ato e as 4 parcelas nos planos

## 1.90.1 — 2026-10-31
tipo: patch
obrigatoria: nao
titulo: Simulador: comissão dos planos A, B e C no ato

### Correções
- Simulador: no Plano A, B ou C o quadro de comissão mostra 100% no ato (entrada única), como no contrato e no split do boleto

## 1.90.0 — 2026-10-31
tipo: minor
obrigatoria: nao
titulo: Contratos por forma de pagamento: CPCV da entrada de 30% e dos Planos A, B e C

### Novo
- Novo contrato: campo "Condição (modelo do contrato)" — Entrada de 30%, Plano A, Plano B ou Plano C; o sistema gera o CPCV no modelo da condição escolhida (v3 para a entrada de 30%; MODELO-CPCV-BOM-JARDIMS-v3-PLANO-A/B/C para os planos)
- Plano A: Quadro-Resumo com os reforços anuais e a nova Cláusula 3.3.1 (reforço no 13º, parcela do preço para mora, resolução e antecipação)
- Plano B: saldo em até 180 parcelas (já abre em 180×)
- Plano C: entrada de 30% com R$ 10 mil no ato e o complemento em até 36× sem juros, junto com o saldo; nova Cláusula 3.2.1 (posse e liberação de uso com o valor do ato)
- Corretagem dos planos retida integralmente na entrada do ato (Quadro-Resumo item 14 e Cláusula 19.1)
- Cobranças, carnê, boletos, Anexo II e planilha do contrato com "Reforço anual" e "Complemento da entrada"; tela do contrato mostra a condição
- Contratos › Modelos: CPCV de exemplo de cada forma de pagamento para baixar

## 1.89.0 — 2026-10-31
tipo: minor
obrigatoria: nao
titulo: Condição de lançamento: entrada a partir de R$ 10 mil (planos A, B e C)

### Novo
- Simulador (aba do empreendimento): escolha da forma de pagamento a que o cliente vai aderir — Entrada de 30% (como antes), Plano A (R$ 10 mil + a mesma parcela + reforço anual no 13º), Plano B (R$ 10 mil + saldo em até 180×) ou Plano C (R$ 10 mil + resto da entrada em até 36× sem juros, junto com a parcela) — com os prazos de 12, 24, 36, 60 e 120 meses (e 180 no Plano B, que já abre em 180×)
- Cronograma de cada plano mês a mês (parcela, reforço, complemento, juros, amortização e saldo) com exportação em CSV; envio no WhatsApp e vínculo ao lead gravam a condição escolhida
- Financeiro › Tabelas de financiamento: campo "Forma de pagamento" na tela, no evolutivo e no PDF
- Folder interativo /bom-jardims/formas-de-pagamento: o cliente escolhe a chácara, a forma e o prazo, vê o que paga no ato, por mês, por ano e no total, compara as quatro formas e manda a escolha no WhatsApp de quem divulgou
- Links de divulgação: "Formas de pagamento — entrada a partir de R$ 10 mil (folder interativo)"

### Avisos
- Contratos e cobranças continuam na entrada de 30%: as cláusulas do reforço anual e do complemento da entrada entram no CPCV numa próxima versão

## 1.88.4 — 2026-10-31
tipo: patch
obrigatoria: nao
titulo: Textos prontos do Status do WhatsApp e do Reels da rota

### Melhorias
- Links de divulgação: novos itens "Como chegar — texto para o Status do WhatsApp" e "Como chegar — legenda do Reels no Instagram", com o link e a assinatura de quem divulga

## 1.88.3 — 2026-10-31
tipo: patch
obrigatoria: nao
titulo: Como chegar: vídeo narrado aparece para todos

### Correções
- /bom-jardims/rota: o vídeo narrado ganhou nome de arquivo novo — quem já tinha aberto a página continuava vendo o vídeo antigo guardado no celular

## 1.88.2 — 2026-10-31
tipo: patch
obrigatoria: nao
titulo: Como chegar: vídeo narrado, PDF de apresentação e textos de divulgação

### Melhorias
- /bom-jardims/rota: vídeo do percurso trocado pela versão narrada
- PDF de apresentação "Como chegar" (folder + mapa da rota completa com a legenda dos pontos e o QR), para baixar na página
- Links de divulgação: texto novo do link "Como chegar" e novo item "resposta pronta para quem pedir a rota"

## 1.88.1 — 2026-10-31
tipo: patch
obrigatoria: nao
titulo: Vídeo do percurso na página Como chegar

### Melhorias
- /bom-jardims/rota: vídeo do caminho (globo, satélite e a rota desenhada com os pontos de referência) logo no início da página

## 1.88.0 — 2026-10-31
tipo: minor
obrigatoria: nao
titulo: Como chegar ao Bom Jardims: página, folder e arquivo da rota

### Novo
- Página /bom-jardims/rota: percurso do centro de Açailândia até o portal com os pontos de referência (Prefeitura, BR-222, PRF, entrada da estação ferroviária, duas ferrovias, Balneário Walter Figueiredo e os 300 a 500 m finais), botões do Google Maps, Waze e Apple Maps, distância e tempo
- Arquivo da rota para qualquer app de navegação: /bom-jardims/rota.gpx e /bom-jardims/rota.kml, com o traçado pelas estradas calculado pelo servidor
- Folder "Como chegar" (story 1080×1920) com o percurso e o QR da rota, para baixar e mandar no WhatsApp
- Campanhas › Links de divulgação: novo link "Como chegar — rota do centro de Açailândia até o portal"

## 1.87.1 — 2026-10-30
tipo: patch
obrigatoria: nao
titulo: Reels do mapa 3D na página da campanha

### Melhorias
- /bom-jardims/3d: o Reels "Bom Jardims em 3D — escolha sua chácara" abre a seção de vídeos, em pé (9:16), com os botões "Abrir o mapa 3D" e "Reserve sua chácara"

## 1.87.0 — 2026-10-30
tipo: minor
obrigatoria: nao
titulo: Página da campanha Mapa 3D (/bom-jardims/3d)

### Novo
- Nova página /bom-jardims/3d: mapa 3D em destaque logo no topo, vídeos da galeria (os vídeos liberados em Materiais entram sozinhos, os mais novos primeiro), fotos do drone das obras, cadastro e botões do WhatsApp
- Faixa no início da página com o botão piscando para seguir o Instagram @avalieimob
- Campanhas › Links de divulgação: novo link "Mapa 3D + vídeos — nova campanha", com UTM e o ?c= de quem compartilha

## 1.86.2 — 2026-10-30
tipo: patch
obrigatoria: nao
titulo: Chácara escolhida em azul nos mapas 2D e 3D

### Melhorias
- A chácara escolhida passa a ficar em azul-marinho translúcido, com contorno azul escuro, nos mapas 2D e 3D — o dourado se confundia com o "Reservado" e outros tons da legenda

## 1.86.1 — 2026-10-30
tipo: patch
obrigatoria: nao
titulo: Chácara escolhida em dourado também no mapa 2D

### Melhorias
- Mapa 2D (sistema: empreendimento, simulador, área do corretor, portal do empreendedor; e site: mapa de vendas): a chácara escolhida fica pintada no mesmo dourado do mapa 3D, com contorno escuro, em vez de só o contorno

## 1.86.0 — 2026-10-30
tipo: minor
obrigatoria: nao
titulo: Mapa 3D no simulador e nas páginas das chácaras; vistas Plano, Alto relevo e Vista de cima

### Novo
- Simulador (aba do empreendimento): botão "Mapa 2D | Mapa 3D"; ao escolher a chácara pelo número ou no mapa, ela sobe em dourado no 3D
- Página de cada chácara (/bom-jardims/chacara/…): abre no mapa 3D já focado na chácara, com a planta no outro botão
- Seletor de vista em todos os mapas 3D: Plano (inclinado, sem relevo), Alto relevo (terreno realçado) e Vista de cima — o empreendimento é reenquadrado a cada troca

### Avisos
- Os links já divulgados continuam os mesmos e mostram o novo mapa automaticamente

## 1.85.0 — 2026-10-30
tipo: minor
obrigatoria: nao
titulo: Mapa 3D no sistema e mapa plano por padrão

### Novo
- Mapa 3D na aba Mapa do empreendimento, para todos: administrador e secretária (tela do empreendimento), corretor (Área do corretor) e empreendedor (portal) — botão "Mapa 2D | Mapa 3D", com as cores da situação interna (interesse, reserva, entrada, vendido…), zoom, giro, inclinação e tela cheia
- Tocar numa chácara no 3D abre o mesmo painel de sempre (situação, cliente, contrato)
- A escolha 2D/3D fica guardada no aparelho

### Melhorias
- O mapa 3D abre plano (sem o relevo do terreno) e as chácaras ficam rentes ao chão — só a escolhida sobe em dourado
- Botão "Relevo" para ligar o relevo do terreno quando quiser

## 1.84.1 — 2026-10-29
tipo: patch
obrigatoria: nao
titulo: Fotos do drone no andamento da obra

### Melhorias
- Portal do comprador › Obra: publicadas 4 atualizações de 28/10/2026 com as fotos do drone — início das obras com a abertura das ruas, demarcação das chácaras, chácaras vistas de cima e acessos da área de vivência

## 1.84.0 — 2026-10-29
tipo: minor
obrigatoria: nao
titulo: Mapa 3D do Bom Jardims

### Novo
- Página do Bom Jardims: "Mapa 3D" com o relevo real do terreno, as chácaras em blocos coloridos pela situação ao vivo, ruas, córrego, APP, trilha e área de vivência
- Dois dedos giram e inclinam (no computador, botão direito ou Ctrl + arrastar); um toque escolhe a chácara, que sobe em dourado
- "Buscar chácaras": mostrar só as disponíveis e filtrar pela área mínima — as outras ficam apagadas
- "Girar" (vitrine para o stand) e "Vista de cima"; a planta 2D continua no botão "Planta"
- Preparado para receber o ortomosaico do drone como imagem do chão (VITE_MAPA_ORTOFOTO)

## 1.83.0 — 2026-10-29
tipo: minor
obrigatoria: nao
titulo: Registro do contrato em cartório

### Novo
- Contrato › "Registro em cartório": kit para protocolo em ZIP com o requerimento ao Oficial do Registro de Imóveis (Lei 6.766/1979, arts. 25 e 26; Lei 6.015/1973, art. 167, I; Código Civil, art. 1.417), o contrato assinado, o manifesto, os termos aditivos e os documentos das partes
- Acompanhamento do protocolo: situação (preparando, protocolado, com exigência, registrado), número e data do protocolo, prazo de referência de 10 dias com alerta de atraso, exigências, matrícula, emolumentos e histórico
- O comprador vê a situação do registro no portal do comprador (aba Documentos)
- Atalhos para o e-Protocolo do ONR e o e-Notariado

### Avisos
- O protocolo eletrônico é feito no e-Protocolo do ONR com certificado ICP-Brasil; a integração automática por API depende do credenciamento da Romatec como integradora no ONR

## 1.82.0 — 2026-10-29
tipo: minor
obrigatoria: nao
titulo: Tour 360° das chácaras

### Novo
- Vendas › Tour 360°: o escritório publica fotos 360° (câmera 360 ou panorama 360 do celular) de cada chácara ou de pontos do condomínio (portal, área de vivência, ruas)
- Na página da chácara e na página do Bom Jardims aparece o botão "Ver em 360°": o cliente arrasta para olhar em volta, aproxima com a pinça e troca de ponto pelas miniaturas
- A foto é conferida (proporção 2:1) e reduzida para abrir rápido no celular

## 1.81.0 — 2026-10-29
tipo: minor
obrigatoria: nao
titulo: Instalar o app no celular

### Novo
- Botão "Instalar o app" no menu: no Android e no computador abre a instalação na hora; no iPhone mostra o passo a passo (Safari › Compartilhar › Adicionar à Tela de Início)
- Página /instalar com as instruções de cada aparelho e o QR para mandar à equipe
- Atalhos do ícone do app (toque longo): Atender agora, Caixa de entrada, Área do corretor e Leads

## 1.80.0 — 2026-10-29
tipo: minor
obrigatoria: nao
titulo: Painel para imobiliárias parceiras

### Novo
- Vendas › Imobiliárias parceiras: cadastro da parceira (CNPJ, CRECI, responsável, % de comissão e o corretor da casa que recebe os leads) e o link do portal de cada uma
- Portal da parceira (link próprio, sem login): chácaras com a situação de cada uma, links de divulgação já com o código dela, "Indicar cliente" com consentimento LGPD, "Meus clientes" com a etapa de cada um e as vendas com a comissão prevista
- Todo cliente que chega pelos links da parceira ou pela indicação fica marcado como dela e vai para o corretor da casa definido
- Na lista do escritório: leads, vendas e comissão prevista de cada parceira; novo link (o antigo para) e desativação

## 1.79.0 — 2026-10-29
tipo: minor
obrigatoria: nao
titulo: Caixa de entrada única — WhatsApp e Instagram

### Novo
- Leads › Caixa de entrada: as conversas do WhatsApp e do Instagram Direct numa lista só, da mais recente para a mais antiga, com filtro "Aguardando resposta", busca e a conversa ao lado
- Responda pela própria tela: no WhatsApp sai pelo número do sistema (você assume a conversa e o robô para); no Instagram sai pelo Direct da página
- Mensagens do Instagram Direct chegam pelo webhook da Meta e avisam no sininho e no celular
- Quando o cliente do Instagram passa o WhatsApp, um clique cria ou liga o lead e a conversa segue pelo WhatsApp
- Regra da Meta respeitada: resposta no Direct só até 24 h depois da última mensagem do cliente

### Avisos
- Para o Instagram: no app da Meta, assine o campo "messages" do Instagram no mesmo webhook dos leads e use a META_PAGE_ACCESS_TOKEN com a permissão instagram_manage_messages

## 1.78.0 — 2026-10-29
tipo: minor
obrigatoria: nao
titulo: Integração com ZAP, VivaReal e OLX e API para parceiros

### Novo
- Admin › Integrações › Portais: link do feed XML (padrão VRSync) para o Canal Pro do Grupo OLX — ZAP Imóveis, VivaReal e OLX recebem os imóveis ativos e, com os preços liberados, as chácaras disponíveis, atualizando sozinhos
- Link do webhook de leads: cada contato que chega pelos portais vira lead no CRM com o portal (ZAP, VivaReal ou OLX) e o anúncio de origem
- A tela mostra o que está no feed e o que ficou de fora e por quê (preço sob consulta, preços do empreendimento travados, sem foto)
- Admin › Integrações › API para parceiros: chaves para imobiliárias e sites parceiros consultarem chácaras e imóveis e enviarem leads (com consentimento LGPD), cada chave com permissões, corretor dos leads, contador de uso e revogação

## 1.77.0 — 2026-10-29
tipo: minor
obrigatoria: nao
titulo: Robô marca a visita na própria conversa

### Novo
- Quando o cliente pede visita no WhatsApp, o robô do empreendimento já responde com 3 horários livres (a partir de amanhã, de segunda a sábado, sem bater com outras visitas)
- O cliente responde o número da opção ("2") e a visita entra na agenda como agendada; o lead vai para "Visita agendada", o corretor é avisado e os lembretes de sempre seguem
- Se o cliente escreve outro dia e hora ("sábado às 9h"), a IA entende e registra o pedido para o corretor confirmar
- Domingo, fora do horário ou data confusa: o robô pede para escolher de novo, sem marcar nada

## 1.76.0 — 2026-10-29
tipo: minor
obrigatoria: nao
titulo: Sequências de follow-up por etapa do funil

### Novo
- Leads › Sequências de follow-up: cada etapa do funil tem a sua sequência de mensagens automáticas — Novo, Qualificando, Qualificado, Visita agendada, Visitou e Proposta
- Sequências prontas (sem preço, com a saída SAIR): pedir a forma de pagamento, oferecer a simulação, convidar para a visita, pós-visita e documentos para a reserva
- O administrador edita os textos e os dias, liga/desliga cada etapa e vê a prévia com o nome do cliente; variáveis {oi}, {nome}, {empreendimento}, {link} e {corretor}
- Mudou o lead de etapa no funil, a sequência recomeça pela da nova etapa; o lead respondeu, ela para (como antes)
- Na tela do lead aparece qual sequência está rodando e quantas mensagens já saíram

## 1.75.0 — 2026-10-29
tipo: minor
obrigatoria: nao
titulo: Renegociação de parcelas com termo aditivo assinado

### Novo
- Contrato › Financeiro › "Renegociação de parcelas": escolha as parcelas em aberto, o número de novas parcelas, os juros, o desconto e o 1º vencimento e veja na hora o valor renegociado (as vencidas entram com IPCA, multa e juros do contrato)
- O administrador gera o Termo Aditivo (confirmando a senha): PDF com cláusulas de objeto, reconhecimento do débito, nova forma de pagamento, inadimplemento, ausência de novação e foro de Açailândia/MA
- O comprador recebe o link no WhatsApp, lê o termo, recebe um código de 6 dígitos e assina; o PDF ganha o manifesto de assinatura eletrônica (código, IP, aparelho, data/hora e SHA-256)
- Assinado, o sistema cancela as parcelas antigas (também no Asaas) e cria as novas com boleto e PIX, que aparecem no portal do comprador
- Lista dos termos no contrato, com PDF, link, reenvio e cancelamento enquanto não assinado

## 1.74.0 — 2026-10-29
tipo: minor
obrigatoria: nao
titulo: Portal do comprador

### Novo
- O carnê digital do comprador (/c/código, pelo QR do carnê) virou o Portal do comprador, com novas abas:
- Antecipar: o comprador escolhe quantas parcelas quer quitar antes e vê na hora quanto paga com o desconto dos juros (CDC, art. 52, § 2º); o pedido chega ao escritório
- Documentos: contrato assinado em PDF, Estatuto, Diretrizes de Uso, tarifa da água, verificação do contrato e as carteirinhas
- Obra: percentual concluído e as atualizações com foto publicadas pelo escritório
- Chamados: o comprador abre um chamado e recebe a resposta no portal e o aviso no WhatsApp
- Vendas › Portal do comprador (administrador e secretária): responder chamados e pedidos de antecipação, e publicar o andamento da obra
- Novo aviso no sininho e no celular a cada chamado aberto

## 1.73.0 — 2026-10-29
tipo: minor
obrigatoria: nao
titulo: Resumo da conversa e próxima mensagem pela IA

### Novo
- Na tela do lead, "Resumo da IA": um toque e a IA lê a conversa e os dados do lead e devolve o resumo, o interesse, as dúvidas em aberto e o próximo passo
- Próxima mensagem sugerida, pronta para ajustar e enviar no WhatsApp (conta como atendido) ou copiar
- A IA não inventa preço, parcela, prazo nem disponibilidade: quando o cliente pede valores, sugere a simulação ou a visita

## 1.72.0 — 2026-10-29
tipo: minor
obrigatoria: nao
titulo: Atender agora

### Novo
- Leads › Atender agora: seus leads em ordem de prioridade, cada um com o motivo — esperando corretor (com o tempo), chácara da fila de espera livre, visita hoje ou amanhã, mensagem do cliente sem resposta, lead novo sem atendimento, quente e esfriando
- Marcação Agora / Hoje / Quando der; botão do WhatsApp (conta como atendido) e "Já atendi" direto na lista
- Atualiza sozinha a cada 30 segundos; o corretor vê só os leads dele, o escritório vê todos

## 1.71.0 — 2026-10-29
tipo: minor
obrigatoria: nao
titulo: Fila de espera por chácara

### Novo
- Na tela do lead, "Fila de espera": o corretor põe o cliente na fila de uma chácara já reservada e vê a posição dele (1º, 2º…)
- Quando a reserva cai (liberada pelo escritório, contrato cancelado ou mudança no mapa), o 1º da fila recebe a mensagem no WhatsApp e o corretor dele recebe o aviso no sininho, no celular e no WhatsApp
- Se o avisado desistir, o próximo é avisado na hora (enquanto a chácara continuar livre)
- Fila de reservas › "Fila de espera": o escritório vê todas as filas, quem já foi avisado, e marca "Reservou" ou "Tirar da fila"

## 1.70.0 — 2026-10-29
tipo: minor
obrigatoria: nao
titulo: Retorno por campanha

### Novo
- Leads › Campanhas de captação: cada campanha mostra o funil completo — visitas realizadas, vendas (contrato assinado) e contratos em andamento — com custo por lead, por visita e por venda, conversão lead → venda, valor vendido e retorno sobre a comissão
- Quadro "Retorno das campanhas" no topo, com o total de todas
- Atribuição pelo 1º toque do lead (a campanha que trouxe o contato)

## 1.69.4 — 2026-10-29
tipo: patch
obrigatoria: nao
titulo: Rastreio dos links de documentos

### Melhorias
- Cada página dos documentos lidos pelo cliente sai carimbada com "Enviado por" — nome, CRECI, código do link e data — no topo e em marca d'água discreta: um print que vazar mostra de qual link saiu
- Cada abertura fica registrada; na aba Contratos › Links para o cliente cada documento mostra quantas vezes foi aberto e quando, e a lista das últimas aberturas (o escritório vê de todos os corretores)

## 1.69.3 — 2026-10-29
tipo: patch
obrigatoria: nao
titulo: Documentos do cliente protegidos contra impressão

### Melhorias
- Páginas de leitura dos documentos: imprimir ou "salvar como PDF" sai em branco; Ctrl/Cmd + P, S, C, A e U bloqueados
- O documento é coberto pela tela "Documento protegido" quando a página perde o foco, vai para segundo plano ou quando se aperta Print Screen (como o ocultar dos apps); um toque volta à leitura

## 1.69.2 — 2026-10-29
tipo: patch
obrigatoria: nao
titulo: Links para o cliente dentro da tela de Contratos

### Melhorias
- Os links de leitura para o cliente agora ficam na própria tela de Contratos, na aba "Links para o cliente" (o atalho do menu abre direto nela)
- Novo link do Contrato de Intermediação Imobiliária (modelo), com os principais pontos da corretagem
- As Diretrizes de Uso aparecem como "Checklist de restrições — Diretrizes de Uso"

## 1.69.1 — 2026-10-29
tipo: patch
obrigatoria: nao
titulo: Água do Bom Jardims — reservatório de 10.000 litros com bombeamento automático

### Correções
- Página do Bom Jardims, buscadores e resposta automática do WhatsApp agora dizem o mesmo: poço artesiano com bombeamento automático e reservatório elevado de 10.000 litros (antes 50 m³ na página e 150 m³ no WhatsApp)

### Avisos
- Memorial de cálculo da reservação e do bombeamento em docs/agua (demanda de 98,4 m³ no dia de maior consumo; bomba e poço de no mínimo 6,2 m³/h)

## 1.69.0 — 2026-10-29
tipo: minor
obrigatoria: nao
titulo: Documentos para o cliente — links só de leitura

### Novo
- Nova tela Vendas › Documentos para o cliente: contrato (minuta), Estatuto, Diretrizes de Uso, tarifa da água, tabela de pagamento, carnê, carteirinha e crachá de visitante, cada um com link para mandar ao cliente
- O link e o texto do WhatsApp saem com o seu código, nome, CRECI e WhatsApp; a página mostra o seu contato
- Página pública no padrão do Bom Jardims: principais pontos em cima e o documento completo embaixo, só para leitura — páginas como imagem com a tarja "somente leitura", sem copiar texto, baixar ou editar, com zoom próprio
- Link único com a lista de todos os documentos

## 1.68.2 — 2026-10-29
tipo: patch
obrigatoria: nao
titulo: Estatuto v1.2 e página do Bom Jardims alinhados ao contrato

### Melhorias
- Estatuto da associação v1.2: Quadra F como área privada e reserva de preservação (fora da doação ao Município), espaços exclusivos de 100 m² só com estruturas removíveis, proibições ambientais e penalidades
- Estatuto: contribuição de R$ 100,00, água faturada pela média CAEMA × SAAE com hidrômetro por conta do associado e reimpressão de carteirinha a R$ 25,00 (1ª via grátis)
- Página do Bom Jardims: textos da água (medição individual por hidrômetro) e da área de vivência (reserva de mata nativa e espaço exclusivo de 100 m²) atualizados

### Correções
- O regime padrão da Quadra F, que ainda dizia "área pública doada ao Município", foi corrigido nos empreendimentos que usavam o texto antigo

## 1.68.1 — 2026-10-29
tipo: patch
obrigatoria: nao
titulo: Contrato v3.1 — Quadra F como reserva de preservação

### Melhorias
- Contrato do Bom Jardims: a área de vivência (Quadra F) passa a constar como área privada do empreendimento, fora da doação ao Município, e reserva de preservação do condomínio
- Espaços exclusivos de 100 m² só em área já aberta, sem desmatar e fora da faixa de preservação do córrego; benfeitorias só leves e removíveis (proibidos casa e chalé); banheiro só com fossa e sumidouro a 15 m do córrego
- Nova cláusula 15.3: flora e fauna intactas (sem desmatar, caçar, pesca predatória, fogo fora das churrasqueiras, sabão ou lixo no córrego), córrego só para banho e lazer de baixo impacto, averbado na matrícula

## 1.68.0 — 2026-10-29
tipo: minor
obrigatoria: nao
titulo: Contrato do Bom Jardims v3 (energia, água, esgoto, venda na planta, recreação e carteirinha)

### Novo
- Contrato CPCV do Bom Jardims na versão 3, no PDF que o corretor gera e no contrato modelo
- Energia: o empreendimento executa a rede, os postes e a iluminação pelo projeto aprovado na Equatorial e entrega a rede; ligação, tipo (monofásico/trifásico) e consumo ficam entre o comprador e a Equatorial
- Água: poço, reservatório e rede em todas as ruas com ponto na frente de cada chácara; hidrômetro e cavalete por conta do comprador; fatura impressa com a tarifa pela média CAEMA × SAAE (novo Anexo VIII, com as tabelas de origem)
- Esgoto: sistema individual obrigatório em cada chácara (fossa séptica + sumidouro ou filtro anaeróbio, ABNT NBR 7229/13969), afastamentos mínimos, projeto-padrão com anuência do SAAE e vistoria antes de ocupar
- Venda na planta: cada aprovação (Equatorial com os ofícios, matrículas individuais, licenças, vistoria) gera termo aditivo
- Espaço de recreação de uso exclusivo de 100 m² por chácara na área de vivência, com tenda e churrasqueira
- Contribuição associativa fixada em R$ 100,00; carteirinhas com 1ª via grátis e reimpressão de R$ 25,00
- Liberação para cercar e construir depois da entrada e da 3ª parcela, com vistoria de medição (1ª grátis; as seguintes pagas ao agrimensor credenciado)

### Avisos
- Contratos já emitidos ou assinados continuam com o PDF da versão deles (v2); só os novos saem na v3
- Valor da contribuição, da reimpressão da carteirinha e do espaço de recreação ficam na configuração do empreendimento
- Reajustou a CAEMA ou o SAAE: troca-se o Anexo VIII (média recalculada), sem aditivo

## 1.67.1 — 2026-10-29
tipo: patch
obrigatoria: nao
titulo: Telas internas com o título certo na aba do navegador

### Correções
- Ranking de vendas, Convites de reunião, Recrutamento, Reuniões, Talonários, Assinatura e SaaS apareciam como "Página não encontrada" no título da aba e no link compartilhado; agora mostram "Romatec CRM"

## 1.67.0 — 2026-10-29
tipo: minor
obrigatoria: nao
titulo: Girar o mapa (como no Google Maps)

### Novo
- Mapa de vendas (site) e mapa temático do empreendimento (CRM) agora giram: dois dedos girando no celular, botões de girar para a esquerda e para a direita, ou Shift + roda do mouse no computador
- Bússola no canto do mapa mostra para onde fica o norte; um toque volta o mapa ao norte
- Códigos das chácaras e nomes ficam sempre de pé, mesmo com o mapa girado
- Girado, dá para afastar até o empreendimento inteiro caber na tela

### Avisos
- O botão "Mapa inteiro" volta ao zoom normal com o norte para cima

## 1.66.1 — 2026-10-29
tipo: patch
obrigatoria: nao
titulo: Alerta de 5 minutos com o link que marca o atendimento

### Correções
- Alerta "está esperando atendimento há 5 min": o link do WhatsApp agora passa pelo CRM e já marca o lead como atendido (antes ia direto para o wa.me e não contava)
- Origem do lead: link com utm_medium=paid (anúncio pago do Instagram/Facebook) entra como "Anúncio", não mais como "Instagram orgânico"
- Aviso de lead novo mostra o nome do empreendimento ("Condomínio de Chácaras Bom Jardims") em vez do código "bom-jardims"

## 1.66.0 — 2026-10-29
tipo: minor
obrigatoria: nao
titulo: Abriu o WhatsApp do lead = atendido; encaminhou para o corretor = em atendimento

### Novo
- Aviso de lead novo (Telegram/WhatsApp): o link "💬 Atender no WhatsApp" abre a conversa com o cliente e já marca o lead como atendido — acaba o alerta de 5 minutos e o card sai de "Novo"
- Dentro do CRM, os botões de WhatsApp da ficha do lead, da lista de leads, do Painel e da Agenda de visitas também marcam o atendimento; mensagem enviada ao cliente pelo CRM também conta
- Secretária pode encaminhar o lead para um corretor (campo Responsável na ficha). Encaminhado conta como "em atendimento" e o corretor recebe o aviso no sininho/push e no WhatsApp, com o link de atender
- Ficha do lead mostra "✅ Atendido" ou "✅ Encaminhado para atendimento" com data e hora

### Avisos
- A pré-visualização automática do link (robôs do WhatsApp/Telegram) não marca atendimento — só o toque de uma pessoa
- Corretor continua sem poder trocar o responsável do lead

## 1.65.0 — 2026-10-29
tipo: minor
obrigatoria: nao
titulo: Simulador de financiamento nos Links de divulgação

### Novo
- Links de divulgação: novo link "Simulador de financiamento (com valores)" — a página em que o cliente escolhe a chácara livre, arrasta a barra da entrada e vê na hora a entrada, as parcelas e o à vista
- O link sai com o código do corretor: a página mostra o cartão dele (foto, nome, CRECI e telefone) e o botão "Quero a chácara" abre o WhatsApp dele com a simulação escolhida (chácara, entrada e parcelas)
- Texto pronto do WhatsApp com a assinatura do corretor, como nos outros links

### Avisos
- O link pessoal que o robô manda para o lead continua igual (atendimento pelo número do sistema)

## 1.64.0 — 2026-10-29
tipo: minor
obrigatoria: nao
titulo: "Quero saber o valor" só depois da ficha completa

### Melhorias
- /obras-bom-jardim (o mesmo link da campanha): "Quero saber o valor" não abre mais o WhatsApp direto — leva à ficha completa (nome e sobrenome, WhatsApp, e-mail, cidade, finalidade, forma de pagamento, prazo e autorização LGPD)
- Só depois da ficha enviada o WhatsApp do corretor abre, com a mensagem já dizendo quem é o cliente, de onde é e o que procura
- O lead entra no CRM com todos esses dados e com a nota calculada (prazo, pagamento e cidade), pronto para o corretor mandar a tabela

### Avisos
- O servidor também recusa o atalho antigo: sem ficha completa não sai link de WhatsApp
- Os links já divulgados continuam valendo, sem precisar trocar nada

## 1.63.0 — 2026-10-29
tipo: minor
obrigatoria: nao
titulo: Tudo que o corretor divulga sai com os dados dele

### Novo
- Materiais: Baixar e Enviar agora geram a peça com os dados de quem está logado — banner com faixa (nome, CRECI, WhatsApp, Instagram e QR do link dele), vídeo com a faixa do corretor e PDF com rodapé em todas as páginas
- O texto que acompanha o material (e o botão de copiar) leva o link com o código do corretor e a assinatura dele
- Links de divulgação: o texto do WhatsApp termina com nome, CRECI, WhatsApp e Instagram do corretor
- /obras-bom-jardim: link de corretor mostra o cartão "Seu corretor" (foto, nome, CRECI e telefone)

### Correções
- /bom-jardims: o cadastro pelo link de um corretor agora vai para ele (antes caía no rodízio)
- /bom-jardims e página da chácara: o topo e a confirmação mostram o corretor do link, não mais o José fixo

### Avisos
- O CRECI só aparece se estiver em Meu cadastro — corretor sem CRECI cadastrado sai só com nome e telefone
- Administrador e secretária têm o botão "Original" para baixar a peça sem os dados do corretor
- Vídeo: se o servidor de mídia não gerar a faixa, o vídeo vai sem ela, mas o texto leva os dados do corretor

## 1.62.0 — 2026-10-29
tipo: minor
obrigatoria: nao
titulo: Links de divulgação com o texto pronto do WhatsApp

### Novo
- Campanhas de captação ganhou a aba "Links de divulgação" (também no menu Leads): cada link com o texto do WhatsApp pronto, botões Enviar no WhatsApp, Copiar texto, Copiar link, Compartilhar, QR para baixar e Abrir
- Os links já saem com o código de quem está logado: o cliente que se cadastra por eles cai com aquele corretor, e a campanha (UTM) fica marcada no lead
- Links prontos: Obras iniciadas (campanha do Instagram), página do Bom Jardims, agendamento de visita e localização no Google Earth (KML)
- Administrador e secretária cadastram, editam, pausam e excluem links e textos novos, sem precisar de atualização do sistema

### Melhorias
- Página /obras-bom-jardim: o link compartilhado por um corretor leva o lead e o "Quero saber o valor" para ele; sem código no link, continua o rodízio

## 1.61.0 — 2026-10-29
tipo: minor
obrigatoria: nao
titulo: Página da campanha das obras do Bom Jardim (/obras-bom-jardim)

### Novo
- Página pública romateccrm.com/obras-bom-jardim com o vídeo das obras no topo (autoplay mudo, botão de som), lançamento oficial em 14 de novembro e os destaques do empreendimento
- Cadastro curto (nome + WhatsApp): o lead entra no CRM com origem Instagram e campanha IG-OBRAS-NOV26, com corretor do rodízio e o aviso de lead novo (sininho, som e push)
- "Quero saber o valor" abre o WhatsApp do corretor da vez com a mensagem pronta; "Agendar visita" leva ao agendamento do Bom Jardims já com o corretor da vez
- Prévia bonita ao compartilhar o link (título, descrição e imagem do vídeo) e botão do Instagram @avalieimob

### Melhorias
- Agendamento público: o link com UTM (ex.: utm_source=instagram) grava a origem e a campanha no lead, em vez de "site"

### Avisos
- Cliques e cadastros da campanha ficam registrados por corretor (tabela campanhaCliques) para medir o resultado

## 1.60.0 — 2026-10-29
tipo: minor
obrigatoria: nao
titulo: Ranking de vendas por corretor e campanha Bonificação Surpresa

### Novo
- Ranking de vendas (menu Vendas › Ranking de vendas): classificação dos corretores por chácaras vendidas, em tempo real
- Seletor de empreendimento no topo (padrão: por empreendimento) e opção "Todos os empreendimentos"
- Campanha Bonificação Surpresa: prêmio ao 1º lugar — Honda Biz 125 EX 2026 0km ou R$ 19.265,00 (FIPE), além dos 2% de comissão
- Prazo da campanha por empreendimento, definido pelo administrador (com a senha): tempo indeterminado (padrão), data de encerramento (editável) ou esgotamento do estoque
- Envio da classificação pelo WhatsApp (administrador e secretária) e botão para copiar a mensagem

### Avisos
- Venda válida = contrato assinado + sinal pago. Empate: vence quem chegou primeiro ao total
- Quando a data chega ou o estoque esgota, a campanha encerra sozinha e o ranking congela para a apuração do vencedor
- Corretor e empreendedor veem só os empreendimentos que acessam; administrador e secretária veem todos

## 1.59.0 — 2026-10-28
tipo: minor
obrigatoria: nao
titulo: Excluir de vez convites, leads e usuários desativados (só o administrador, com senha)

### Novo
- Recrutamento: convite cancelado sai da lista (botão "Cancelados" para ver) e o administrador pode excluir o convite de vez, com a lixeira
- Leads: o administrador exclui de vez os leads descartados e os que vieram de número da equipe (sai também a conversa, os interesses e as visitas)
- Equipe: usuário desativado ganha o botão "Remover". Sem histórico, o cadastro é apagado; com contrato, lead ou lançamento, fica arquivado (sai da lista, botão "Arquivados" para ver) e os contratos e relatórios continuam com o nome dele

### Melhorias
- Recrutamento: convidar de novo o mesmo WhatsApp atualiza o convite que já existe (o cancelado volta a valer) em vez de criar outro; os duplicados antigos aparecem marcados como "duplicado"

### Avisos
- Toda exclusão pede a senha de login do administrador e fica registrada na auditoria. Corretor e secretária não excluem
- Contratos não têm exclusão: continuam como "cancelado" pela retenção legal
- Lead com contrato ou chácara vinculada não pode ser excluído (só descartado)

## 1.58.2 — 2026-10-28
tipo: patch
obrigatoria: nao
titulo: Mensagem de corretor, secretária e equipe no WhatsApp não vira mais lead

### Correções
- WhatsApp: quando alguém da equipe (corretor, corretora, secretária, administrador, empreendedor, corretor externo) ou o próprio número da empresa manda mensagem, o sistema não cria lead nem dispara o aviso de "Novo lead", e o robô de captação não responde. O número é reconhecido com ou sem 55, com ou sem o 9 e com qualquer máscara

### Avisos
- Na tela de Leads, o administrador vê a lista dos leads que já tinham sido criados por engano a partir de número da equipe, com o nome de quem é, e pode descartar cada um (nada é apagado sozinho)

## 1.58.1 — 2026-10-28
tipo: patch
obrigatoria: nao
titulo: Formulário de cadastro do corretor não apaga mais o que foi digitado ao anexar documento

### Correções
- Formulário de cadastro do recrutamento: ao anexar ou remover uma certidão ou documento, os campos já preenchidos (e ainda não salvos) eram apagados. Agora o anexo entra sem mexer no resto do formulário

## 1.58.0 — 2026-10-28
tipo: minor
obrigatoria: nao
titulo: Convites de reunião com link de confirmação de presença

### Novo
- Convites de reunião (menu Leads): o escritório cria a reunião com título, empreendimento, data, hora, local ou link de videochamada, descrição e um folder (imagem ou PDF), e vê quem confirmou, quem não pode ir e quem ainda não respondeu, com a contagem
- Cada convidado da lista (nome e WhatsApp) recebe um link próprio, e o sistema já sabe quem respondeu. Há também um link geral para mandar em grupos: quem abre informa nome e WhatsApp antes de responder
- O convite sai pelo WhatsApp com um clique, para todos os pendentes ou para uma pessoa só (reenviar), e cada link pode ser copiado
- Quando alguém confirma presença, o administrador e a secretária recebem a notificação no sininho e no celular
- Corretor e empreendedor veem as reuniões dos empreendimentos deles e quem confirmou, sem editar. O empreendedor abre pelo botão "Reuniões" no portal

## 1.57.1 — 2026-10-28
tipo: patch
obrigatoria: nao
titulo: Diretrizes de Uso em documento digital com a marca Bom Jardims

### Melhorias
- As Diretrizes de Uso que vão em cada contrato agora são um documento digital, com o timbre do Bom Jardims e uma tabela organizada: as 45 atividades com a opção escolhida pela proprietária (Permitido, Com condições ou Proibido), a regra de cada uma e os parâmetros (R$ 100,00 por chácara, rateio igual por unidade, 3 veículos, recuos de 10 m e 5 m, ocupação de 30%, até 2 pavimentos). Antes ia a cópia escaneada

## 1.57.0 — 2026-10-28
tipo: minor
obrigatoria: nao
titulo: Contratos: Diretrizes de Uso da proprietária, Estatuto e todos os modelos na aba Contratos

### Novo
- Aba Contratos: além do CPCV, da intermediação, do carnê e do recibo, agora também dá para baixar as Diretrizes de Uso, o Estatuto da associação, a tabela de pagamento (Anexo II) e o modelo de boleto

### Melhorias
- Todo contrato novo leva as Diretrizes de Uso marcadas e preenchidas pela proprietária, no lugar do checklist em branco
- Contribuição associativa: R$ 100,00 por mês por chácara, com valor igual para todas, seja qual for a área (antes o texto dizia "proporcional à área"). Mudou no contrato e no Estatuto
- Estatuto (versão 1.1): cada chácara pode cadastrar até 3 veículos na portaria. O texto pode ser ajustado ao longo do tempo, e os contratos seguintes já saem com a versão nova

### Avisos
- Contratos já gerados continuam com os documentos da época em que foram feitos

## 1.56.1 — 2026-10-28
tipo: patch
obrigatoria: nao
titulo: WhatsApp: descadastro respeitado, sem resposta em dobro e alertas de atendimento

### Correções
- Campanhas: quem pede para sair ("sair", "parar", "não me mande") sai da fila de vez, e o disparo pula quem está descadastrado. Antes, qualquer resposta, até o "parar", recolocava o contato na campanha
- O robô não responde mais duas vezes à mesma mensagem quando o WhatsApp reenvia (resposta demorada) ou quando há duas cópias do sistema no ar
- Alerta de lead sem atendimento: os leads esquecidos que já receberam os 3 avisos não travam mais a fila; o lead novo sempre é avisado, do mais antigo para o mais novo

## 1.56.0 — 2026-10-27
tipo: minor
obrigatoria: nao
titulo: Cobrança mais segura e acesso à ficha do cliente

### Correções
- Assinatura do corretor: o aviso de acesso suspenso no WhatsApp não sai mais de madrugada — quem é bloqueado fora do horário recebe às 9h, e se pagar antes disso o aviso é descartado
- Pix ou boleto estornado/contestado no Mercado Pago agora marca a fatura como estornada (antes o aviso do estorno era ignorado). O sistema também confere de hora em hora as faturas pagas nos últimos 6 meses
- Trocar de plano, ciclo ou forma de pagamento só vale depois que o pagamento é aprovado. Checkout abandonado não muda mais nada na assinatura; ao trocar de cartão, a recorrência antiga é cancelada
- Portal do empreendedor (vendas e financeiro dos compradores): só a empreendedora e o administrador abrem
- Clientes: a ficha completa (CPF, RG, endereço), editar e excluir ficam com o escritório; o corretor só abre o cliente de um lead em que é o responsável. Cadastrar cliente novo continua liberado. Importar contatos em lote é do escritório

## 1.55.1 — 2026-10-27
tipo: patch
obrigatoria: nao
titulo: Corrigir nomes: sugestão pela grafia

### Melhorias
- Corrigir nomes com "?": quem não está na agenda ganha a "Sugestão pela grafia" — o nome é reconstruído pelo que restou ("Alana Vit??ria" → Alana Vitória, "Bruno Le??o" → Bruno Leão) e os emojis, que não dá para recuperar, saem. Acento de palavra conhecida vem marcado; palpite vem desmarcado para você conferir

## 1.55.0 — 2026-10-27
tipo: minor
obrigatoria: nao
titulo: Corrigir nomes de contatos com "?"

### Novo
- Clientes (administrador): aviso com quantos contatos estão com o nome estragado ("?" no lugar de acentos e emojis, da carga inicial dos contatos) e o botão "Corrigir nomes"
- O nome original é buscado pelo telefone na agenda do celular conectado ao WhatsApp do sistema ou num arquivo .vcf (contatos exportados do celular ou do Google). Vem marcado só o nome que bate com o que restou (ex.: "Zez??o" aceita "Zezão"); os diferentes ficam para você conferir. Só muda contato que ainda está com "?"

## 1.54.0 — 2026-10-27
tipo: minor
obrigatoria: nao
titulo: Cabeçalho do empreendimento para o escritório e ficha do cliente arrumada

### Melhorias
- Painel do administrador e da secretária e a tela Empreendimentos ganharam o mesmo cabeçalho dos portais: imagem do portal de entrada ao fundo, logo do empreendimento, cidade e chácaras disponíveis, com o botão para abrir o mapa
- Clientes → Novo cliente / Editar: a ficha abre larga no computador (4 colunas), com 2 colunas no tablet e 1 no celular, sem campos cortados. Órgão e UF do RG ficam lado a lado
- As janelas de credenciais, cadastro de usuário e imóvel também abrem na largura certa no computador

## 1.53.1 — 2026-10-27
tipo: patch
obrigatoria: nao
titulo: Novos preços dos planos do corretor

### Avisos
- Corretor Essencial: R$ 149,90 por mês ou R$ 1.499,00 por ano. Corretor Pro: R$ 299,90 por mês ou R$ 2.999,00 por ano
- O teste grátis continua de 7 dias. Quem já assina passa ao valor novo na próxima cobrança (Pix, boleto e cartão recorrente). Preço negociado e cupom FUNDADOR em vigor continuam valendo até o fim

## 1.53.0 — 2026-10-27
tipo: minor
obrigatoria: nao
titulo: Mudança de preço vale também para o cartão recorrente

### Melhorias
- Admin → SaaS → Planos e cupons: ao mudar o preço de um plano, o sistema pede confirmação e atualiza também as assinaturas pagas no cartão recorrente do Mercado Pago, que passam a cobrar o valor novo na próxima cobrança. Pix e boleto já saem com o valor novo na próxima fatura. Preço negociado e cupom em vigor continuam valendo

## 1.52.0 — 2026-10-27
tipo: minor
obrigatoria: nao
titulo: Ver como (corretor, secretária e empreendedora)

### Novo
- Administração → "Visão portal do corretor", "Visão da secretária" e "Visão do empreendedor" (só o administrador): escolha a pessoa e clique em "Ver como". O sistema abre exatamente como ela vê, com o menu, os empreendimentos e imóveis liberados, os módulos e os dados dela. Serve para conferir na hora se o que você liberou apareceu para a pessoa
- É só visualização: nada pode ser alterado em nome dela (o servidor recusa qualquer ação). Uma faixa embaixo da tela mostra quem está sendo visto e o botão "Sair" para voltar. Vale só na aba aberta, e cada visualização fica registrada

## 1.51.1 — 2026-10-27
tipo: patch
obrigatoria: nao
titulo: Nome "Visão portal do corretor"

### Melhorias
- O item do menu e o aviso da tela passam a se chamar "Visão portal do corretor"

## 1.51.0 — 2026-10-27
tipo: minor
obrigatoria: nao
titulo: Visão do corretor e volta da Visão do empreendedor

### Novo
- Administração → "Visão do corretor" (administrador e secretária): mostra a página inicial como o corretor vê, com o mapa, os atalhos e o painel da chácara só leitura, e o botão "Voltar ao CRM"

### Melhorias
- Visão do empreendedor: botão "Voltar ao CRM" no topo para o administrador e a secretária (a empreendedora não vê)
- Rodapé do portal: o site do responsável técnico agora é romatecavalieimob.com.br

## 1.50.0 — 2026-10-27
tipo: minor
obrigatoria: nao
titulo: NFS-e pela Spedy (homologação)

### Novo
- Admin → SaaS → NFS-e: botão "Emitir NFS-e" em cada nota da fila. A nota vai para a Spedy, fica "enviada · aguardando" e muda sozinha para emitida (com número e os links do PDF e do XML) ou rejeitada (com a mensagem da prefeitura). A rejeitada pode ser corrigida e reenviada sem duplicar
- Painel da integração na mesma aba: ambiente (sandbox ou produção), ambiente da NFS-e na empresa, alíquota de ISS e o webhook, com botão para cadastrar o webhook na Spedy
- Começa em homologação (sandbox). Em sandbox, o CRM recusa emitir se a empresa na Spedy estiver configurada para produção. A chave fica só no servidor
- Nota enviada pela Spedy é cancelada no painel da Spedy; o cancelamento volta para cá sozinho

## 1.49.0 — 2026-10-27
tipo: minor
obrigatoria: nao
titulo: Menu lateral novo

### Melhorias
- Ícones coloridos por grupo para achar mais rápido: geral em rosa, Leads em laranja, Vendas em verde, Financeiro em dourado e Administração em azul
- Os grupos (Leads, Vendas, Administração) abrem e fecham na setinha do título. O grupo da tela em que você está fica sempre aberto
- No computador, "Recolher menu" (embaixo do menu) deixa só os ícones e libera espaço na tela. Passando o mouse, aparece o nome. As escolhas ficam guardadas no seu navegador

## 1.48.0 — 2026-10-27
tipo: minor
obrigatoria: nao
titulo: Despesas no fluxo de caixa

### Novo
- Financeiro → nova aba "Despesas" (administrador e secretária): lance as saídas com descrição, categoria (obras, comissões, marketing, cartório, impostos, projetos, pessoal, administrativo, outros), empreendimento ou escritório, fornecedor, valor e vencimento
- Despesa fixa: "Repetir todo mês por N meses" lança uma por mês no mesmo dia. Dá para lançar já paga
- Pagar (data, valor pago e forma), desfazer o pagamento, editar a que está em aberto, anexar o comprovante (PDF ou foto) e cancelar. Cancelada não some: fica no histórico com o motivo. Na recorrente, dá para cancelar também as próximas
- Filtro por vencimento, empreendimento, categoria e situação (a pagar, vencida, paga, cancelada), totais e planilha
- Fluxo de caixa agora mostra entradas, saídas e o saldo de cada mês, as saídas por categoria e a previsão de cada mês (a receber − a pagar). Filtra por empreendimento ou só o escritório

## 1.47.1 — 2026-10-27
tipo: patch
obrigatoria: nao
titulo: Folder da chácara sem símbolo quebrado

### Correções
- No folder da chácara, a estrela do prazo mais escolhido aparecia como um quadradinho. Agora está escrito "o mais escolhido"

## 1.47.0 — 2026-10-27
tipo: minor
obrigatoria: nao
titulo: Página de oferta, folder por chácara e régua do robô

### Novo
- Página de oferta (romateccrm.com/o/bom-jardims): o cliente simula a chácara que quiser entre as livres, vê quantas restam (atualiza sozinho) e o corretor dele, e toca em "Quero a chácara…" para chamar no WhatsApp
- O robô manda um link pessoal da oferta para cada cliente, e a tela "Respostas automáticas" mostra quem abriu e quantas vezes
- Quando o cliente pergunta por uma chácara livre, o robô manda também o folder dela, gerado na hora com os valores do simulador e o aviso legal
- Régua do robô para quem parou de responder: 24 h (escassez + story), 3 dias (follow-up) e 7 dias (três chácaras livres). No máximo 3 mensagens seguidas, só das 8 h às 20 h. Para sozinha quando o cliente responde, quando o corretor assume ou quando ele pede para sair
- "Respostas automáticas" ganhou os números do robô (conversas, respostas, régua, links abertos, pedidos de fechamento e de visita, descadastros) em 7, 30 ou 90 dias
- Tudo isso só funciona com o robô ligado (continua desligado)

## 1.46.0 — 2026-10-27
tipo: minor
obrigatoria: nao
titulo: Respostas automáticas no WhatsApp (desligadas até a aprovação)

### Novo
- Administração → "Respostas automáticas" (administrador e secretária): o robô responde no WhatsApp os leads do empreendimento com os valores do simulador, os folders e o aviso legal. Ele vem DESLIGADO, e nada muda no atendimento até alguém clicar em "Ligar robô"
- O robô entende a pergunta (valores, à vista, mapa, visita, juros, documentação, uma chácara específica, quero fechar, sair da lista). Se a chácara pedida já saiu, ele oferece as livres mais perto. Se não entender, passa a conversa para o corretor do lead e avisa no sininho
- Pedido de fechamento ou de visita: o corretor do lead é avisado na hora ("Cliente aguardando"). Fora das 8 h às 20 h, o robô só responde o primeiro contato
- Na tela dá para editar o texto de cada intenção, trocar os folders (PNG, JPG ou PDF) e testar na prévia o que o robô responderia, sem enviar nada
- O botão "Assumir conversa" do lead cala o robô para aquele cliente; "Devolver ao bot" volta

## 1.45.0 — 2026-10-27
tipo: minor
obrigatoria: nao
titulo: Carteirinhas oficiais só pelo escritório e pela empreendedora

### Novo
- O corretor continua vendo a prévia dos modelos (carteirinha e crachás), mas o que ele baixa ou imprime sai com a tarja "RASCUNHO · SEM VALIDADE". Isso vale para os modelos, o crachá dele e o PDF das carteirinhas dos contratos dele
- As carteirinhas oficiais, sem tarja, são baixadas pelo administrador, pela secretária e pela empreendedora
- Portal da empreendedora: nova parte "Carteirinhas", com os modelos e a lista dos compradores, cônjuges e dependentes do empreendimento dela, para baixar o PDF oficial (gráfica ou A4)

## 1.44.0 — 2026-10-27
tipo: minor
obrigatoria: nao
titulo: Crachá do corretor

### Novo
- Aba Carteirinhas → Modelos → "Crachá do corretor": crachá vertical (54 × 86 mm) com a marca Romatec, foto, nome, função, CRECI, telefone e um QR que abre o WhatsApp do corretor. É só o cliente apontar a câmera
- Já vem preenchido com o cadastro de quem está logado (nome, CRECI, telefone e foto). Dá para ajustar antes e "Imprimir no tamanho real"

## 1.43.0 — 2026-10-27
tipo: minor
obrigatoria: nao
titulo: Fila de reservas do escritório

### Novo
- Vendas → "Fila de reservas" (administrador e secretária): as reservas que precisam do escritório, ou seja, vencidas (as 72 horas passaram), de corretor sem acesso (pausado, cancelado ou desativado) ou sem corretor. A aba "Todas as reservas" mostra o prazo de cada uma
- Ações em cada chácara: passar para outro corretor habilitado no empreendimento (o lead do cliente vai junto), assumir pelo escritório, prorrogar por 72 horas e liberar para venda. Se houver contrato ligado, cancele pela tela do contrato. Tudo fica no histórico da chácara

### Correções
- Ao pausar o acesso de um corretor, as reservas com entrada também entram no aviso ao escritório (antes só as reservadas). O aviso traz o link da fila

## 1.42.0 — 2026-10-27
tipo: minor
obrigatoria: nao
titulo: Modelos da carteirinha e do crachá

### Novo
- Aba Carteirinhas: quadro "Modelos para apresentar ao cliente" com a carteirinha do condomínio (frente e verso, igual à impressa) e o crachá de visitante, convidado ou prestador da portaria
- Prévia ao vivo: conforme se digita o nome, o vínculo, a chácara (ou o evento e o nº do crachá) e se escolhe a foto, o cartão se monta na tela. A foto fica só no aparelho e não é gravada
- "Baixar modelo em PDF": a carteirinha preenchida, no mesmo formato que vai para a gráfica

## 1.41.0 — 2026-10-27
tipo: minor
obrigatoria: nao
titulo: Upgrade do Essencial para o Pro

### Novo
- Quem tem o Corretor Essencial pago e em dia vê em "Sua assinatura" o cartão "Fazer upgrade para o Corretor Pro", com o AvalieImob incluído
- Paga hoje só a diferença proporcional aos dias que faltam do período já pago (por exemplo, 15 dias restantes = metade da diferença do mês), por Pix ou boleto. O vencimento não muda e da próxima cobrança em diante vale o preço do Pro. Cupom em vigor (como o FUNDADOR) entra no cálculo
- Confirmado o pagamento, o plano vira Pro na hora, o acesso ao AvalieImob é liberado, a recorrência do cartão passa para o valor do Pro, chega o aviso no WhatsApp e a NFS-e entra na fila como "upgrade de plano"

## 1.40.0 — 2026-10-27
tipo: minor
obrigatoria: nao
titulo: Portal da empreendedora de cara nova

### Novo
- Portal da empreendedora começa como o Painel do corretor: logo e portal do empreendimento em destaque, total vendido e o mapa de vendas logo no início. O mapa se atualiza sozinho a cada minuto e tem tela cheia para apresentar
- Clicando numa chácara, a empreendedora vê e atualiza a situação (reservada, vendida, bloqueada), o cliente e os valores. O lead e o corretor da chácara continuam como estão
- Abaixo do mapa, na mesma tela: Vendas (chácaras vendidas, valores, entrada e parcelas), Financeiro e boletos (contratado, recebido, a receber, vencido, contratos e boletos expedidos), Leads e divulgação (gráficos e campanhas), Tabelas de financiamento e Artes. Atalhos no topo levam a cada parte
- Tudo só do empreendimento dela. O telefone dos interessados continua com o corretor (LGPD)

## 1.39.0 — 2026-10-26
tipo: minor
obrigatoria: nao
titulo: Tabela de financiamento por chácara e mapa em tela cheia

### Novo
- Financeiro › Tabelas de financiamento: seletor de chácara sempre à mão, com as setas ‹ › para passar uma a uma e ver o preço, a entrada, as parcelas e o evolutivo de cada chácara
- Quadro "O que é a Tabela Price?", com uma explicação simples para o corretor e o cliente: parcelas iguais, juros sobre o saldo e amortização crescendo mês a mês
- Painel do corretor: mapa de vendas maior e botão "Tela cheia" para apresentar ao cliente

### Correções
- Disparos WhatsApp só para o administrador e a secretária. Some do menu do corretor e da empreendedora e o sistema também recusa o acesso

## 1.38.0 — 2026-10-26
tipo: minor
obrigatoria: nao
titulo: Painel do corretor de cara nova

### Novo
- Painel do corretor redesenhado, no computador e no celular: cabeçalho com a foto do portal e o logo do empreendimento em destaque, "Novo contrato" em dourado e atalhos com ícones coloridos (Leads, Agenda, Simulador, Contratos, Materiais e Novo cliente)
- Quem trabalha em mais de um empreendimento troca de um para outro pelas abas com o logo de cada um
- Mapa de vendas num quadro próprio, com a legenda das situações. No celular, ao tocar numa chácara a tela desce até ela, com o botão "Fazer contrato"

### Correções
- A situação da chácara (disponível, reservada, vendida, bloqueada) só pode ser mudada pelo administrador, pela secretária e pela empreendedora. O corretor vê a chácara e faz o contrato, que reserva por 72 h

## 1.37.4 — 2026-10-26
tipo: patch
obrigatoria: nao
titulo: Empreendimentos: corretor vê só os liberados

### Correções
- Área do corretor e tela Empreendimentos: o corretor vê só os empreendimentos liberados para ele. Os bloqueados não aparecem mais. Administrador e secretária continuam vendo todos

## 1.37.3 — 2026-10-26
tipo: patch
obrigatoria: nao
titulo: Área do corretor: só imóveis liberados

### Correções
- Área do corretor: a lista de imóveis mostra só os liberados para o corretor, igual à tela Imóveis. Os bloqueados não aparecem mais

## 1.37.2 — 2026-10-26
tipo: patch
obrigatoria: nao
titulo: Imóveis: corretor vê só os liberados

### Correções
- Tela Imóveis: o corretor vê apenas os imóveis que o administrador liberou para ele e os que ele mesmo cadastrou. Os demais não aparecem mais

## 1.37.1 — 2026-10-26
tipo: patch
obrigatoria: nao
titulo: Sistema mais rápido: sair e troca de telas

### Correções
- Sair: encerra a sessão e vai direto para o login, sem a tela ficar parada
- Troca de telas sem travar: o carregamento das informações aparece só na barra fina do topo. A tela inteira só é coberta em ações demoradas (salvar, gerar documento) depois de 1 segundo
- Cada informação da tela chega assim que fica pronta, sem esperar a mais lenta. Voltar para a janela do navegador não recarrega tudo de novo

## 1.37.0 — 2026-10-26
tipo: minor
obrigatoria: nao
titulo: Documentos anexados ao contrato

### Novo
- Novo contrato, passo "Comprador": seção "Documentos — anexos do contrato" com documento com foto (frente e verso), CPF, comprovante de endereço, comprovante de renda (se precisar), certidão de casamento e documento do cônjuge (quando casado) e o documento de cada dependente. Aceita PDF ou foto (até 10 MB); os arquivos sobem assim que o contrato é criado
- Tela do contrato: quadro "Documentos anexados" mostra o que já veio e o que falta, e permite enviar, abrir e remover depois. Só o escritório e o corretor do contrato veem os documentos

## 1.36.0 — 2026-10-26
tipo: minor
obrigatoria: nao
titulo: Painel do corretor: mapa do empreendimento e atalhos

### Novo
- O Painel do corretor agora abre direto no mapa do empreendimento em que ele está habilitado. Clicando numa chácara, aparecem a situação e o valor, e um botão "Fazer contrato" quando ela está disponível
- Atalhos no topo: Leads, Novo contrato, Meus contratos, Simulador, Agenda de visitas, Materiais e Novo cliente. Logo abaixo, os links para o cliente (divulgação, agendamento, KML e folder)
- Quem está em mais de um empreendimento escolhe qual ver, e o painel lembra a escolha. Os números e gráficos continuam no painel do escritório

## 1.35.3 — 2026-10-26
tipo: patch
obrigatoria: nao
titulo: Contrato com cliente próprio, sem lead

### Melhorias
- Novo contrato: o lead passou a ser opcional também para o corretor. Com cliente próprio, escolha "Cliente próprio (sem lead)" e faça a reserva e a venda normalmente. O contrato e a comissão ficam com o corretor que criou, e ele continua vendo só os contratos dele

## 1.35.2 — 2026-10-26
tipo: patch
obrigatoria: nao
titulo: Imóveis: mesmo acesso da Área do corretor

### Correções
- Tela Imóveis: o corretor vê "sem acesso" nos imóveis que o administrador ainda não habilitou para ele, igual à Área do corretor. Editar, excluir, QR e link ficam só nos imóveis liberados (o sistema já recusava a ação; agora o botão nem aparece)

## 1.35.1 — 2026-10-26
tipo: patch
obrigatoria: nao
titulo: Pagamentos Pix/boleto conferidos direto no Mercado Pago

### Correções
- Pix e boleto pagos são conferidos direto no Mercado Pago a cada 10 minutos e liberam o acesso mesmo que o aviso automático não chegue. Em Admin › SaaS, o botão "Conferir pagamentos agora" faz a conferência na hora
- Admin › SaaS: se o painel de números falhar, a tela mostra o motivo, e os quadros do Mercado Pago e do AvalieImob continuam disponíveis

## 1.35.0 — 2026-10-26
tipo: minor
obrigatoria: nao
titulo: Assinaturas: NFS-e em fila e AvalieImob no plano Pro

### Novo
- Admin › SaaS → aba "NFS-e": cada fatura paga (Mercado Pago ou registrada à mão) vira uma nota pendente com os dados do cliente do momento do pagamento (nome, CPF, e-mail, endereço) e a descrição pronta. Emita no portal da prefeitura e marque como emitida com o número; exporta CSV para a contabilidade. Pagamento estornado cancela a nota pendente ou avisa para cancelar a já emitida
- Plano Corretor Pro: botão "Abrir AvalieImob" na tela "Sua assinatura" entra no AvalieImob com a mesma conta, sem outra senha (link de uso único, válido por 60 segundos). O acesso é liberado e suspenso sozinho conforme a assinatura, sem mexer em quem já tem plano próprio no AvalieImob
- Admin › SaaS: quadro da integração com o AvalieImob (fica desligada até o segredo compartilhado ser configurado nos dois sistemas)

## 1.34.0 — 2026-10-26
tipo: minor
obrigatoria: nao
titulo: Assinaturas: pagamento pelo Mercado Pago (fase 2)

### Novo
- Tela "Sua assinatura": assinar com cartão (cobrança recorrente no Mercado Pago), Pix (QR Code e copia e cola na hora) ou boleto. O acesso é liberado sozinho assim que o pagamento é confirmado
- Cupom (inclusive o FUNDADOR) conta o uso no 1º pagamento e, acabados os ciclos do desconto, a recorrência volta ao preço normal
- Empreendedor avulso: a 1ª fatura inclui a implantação (Pix ou boleto)
- "Cancelar assinatura": o acesso continua até o fim do período já pago
- Pix/boleto mensal: a fatura do próximo mês sai 5 dias antes do vencimento e o link vai pelo WhatsApp
- Admin › SaaS: quadro do Mercado Pago com o modo (TESTE por padrão, sem dinheiro real), as credenciais e os avisos recebidos. A cobrança real só liga quando o administrador muda para produção
- Segurança: avisos do Mercado Pago só são aceitos com a assinatura secreta; cada pagamento é conferido direto no Mercado Pago; aviso repetido não estende o período duas vezes; estorno só derruba o acesso se não houver pagamento posterior

## 1.33.0 — 2026-10-26
tipo: minor
obrigatoria: nao
titulo: Assinaturas do CRM (fase 1) e talonários

### Novo
- Administração → "SaaS e assinaturas" (administrador): planos com valores editáveis (Corretor Essencial, Corretor Pro, Empreendedor avulso, pacote de gestão e implantação), cupons (inclusive o FUNDADOR para os 20 primeiros corretores) e o painel com MRR, assinantes, testes em curso, conversão, inadimplentes e receita do mês
- O licenciamento começa DESLIGADO: ninguém é cobrado nem bloqueado. Ao ligar, quem já usa o CRM ganha cortesia até a data escolhida e os convites novos têm 7 dias de teste a partir do 1º acesso (um teste por CPF), com lembretes pelo WhatsApp 3 dias antes, na véspera e no dia
- Sem assinatura, o corretor ou o empreendedor vê a tela "Sua assinatura" com os planos, cupom e forma de pagamento; leads atribuídos voltam para a distribuição do escritório e o escritório é avisado das reservas ativas. Pagamento recebido fora do sistema é registrado pelo administrador e libera na hora
- Talonários (administrador e secretária): cadastro de corretor externo (sem login), entrega de blocos numerados de contratos e recibos, lançamento de cada folha com a cópia digitalizada (só do corretor que recebeu o bloco e uma vez só), folhas canceladas/extraviadas e relatório das folhas ainda não devolvidas. Botão "Convidar para o digital"
- Pagamento online (Mercado Pago), NFS-e e acesso ao AvalieImob vêm na fase 2

## 1.32.0 — 2026-10-25
tipo: minor
obrigatoria: nao
titulo: Enviar arquivo pelo WhatsApp do sistema

### Novo
- Configurações → "Enviar arquivo pelo WhatsApp" (administrador): escolha o arquivo (PDF, imagem, Word ou Excel, até 15 MB), a pessoa da equipe ou digite o número, escreva o texto e envie pelo WhatsApp do sistema. Pede confirmação antes de enviar

## 1.31.0 — 2026-10-25
tipo: minor
obrigatoria: nao
titulo: Recrutamento de corretores, secretárias e empreendedores

### Novo
- Menu "Recrutamento" (só administrador e secretária): convide um corretor(a) ou secretária com nome, WhatsApp e o empreendimento da convocação. O sistema manda pelo WhatsApp o texto com o link do formulário e o formulário em PDF e em DOC, com a marca do Romatec CRM
- Formulário pelo link: o candidato preenche os dados pessoais, CRECI, endereço e cônjuge e anexa a selfie, o documento com foto, o Cartão e a Certidão do CRECI. Dá para salvar e terminar depois. Quando ele envia, o administrador recebe o aviso no WhatsApp
- Conferência e aprovação: veja os dados e os documentos; "Aprovar e criar acesso" cria o usuário com o cadastro e os documentos e manda pelo WhatsApp o login (CRECI ou CPF) com uma senha provisória (vale 7 dias)
- No primeiro acesso com a senha provisória, a pessoa cria a própria senha antes de usar o sistema
- Empreendedor: escolha o empreendimento — nome e CPF vêm do proprietário cadastrado; confira o e-mail e o WhatsApp e o acesso sai na hora, com senha provisória
- "Reenviar acesso (nova senha)" para quem perdeu ou deixou vencer a senha provisória

## 1.30.6 — 2026-10-25
tipo: patch
obrigatoria: nao
titulo: Recibos de pagamento voltam a ser gerados

### Correções
- Os recibos do CRM passam a ficar na tabela própria (crm_recibos). A tabela "recibos" do banco é da ZAYRA, que usa o mesmo MySQL, e por isso o CRM não conseguia gravar o recibo quando uma parcela era paga — nem abrir o carnê digital e a página do contrato com parcelas
- Parcelas que já estavam pagas e ficaram sem recibo recebem o recibo agora (só emitido; o envio ao comprador continua manual)
- Teste novo impede o CRM de usar o nome de uma tabela da ZAYRA. A tabela da ZAYRA não foi alterada

## 1.30.5 — 2026-10-25
tipo: patch
obrigatoria: nao
titulo: Espaço do banco: tabelas compartilhadas com a ZAYRA

### Melhorias
- "Ver espaço" mostra as colunas das tabelas que têm o mesmo nome no CRM e na ZAYRA (recibos, users e outras), para conferir conflitos (só consulta)

## 1.30.4 — 2026-10-25
tipo: patch
obrigatoria: nao
titulo: Espaço do banco: detalhes do MySQL

### Melhorias
- "Ver espaço" também mostra os outros bancos do mesmo MySQL, os arquivos internos e as configurações de logs (só consulta)

## 1.30.3 — 2026-10-25
tipo: patch
obrigatoria: nao
titulo: Espaço do banco nas Configurações

### Melhorias
- Configurações → "Espaço do banco de dados" (administrador): botão "Ver espaço" mostra o tamanho de cada tabela, sem precisar abrir endereço

## 1.30.2 — 2026-10-25
tipo: patch
obrigatoria: nao
titulo: Diagnóstico do espaço do banco

### Melhorias
- Administrador: endereço /api/sistema/espaco mostra o tamanho de cada tabela do banco (só leitura), para acompanhar o espaço do volume do MySQL

## 1.30.1 — 2026-10-25
tipo: patch
obrigatoria: nao
titulo: Reuniões: nada se perde se a transcrição falhar

### Correções
- Se a transcrição falhar (por exemplo, conta da OpenAI sem créditos), o trecho gravado fica guardado e "Tentar de novo" transcreve depois. O áudio é apagado assim que vira texto
- Mensagem clara quando a OpenAI está sem créditos ou com a chave recusada, no lugar do erro técnico

## 1.30.0 — 2026-10-25
tipo: minor
obrigatoria: nao
titulo: Reuniões — grave, transcreva e resuma as conversas com clientes

### Novo
- Menu "Reuniões" (em Leads): grave a reunião pelo celular ou pelo computador — o CRM transcreve em português e faz o resumo com o interesse do cliente, dúvidas e objeções, próximos passos e os dados que ele contou
- No computador dá para incluir o som da chamada (Meet, Zoom ou WhatsApp Web). Também dá para importar um áudio (áudio do WhatsApp, MP3, M4A, gravação de ligação)
- A gravação sobe em trechos de 5 minutos enquanto acontece: se a internet cair ou a aba fechar, o que já subiu não se perde
- A reunião fica ligada ao cliente: a ficha do lead mostra as reuniões e tem o botão "Gravar reunião". Botões para copiar o resumo e a transcrição
- Antes de gravar é preciso confirmar que o cliente foi avisado (LGPD). O áudio não fica guardado — só o texto e o resumo. O corretor vê as reuniões dele e as dos clientes dele; o administrador e a secretária veem todas

## 1.29.0 — 2026-10-25
tipo: minor
obrigatoria: nao
titulo: Confirmação automática do agendamento pelo WhatsApp

### Novo
- Link de agendamento: ao enviar o formulário, o cliente recebe na hora, pelo WhatsApp do sistema, a confirmação com dia, horário, unidade, pessoas e o corretor que vai atender (nome, CRECI e telefone). A tela de obrigado mostra a mesma confirmação
- O corretor recebe o resumo do novo agendamento (cliente, cidade, unidade, dia, horário, forma de pagamento, pessoas e de qual link veio) no aviso do WhatsApp e no card do agendamento, com o botão "Copiar"
- No card do agendamento (Agenda e ficha do lead): "Enviar confirmação por WhatsApp" (dá para editar o texto e reenviar) e "Abrir no WhatsApp" para continuar a conversa. Sem o WhatsApp do sistema no momento, aparece a mensagem para copiar e o link do WhatsApp com o texto
- Configurações → "Mensagens do agendamento" (administrador): os dois textos são editáveis, com as variáveis, prévia e "voltar ao padrão"

## 1.28.1 — 2026-10-25
tipo: patch
obrigatoria: nao
titulo: Instagram na página do Bom Jardims e nas peças

### Melhorias
- Página pública do Bom Jardims: botão "Siga no Instagram @avalieimob" junto dos contatos e no rodapé (abre em nova aba)
- Cadastro do usuário: campo opcional "Instagram". Quem cadastrar o seu tem ele no link que compartilha, no folder, na proposta e nas mensagens; sem cadastro, vai o institucional @avalieimob
- Materiais de divulgação: quadro do Instagram com abrir, copiar link e compartilhar o perfil

## 1.28.0 — 2026-10-25
tipo: minor
obrigatoria: nao
titulo: Extrato por comprador, fluxo de caixa e cobrança por WhatsApp

### Novo
- Financeiro com abas (administrador e secretária): "Extrato por comprador" — cada contrato com contratado, recebido, vencido, a vencer, % pago, situação (em dia, em atraso, quitado), último pagamento e próximo vencimento, com busca, filtro e planilha Excel
- "Fluxo de caixa": recebimentos do período por dia ou por mês com o acumulado, por forma de pagamento, e a previsão de entradas (parcelas em aberto por mês, com o que está em atraso)
- "Cobrança por WhatsApp": lista quem está vencido ou vence nos próximos dias, com a mensagem pronta e o link do carnê digital; só o administrador marca e envia (um por vez, com intervalo), e cada envio fica registrado. Nada é enviado sozinho

## 1.27.1 — 2026-10-25
tipo: patch
obrigatoria: nao
titulo: Contrato com a gestora como recebedora

### Melhorias
- Contrato de compra e venda: os pagamentos passam a ser recebidos pela gestora de vendas (titular da conta Asaas do empreendimento — hoje J R P BEZERRA LTDA, CNPJ 17.261.987/0001-09), por conta e ordem da vendedora; a quitação final continua sendo da vendedora (cláusulas 4ª e 19.3)
- O nome e o CNPJ da recebedora vêm da conta Asaas; sem conta configurada, a minuta avisa e o definitivo não é gerado

## 1.27.0 — 2026-10-25
tipo: minor
obrigatoria: nao
titulo: Sincronizar com o Asaas

### Novo
- Botão "Sincronizar com o Asaas" no quadro de pagamentos (administrador e secretária): confere no Asaas cada boleto em aberto e dá baixa nos que já foram pagos — com recibo —, marca os vencidos e aplica cancelamentos e estornos
- Serve para quando algum aviso automático do Asaas não chegou; rodar de novo não repete baixa nem recibo

## 1.26.0 — 2026-10-25
tipo: minor
obrigatoria: nao
titulo: Lançar pagamento com o recibo da InfinitePay

### Novo
- No Financeiro, "Lançar pagamento" (administrador e secretária): PIX, transferência, dinheiro ou cartão recebidos fora do boleto
- Cole o link do recibo da InfinitePay e o sistema preenche valor, data, pagador, CPF parcial e ID da transação — e avisa se o recebedor não for a Romatec / J R P BEZERRA LTDA
- Um pagamento pode quitar parcelas de mais de um contrato (rateio); cada parcela é quitada inteira, com recibo emitido e enviado ao comprador
- Parcela com boleto no Asaas: o Asaas é avisado do recebimento e o boleto deixa de poder ser pago em dobro
- Proteções: PIX exige o ID da transação, o mesmo comprovante não é lançado duas vezes, e CPF de outra pessoa exige o vínculo de quem pagou

## 1.25.0 — 2026-10-25
tipo: minor
obrigatoria: nao
titulo: Tela de Carteirinhas

### Novo
- Menu "Carteirinhas": titulares, cônjuges e dependentes de todos os contratos, com foto, nº, validade e o que falta para cada um
- Filtros (emitidas, prontas, com pendência, sem foto, contrato não assinado) e busca por nome, chácara, contrato ou nº
- Foto 3×4 direto na lista; prévia de cada carteirinha; PDF dos marcados ou de todos
- Dois formatos: A4 com 4 por folha (frente e verso lado a lado, para recortar, dobrar e plastificar) ou cartão para a gráfica

## 1.24.0 — 2026-10-25
tipo: minor
obrigatoria: nao
titulo: Teste da integração com o Asaas

### Novo
- No Financeiro, o quadro "Integração Asaas" (só administrador): situação da conta — chave aceita, produção ou teste, beneficiário dos boletos e webhook
- Boleto de teste em nome do próprio administrador (valor escolhido, padrão R$ 5,00): cria no Asaas, abre o PDF no modelo do CRM com linha digitável, código de barras e PIX, confere o pagamento e cancela — não é cobrança de contrato

## 1.23.4 — 2026-10-25
tipo: patch
obrigatoria: nao
titulo: Chave do Asaas aceita sem o cifrão

### Correções
- A chave do Asaas pode ser cadastrada sem o "$" do começo (alguns painéis apagam o valor por causa dele); espaços e quebras de linha da colagem são ignorados
- O diagnóstico do Asaas mostra como a variável chega ao servidor (tamanho e começo), sem mostrar a chave

## 1.23.3 — 2026-10-25
tipo: patch
obrigatoria: nao
titulo: Carteirinhas automáticas

### Melhorias
- As carteirinhas são emitidas sozinhas: titular e cônjuge quando o contrato é assinado; cada dependente assim que o cadastro dele fica completo, com a foto
- O botão do quadro de carteirinhas passa a ser só para imprimir o PDF da gráfica

## 1.23.2 — 2026-10-25
tipo: patch
obrigatoria: nao
titulo: Conferência da ligação com o Asaas

### Melhorias
- Diagnóstico do Asaas para o administrador: mostra se a chave do empreendimento foi aceita, o ambiente (produção ou teste), o titular da conta e se o webhook está configurado — sem mostrar a chave

## 1.23.1 — 2026-10-25
tipo: patch
obrigatoria: nao
titulo: Cadastro completo dos dependentes e carteirinha com foto

### Melhorias
- Dependentes com cadastro completo: nome, grau de parentesco, CPF, nascimento, telefone/WhatsApp e e-mail (CPF, telefone e e-mail conferidos)
- Foto 3×4 de cada pessoa no quadro de carteirinhas do contrato — sai na frente da carteirinha
- A carteirinha do dependente só é emitida com nome, CPF, telefone, e-mail e foto; a tela mostra o que falta de cada um
- Cada carteirinha ganha número (ex.: BJ-A05-03), validade de 24 meses e QR de autenticidade próprio, que mostra a foto para a portaria conferir
- Dependente retirado da lista tem a carteirinha cancelada (o histórico fica guardado)

## 1.23.0 — 2026-10-25
tipo: minor
obrigatoria: nao
titulo: Dependentes e carteirinhas do condomínio

### Novo
- No cadastro do comprador (novo contrato), a opção de incluir até 6 dependentes — nome, parentesco, nascimento e CPF opcional — ou seguir sem dependentes
- Titular e cônjuge recebem carteirinha automaticamente
- Na ficha do contrato, o quadro "Carteirinhas do condomínio": quem recebe, editar os dependentes e baixar o PDF para a gráfica (tamanho cartão, frente e verso), liberado depois do contrato assinado
- O QR do verso abre a conferência para a portaria: mostra se a carteirinha está válida, sem CPF

## 1.22.0 — 2026-10-25
tipo: minor
obrigatoria: nao
titulo: Ficha de credenciamento do corretor

### Novo
- No cadastro de cada corretor, a ficha de credenciamento no empreendimento: dados do empreendimento e do corretor, com o Cartão CRECI, a Certidão de Regularidade e a CNH anexados
- Baixar em PDF ou enviar pelo WhatsApp; o QR da ficha abre uma página que mostra, na hora, se o corretor continua credenciado e com o CRECI em dia
- A ficha só sai com o cadastro completo — a tela mostra o que falta (só o CNAI é opcional)

### Melhorias
- Documentos pessoais começam pela CNH, com o aviso de que ela é obrigatória

## 1.21.0 — 2026-10-25
tipo: minor
obrigatoria: nao
titulo: Modelos para baixar, agenda com links e cadastro completo de clientes

### Novo
- Contratos: botão "Baixar modelos (PDF)" com o contrato de compra e venda, o contrato de intermediação, o carnê e o recibo — com cliente exemplo e a faixa "modelo", baixam direto
- Contratos: botões em cada contrato para editar e cancelar (administrador, com a senha) ou pedir o cancelamento (corretor e secretária)
- Agenda de visitas: links para divulgar de cada empreendimento — o de agendamento e o da página do empreendimento — para copiar ou compartilhar
- Agenda de visitas: os pedidos que chegam pelo formulário de agendamento aparecem no topo, com os dados do pedido, para confirmar com o cliente
- Clientes: novo cliente e editar cliente com o cadastro completo (CPF, RG, estado civil, profissão, endereço); com o CPF, o contrato desse cliente já sai preenchido

## 1.20.0 — 2026-10-25
tipo: minor
obrigatoria: nao
titulo: Materiais organizados em abas

### Novo
- Materiais de divulgação em abas: Todos, Imagens, Vídeos e PDFs, com a quantidade de cada
- Cada arquivo enviado cai sozinho na aba do seu tipo; dentro de uma aba, o botão de envio só aceita aquele tipo
- A aba escolhida fica lembrada no aparelho

## 1.19.0 — 2026-10-25
tipo: minor
obrigatoria: nao
titulo: Medição de anúncios e visitas

### Novo
- Página do Bom Jardims e link de agendamento prontos para Google Analytics e Google Ads: agendamento enviado, clique no WhatsApp e chácara escolhida no mapa
- Aviso de cookies nessas páginas (só quando a medição estiver ligada); nada do Google é carregado antes do visitante aceitar
- As telas do sistema nunca carregam a medição

### Melhorias
- Página do Bom Jardims mais leve no celular (imagem do topo e logotipo no tamanho certo) e com mais texto para quem busca chácara ou terreno em Açailândia
- Endereços que não existem ficam fora do Google

## 1.18.0 — 2026-10-25
tipo: minor
obrigatoria: nao
titulo: Bom Jardims no Google

### Novo
- Página do Bom Jardims preparada para o Google: título, descrição e texto sobre o condomínio de chácaras em Açailândia/MA, localização, infraestrutura e documentação
- Perguntas frequentes ampliadas (preço, formas de pagamento, documentação) e dados estruturados para o Google mostrar o empreendimento em destaque
- Botão "Agendar visita" no topo e no fim da página, levando ao formulário de agendamento
- Prévia mais bonita ao compartilhar o link no WhatsApp, Instagram e Facebook

### Melhorias
- Site público abre mais rápido no celular: carrega só a página aberta, não o sistema inteiro
- Mapa do site (sitemap) com a página do Bom Jardims e o agendamento; telas internas, contratos e carnês fora da busca

## 1.17.2 — 2026-10-25
tipo: patch
obrigatoria: nao
titulo: Cloudinary com uma credencial só

### Correções
- A abertura de PDFs do armazenamento passa a usar a mesma credencial do Cloudinary já conferida dos envios de fotos e vídeos
- A mensagem de credencial inválida no envio de materiais indica onde o administrador confere a configuração

## 1.17.1 — 2026-10-25
tipo: patch
obrigatoria: nao
titulo: Escolha da chácara no mapa do agendamento

### Melhorias
- No link de agendamento, o cliente escolhe a chácara de interesse tocando no mapa do empreendimento (o mesmo do sistema, com zoom e o portal de entrada)
- A chácara escolhida fica destacada e preenche o campo; as indisponíveis aparecem em cinza e avisam ao tocar
- Quem preferir ainda pode digitar a unidade ou a quadra

## 1.17.0 — 2026-10-25
tipo: minor
obrigatoria: nao
titulo: Aviso de novo lead

### Novo
- Notificação "Novo lead" com som próprio: aviso na tela, sininho e celular sempre que um lead entra (formulário, link de agendamento, WhatsApp e bot)
- Mostra o nome, o empreendimento e, se houver, a cidade e a unidade de interesse

### Melhorias
- Administrador e secretária recebem; o corretor recebe só o lead que é dele; o empreendedor, só os do empreendimento dele

## 1.16.1 — 2026-10-25
tipo: patch
obrigatoria: nao
titulo: Credencial do armazenamento conferida antes do envio

### Correções
- Envio de vídeos e imagens usa só a credencial do Cloudinary que o próprio Cloudinary aceita (CLOUDINARY_URL ou as variáveis separadas), conferida antes de cada envio
- Credencial inválida agora aparece com mensagem clara, e o administrador tem um diagnóstico que mostra qual variável está errada

## 1.16.0 — 2026-10-25
tipo: minor
obrigatoria: nao
titulo: Link de agendamento com formulário

### Novo
- Link de agendamento por empreendimento: página com as condições e um formulário (nome, WhatsApp, cidade, unidade de interesse, melhor dia e horário, forma de pagamento e número de pessoas)
- O envio vira lead e pedido de agendamento na agenda, com aviso no sininho, no celular e no WhatsApp de quem recebeu
- Botões "Copiar link de agendamento" e "Compartilhar" nos Materiais do empreendimento e na Área do corretor

### Melhorias
- O link sai com os seus dados e a sua foto, e o lead cai com você; sem link de corretor, fica com o administrador
- Na agenda, o pedido aparece como "Pedido do cliente" com o botão "Confirmar agendamento"

## 1.15.1 — 2026-10-25
tipo: patch
obrigatoria: nao
titulo: Envio de vídeos grandes nos materiais

### Correções
- Vídeos grandes nos Materiais de divulgação voltam a subir: o arquivo vai direto para o armazenamento, em partes, com a porcentagem na tela
- O limite mostrado é o real do plano de armazenamento, e o erro diz exatamente o que aconteceu

## 1.15.0 — 2026-10-25
tipo: minor
obrigatoria: nao
titulo: Tabelas de financiamento no Financeiro

### Novo
- Financeiro › Tabelas de financiamento: escolha o empreendimento e veja as condições (à vista total, entrada à vista ou parcelada, saldo em 12 a 120×, juros de 6% a.a.)
- Evolutivo mês a mês (vencimento, parcela, juros, amortização e saldo devedor), igual ao do simulador, por chácara, por área ou por valor
- Baixar PDF da tabela com a marca do empreendimento e "Baixar tabela geral" com todas as chácaras

### Melhorias
- Só aparecem os empreendimentos que você acessa; o PDF sai com os seus dados de contato

## 1.14.0 — 2026-10-25
tipo: minor
obrigatoria: nao
titulo: Cancelamento só do administrador, contrato modelo e materiais com a sua foto

### Novo
- Contratos › Baixar contrato modelo (PDF): minuta completa com cliente fictício e todos os anexos, sem criar contrato
- Cancelar contrato, cobrança ou recibo é só do administrador, confirmando com a senha de login
- Corretor e secretária: botão "Solicitar cancelamento do contrato" — o pedido chega ao administrador no sininho e no celular
- Contrato de Intermediação Imobiliária assinado pelo cliente junto com o contrato (ciência dos 2% do corretor, pagos no sinal e não restituíveis)
- Contrato de comissão Empreendedora × Romatec (5%), visível só para o administrador

### Melhorias
- Propostas, folders, links e mensagens saem com o nome, CRECI, telefone, e-mail e foto de quem gera (empreendedor sai com os dados do administrador)
- Quem abre um link compartilhado vê o contato de quem compartilhou
- Cancelar contrato libera a chácara (com o aviso de lote liberado) e cancela as cobranças futuras; tudo fica registrado
- Recibo cancelado aparece como cancelado na verificação pública

## 1.13.1 — 2026-10-24
tipo: patch
obrigatoria: nao
titulo: Mapa da unidade no contrato igual ao do sistema

### Melhorias
- Anexo V do contrato com a planta real do empreendimento, a mesma do mapa do sistema: ruas com os nomes, portal de entrada, rio, APP de 30 m, trilha ecológica, área de vivência e todas as chácaras, com a chácara do contrato em destaque
- Detalhe da chácara em página própria: vértices V1, V2… com coordenadas (UTM SIRGAS 2000 e latitude/longitude), azimute e distância de cada lado, área e perímetro

## 1.13.0 — 2026-10-24
tipo: minor
obrigatoria: nao
titulo: Carnê digital do comprador

### Novo
- Carnê digital pelo QR Code do carnê: o comprador vê as parcelas, quanto já pagou e o saldo devedor
- Boleto e PIX de cada parcela, 2ª via atualizada (até 59 dias de atraso) e "Meus recibos" direto no celular
- Carnês de cada ano para baixar, assim que as cobranças forem emitidas

### Melhorias
- A página mostra só o primeiro nome do comprador e os documentos abrem por links que expiram em 7 dias

## 1.12.0 — 2026-10-24
tipo: minor
obrigatoria: nao
titulo: Assinatura eletrônica do contrato

### Novo
- Contrato › Assinaturas: escolha como cada um assina (eletrônica avançada, gov.br ou certificado ICP-Brasil) e envie os links pelo WhatsApp
- Página de assinatura para o cliente: lê o contrato até o fim e assina com código enviado ao WhatsApp, certificado digital ou gov.br
- Posicionar as assinaturas no PDF (ou deixar o quadro de assinaturas automático no fim)
- Manifesto de assinaturas (Anexo VII) e verificação pública do contrato pelo QR Code, com conferência do arquivo
- Quando todos assinam, o contrato fica ativo sozinho: chácara vendida e plano de cobranças gravado

### Melhorias
- Lembretes automáticos por WhatsApp 1 e 3 dias depois do envio para quem ainda não assinou
- Certificado digital do cliente nunca fica guardado: é usado só na hora da assinatura

## 1.11.0 — 2026-10-24
tipo: minor
obrigatoria: nao
titulo: Contratos e financeiro do contrato

### Novo
- Menu Vendas › Contratos: lista, novo contrato (chácara e plano → comprador e cônjuge → revisão) e ficha do contrato
- Gerar minuta e contrato definitivo com todos os anexos; cada geração vira uma versão guardada
- A ficha mostra o que falta e o que bloqueia o contrato definitivo (registro do parcelamento, licença, credenciais)
- Registrar o contrato assinado: a chácara passa a vendida e o plano de cobranças é gravado
- Aba Financeiro: carnê anual de 12 parcelas ou completo, boleto A4, 2ª via, recibos, link do carnê para o comprador e planilha do plano

### Melhorias
- Criar o contrato já reserva a chácara, sem risco de duas vendas da mesma unidade
- Corretor cria contrato só a partir de lead dele; definitivo, ativação e cobrança ficam com o administrador e a secretaria

## 1.10.1 — 2026-10-24
tipo: patch
obrigatoria: nao
titulo: Memorial e mapa do lote no contrato; beneficiário pela conta Asaas

### Melhorias
- Contrato com o memorial descritivo da chácara (Anexo I) e o mapa individual da unidade (Anexo V), gerados da planta georreferenciada
- Licença de Operação e certidão do registro (Anexo VI) entram quando o administrador anexar; até lá, página "a anexar"
- Beneficiário de boletos, carnê e recibo vem do titular da conta Asaas configurada para o empreendimento

## 1.10.0 — 2026-10-24
tipo: minor
obrigatoria: nao
titulo: Boletos e carnê com a identidade do Bom Jardims

### Novo
- Boleto avulso A4, carnê anual (12 parcelas) e carnê completo com a identidade do Bom Jardims, prontos para a cobrança pelo Asaas
- 2ª via atualizada de parcela vencida (até 59 dias), com IPCA, multa de 2% e juros de 1% ao mês
- Recibo automático a cada pagamento confirmado, com verificação pública pelo QR Code
- Declaração anual de quitação de débitos (Lei 12.007/2009)

### Avisos
- A cobrança fica desligada até a chave do Asaas ser configurada: nada é emitido, cobrado ou enviado ao cliente
- Linha digitável, código de barras e PIX vêm sempre do Asaas

## 1.9.0 — 2026-10-24
tipo: minor
obrigatoria: nao
titulo: Base do módulo de contratos

### Novo
- Base dos contratos do Bom Jardims: cadastro jurídico do empreendimento, compradores, versões do contrato, assinaturas e cobranças (telas nas próximas versões)
- Geração do contrato (CPCV) em PDF com a identidade do Bom Jardims, tabela de pagamento, Estatuto e Diretrizes de Uso anexados

### Avisos
- Antes do registro do parcelamento, o sistema só gera minuta (sem valor contratual), conforme a Lei 6.766/1979, art. 37

## 1.8.1 — 2026-10-24
tipo: patch
obrigatoria: nao
titulo: Botão para testar as notificações

### Novo
- Configurações › Testar notificações (administrador): envia um aviso de teste só para você, com o som de cada tipo e a notificação no celular, sem mexer em nenhum lote

## 1.8.0 — 2026-10-24
tipo: minor
obrigatoria: nao
titulo: Zoom no mapa, à vista total e notificações com som

### Novo
- Zoom no mapa dos lotes: botões + / −, roda do mouse, pinça no celular e arrastar; o clique abre o lote certo em qualquer zoom
- Simulador: opção "À vista (total)" — o lote pago de uma vez com R$ 10.000,00 de desconto, também na proposta e no WhatsApp
- Notificações no sininho: reserva, venda/contrato, lote liberado e sistema atualizado, cada uma com um som
- Notificações no celular mesmo com o CRM fechado (ative no sininho ou em Meu cadastro › Preferências)

### Melhorias
- Corretor só recebe avisos dos empreendimentos habilitados para ele
- Tocar na notificação abre o CRM direto no lote
- Comissão do à vista total: 100% no ato, sobre o valor à vista

### Avisos
- iPhone: para receber notificações com o CRM fechado, adicione o CRM à Tela de Início (iOS 16.4 ou mais novo)

## 1.7.0 — 2026-10-24
tipo: minor
obrigatoria: nao
titulo: Avisos de atualização e tela de descanso

### Novo
- Aviso de nova versão: quando sair uma atualização, aparece a faixa "Nova versão disponível — Atualizar agora"
- "Novidades da versão" ao entrar, uma vez por pessoa, com o que mudou
- Sino de Novidades com o histórico das versões e o número de não lidas
- Tela de descanso depois de 3 minutos parado, com a hora e o selo Romatec (cobre os dados da tela)
- Aviso de lead novo na tela de descanso

### Melhorias
- Tempo da tela de descanso ajustável em Meu cadastro › Preferências (1, 3, 5, 10, 15 min ou desativada)
- Versão do CRM no rodapé do menu

## 1.6.0 — 2026-10-23
tipo: minor
obrigatoria: nao
titulo: Cadastro completo do usuário e credenciais CRECI/CNAI

### Novo
- Foto de perfil por selfie ou upload, com recorte
- Perfis de acesso: Administrador, Secretário(a), Corretor(a) e Empreendedor
- Dados do cônjuge no cadastro quando casado(a) ou em união estável
- Cartão e Certidão de Regularidade CRECI e Certificado CNAI no cadastro, com alerta de vencimento no WhatsApp
- Meu cadastro: cada pessoa mantém os próprios dados e documentos

### Melhorias
- Máscaras automáticas de CPF, RG, telefone e CEP (com busca de endereço)
- Corretor vê só os leads em que é o responsável

### Correções
- Login aceita CRECI, CPF ou e-mail
