# ZAYRA (RomatecVoiceAgent) — enviar pelo WhatsApp oficial da Romatec via ponte do CRM

> Cole este arquivo na sessão do RomatecVoiceAgent e peça: **"implementa esta especificação, com testes e bump de versão"**.

## Objetivo
1. Os avisos que a ZAYRA manda **para outras pessoas** (PA/assentamento, recibos, cobranças, clientes, equipe) passam a sair pelo **número oficial da Romatec (+55 99 9 9181-6426, WhatsApp Business API da Meta)**, e não mais pela instância Z-API.
2. O administrador vê, dentro da ZAYRA, **o histórico dessas mensagens** (o que a ZAYRA enviou, situação de entrega e o que as pessoas responderam).

## O que NÃO muda
- **A conversa do José com a ZAYRA continua na instância Z-API atual.** O webhook de entrada do número oficial aponta para o CRM; se a ZAYRA mudasse a conversa dela para o oficial, deixaria de receber as mensagens do José.
- Funções de grupo, verificação de números, `infoInstancia`, `statusInstancia`, listagem de áudios recebidos: seguem na Z-API.

## Por que pela ponte do CRM (e não direto na Meta)
Só existe um número oficial e um webhook. O CRM já controla a janela de 24 h da Meta (fora dela, texto livre é descartado em silêncio), os modelos aprovados (`aviso_romatec`, `codigo_romatec`) e o histórico. A ponte aplica tudo isso para a ZAYRA.

## Contrato da ponte (já está no ar no CRM, v1.217.0+)

Base: `https://romateccrm.com/api/integracoes/whatsapp-oficial`

Cabeçalhos em toda chamada:
| Cabeçalho | Valor |
|---|---|
| `X-Romatec-Origem` | `zayra` |
| `X-Romatec-Timestamp` | segundos Unix (`Math.floor(Date.now()/1000)`) |
| `X-Romatec-Signature` | HMAC-SHA256 **hex** de `${timestamp}.${conteudo}` com o segredo |

- `conteudo` no **POST** = corpo JSON **exatamente** como enviado (string bruta).
- `conteudo` no **GET** = caminho + query, ex.: `/api/integracoes/whatsapp-oficial/mensagens?desde=2026-11-01`.
- Janela de horário: ±300 s.
- Segredo: variável **`ROMATEC_CRM_PONTE_SECRET`** na ZAYRA = **mesmo valor** de **`ZAYRA_INTEGRACAO_SECRET`** no CRM (o José gera uma vez, ex.: `openssl rand -hex 32`, e cola nos dois Railways). Nunca logar o segredo.

### POST `/enviar`
```json
{ "telefone": "99991112222", "tipo": "texto", "texto": "…", "referencia": "PA-2026-031" }
```
- `tipo`: `texto` (padrão) | `documento` | `imagem` | `audio`.
- Mídia: `arquivoBase64`, `mime`, `nomeArquivo` (obrigatório em documento), `legenda` (opcional). Máx. 12 MB.
- `referencia`: id no sistema da ZAYRA (aparece no histórico).
- Resposta 200: `{ "ok": true, "via": "texto"|"modelo"|"midia"|"pendente", "waId": "wamid…" }`
  - `modelo`: a pessoa não escreveu nas últimas 24 h; saiu pelo modelo `aviso_romatec` (texto numa mensagem só, quebras de linha viram " · ").
  - `pendente`: mídia para quem está fora da janela; a pessoa recebeu um aviso "responda para receber" e o arquivo sai sozinho quando ela responder (até 7 dias).
- Erros: 400 (dados), 401 (assinatura/horário/origem), 502 (Meta recusou), 503 (ponte desligada / segredo ausente). Corpo: `{ "ok": false, "erro": "…" }`.

### GET `/mensagens?desde=ISO&telefone=&limite=`
Resposta: `{ "ok": true, "mensagens": [ { id, telefone, nome, direcao: "in"|"out", texto, status, erro, referencia, em } ] }`
Traz os envios **da ZAYRA** e as **respostas** dos mesmos telefones (não traz envios do CRM nem do AvalieImob). Códigos de assinatura vêm mascarados.

## Implementação na ZAYRA

### 1. Cliente da ponte — `src/integrations/whatsappOficial.ts`
```ts
import crypto from 'node:crypto';
const BASE = (process.env.ROMATEC_CRM_PONTE_URL || 'https://romateccrm.com').replace(/\/+$/, '') + '/api/integracoes/whatsapp-oficial';
const segredo = () => (process.env.ROMATEC_CRM_PONTE_SECRET ?? '').trim();
export const ponteAtiva = () => process.env.WHATSAPP_VIA_PONTE === '1' && !!segredo();

function cabecalhos(conteudo: string) {
  const ts = String(Math.floor(Date.now() / 1000));
  const sig = crypto.createHmac('sha256', segredo()).update(`${ts}.${conteudo}`).digest('hex');
  return { 'X-Romatec-Origem': 'zayra', 'X-Romatec-Timestamp': ts, 'X-Romatec-Signature': sig };
}

export async function enviarPelaPonte(p: { telefone: string; tipo?: 'texto'|'documento'|'imagem'|'audio'; texto?: string; arquivoBase64?: string; mime?: string; nomeArquivo?: string; legenda?: string; referencia?: string }) {
  const corpo = JSON.stringify(p);
  const r = await fetch(`${BASE}/enviar`, { method: 'POST', headers: { 'Content-Type': 'application/json', ...cabecalhos(corpo) }, body: corpo, signal: AbortSignal.timeout(60_000) });
  const j: any = await r.json().catch(() => ({}));
  if (!r.ok || !j.ok) throw new Error(`Ponte WhatsApp oficial HTTP ${r.status}: ${j.erro ?? 'sem detalhe'}`);
  return j as { ok: true; via: string; waId: string };
}

export async function mensagensDaPonte(f: { desde?: string; telefone?: string; limite?: number } = {}) {
  const q = new URLSearchParams(Object.entries(f).filter(([, v]) => v != null && v !== '').map(([k, v]) => [k, String(v)]));
  const caminho = `/api/integracoes/whatsapp-oficial/mensagens${q.toString() ? `?${q}` : ''}`;
  const r = await fetch(`${BASE.replace(/\/api\/integracoes\/whatsapp-oficial$/, '')}${caminho}`, { headers: cabecalhos(caminho), signal: AbortSignal.timeout(30_000) });
  const j: any = await r.json().catch(() => ({}));
  if (!r.ok || !j.ok) throw new Error(`Ponte WhatsApp oficial HTTP ${r.status}: ${j.erro ?? 'sem detalhe'}`);
  return j.mensagens as { id: number; telefone: string; nome: string | null; direcao: 'in'|'out'; texto: string; status: string | null; erro: string | null; referencia: string | null; em: string }[];
}
```

### 2. Desvio nos envios para terceiros — `src/integrations/whatsapp.ts`
Liga com **`WHATSAPP_VIA_PONTE=1`** (desligado = comportamento atual, Z-API). Quando ligado:
- `sendReply(to, message)` **quando `to` não é o número do José** (`CEO_WHATSAPP_PHONE` / número da conversa com a ZAYRA) → `enviarPelaPonte({ telefone: to, tipo: 'texto', texto: message })`. Para o José, segue Z-API.
- `sendDocument(to, base64, fileName, ext)` (terceiros) → `tipo: 'documento'`, `mime` pela extensão (`application/pdf` etc.).
- `sendImage(to, imageUrl, caption)` (terceiros) → baixar a imagem, `tipo: 'imagem'`, `arquivoBase64`, `mime`.
- `sendAudio` / `enviarAudioTTS` (terceiros) → **converter MP3 do Edge TTS para OGG/Opus mono** antes (ffmpeg: `-ac 1 -ar 48000 -c:a libopus -b:a 32k -f ogg`), `tipo: 'audio'`, `mime: 'audio/ogg'`. Sem ffmpeg, mandar `audio/mpeg` (chega como arquivo, não como mensagem de voz).
- `sendButtonActions` e `sendLocation` para terceiros: a ponte não tem botões/localização → mandar como texto (opções numeradas / link do Google Maps `https://maps.google.com/?q=lat,lon`).
- Registrar em log `[Ponte] via=<via> waId=<id> ref=<referencia>`; em erro, **não** cair automaticamente para a Z-API (evita mandar duas vezes); registrar a falha no lugar onde hoje se registra falha de envio (ex.: fila do PA `filaWhatsapp`) com a mensagem do erro.
- Preencher `referencia` sempre que houver id (aviso do PA, recibo, cobrança).

### 3. Painel do administrador — "WhatsApp oficial (mensagens da ZAYRA)"
- Rota protegida (só admin, mesmo `credentials: 'include'` / cookie `zayra_auth` das outras rotas): `GET /api/admin/whatsapp-oficial?desde=&telefone=` que chama `mensagensDaPonte` e devolve a lista.
- Tela em `src/public/` (mesmo estilo da gestão): lista agrupada por telefone (nome, última mensagem, hora), conversa à direita com balões entrada/saída, situação de cada envio (enviada · entregue · lida · **não chegou** + motivo) e a referência. Atualiza a cada 10 s. Filtro por telefone e período (padrão 30 dias). No celular, lista e conversa em telas separadas.
- Responder **não** é feito aqui: responder é na Caixa de entrada do CRM (aba Número oficial). Colocar um botão "Responder no CRM" que abre `https://romateccrm.com/caixa-entrada`.

### 4. Testes
- Assinatura: `cabecalhos()` gera HMAC igual a `crypto.createHmac('sha256', s).update(`${ts}.${corpo}`)`.
- `WHATSAPP_VIA_PONTE` desligado → `sendReply` usa Z-API (mock); ligado e destino ≠ José → chama a ponte (mock de `fetch`); destino = José → Z-API.
- Erro 401/502 da ponte vira erro legível e não chama a Z-API.
- `npm run typecheck` e `npm test` limpos; **bump de versão no `package.json`** no mesmo commit (regra do CLAUDE.md).

### 5. Variáveis (Railway da ZAYRA)
| Variável | Valor |
|---|---|
| `WHATSAPP_VIA_PONTE` | `1` para ligar |
| `ROMATEC_CRM_PONTE_SECRET` | mesmo valor de `ZAYRA_INTEGRACAO_SECRET` no CRM |
| `ROMATEC_CRM_PONTE_URL` | opcional, padrão `https://romateccrm.com` |

## Regras
- Mensagens individuais e com controle humano; nada de disparo em massa pelo número oficial.
- Não imprimir segredos nem tokens em log.
- Texto para quem não escreveu nas últimas 24 h chega numa mensagem só, sem quebras de linha — escreva avisos curtos.
