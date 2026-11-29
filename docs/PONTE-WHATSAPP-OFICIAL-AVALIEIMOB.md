# AvalieImob — enviar pelo WhatsApp oficial da Romatec via ponte do CRM

> Cole este arquivo na sessão do AvalieImob e peça: **"implementa esta especificação, com testes, bump do build-number e entrada no releases.json (publico: interno)"**.

## Objetivo
1. As mensagens **da plataforma e da conta do dono (Romatec, `OWNER_EMAIL`)** passam a sair pelo **número oficial da Romatec (+55 99 9 9181-6426, WhatsApp Business API da Meta)**, e não mais pela Z-API global.
2. No painel administrativo, o dono vê **o histórico dessas mensagens** (o que o AvalieImob enviou pelo número oficial, situação de entrega e as respostas).

## O que NÃO muda (muito importante)
- **Assinante com a própria integração (BYOK, `db.integracoes` do usuário)** continua mandando pelo número dele (Z-API ou Meta próprios). O número oficial da Romatec **não** pode ser usado para clientes de outros assinantes.
- **Prospecção por WhatsApp** (`routes/prospeccao.py`, 1–2/dia para imobiliárias que nunca falaram com a Romatec) **fica na Z-API**: mensagem fria pelo número oficial sai como modelo de Marketing e derruba a qualidade do número. Não migrar.
- Recebimento: o webhook de entrada do número oficial é do CRM. Respostas ao número oficial **não** chegam no AvalieImob — aparecem no histórico (GET abaixo) e se responde pela Caixa de entrada do CRM.

## Quando usar a ponte
Usar a ponte quando **todas** forem verdade:
1. `WHATSAPP_VIA_PONTE=1` e `ROMATEC_CRM_PONTE_SECRET` configurados;
2. o envio é da **plataforma** (avisos do sistema: lead da calculadora para o dono, aviso de trial, resumo de leads, encaminhamento do robô de atendimento) **ou** do usuário dono (`OWNER_EMAIL`) — PTAM, recibo, contrato, garantia, proposta, geo/ONR enviados pela conta da Romatec;
3. o usuário **não** tem integração própria configurada (se tiver, respeitar a dele).

Ponto único de decisão: em `services/integracoes_util.carregar_integracoes(db, uid, fallback_zapi=True)` hoje cai no Z-API global como fallback. Criar o provedor `"romatec_oficial"` retornado quando as condições acima valerem, e fazer os envios checarem esse provedor.

## Contrato da ponte (já está no ar no CRM, v1.217.0+)

Base: `https://romateccrm.com/api/integracoes/whatsapp-oficial`

Cabeçalhos em toda chamada:
| Cabeçalho | Valor |
|---|---|
| `X-Romatec-Origem` | `avalieimob` |
| `X-Romatec-Timestamp` | segundos Unix |
| `X-Romatec-Signature` | HMAC-SHA256 **hex** de `f"{ts}.{conteudo}"` com o segredo |

- `conteudo` no **POST** = corpo JSON bruto, exatamente o enviado (gere a string uma vez e use-a para assinar e enviar).
- `conteudo` no **GET** = caminho + query, ex.: `/api/integracoes/whatsapp-oficial/mensagens?desde=2026-11-01`.
- Janela ±300 s. Mesmo esquema HMAC do provisionamento CRM→AvalieImob que já existe (`routes/integracoes_romatec.py`).
- Segredo: **reusar o mesmo** do SSO — no AvalieImob `ROMATEC_CRM_INTEGRACAO_SECRET`; no CRM `AVALIEIMOB_INTEGRACAO_SECRET` (já têm o mesmo valor). Nada a criar.

### POST `/enviar`
```json
{ "telefone": "99991112222", "tipo": "documento", "arquivoBase64": "…", "mime": "application/pdf", "nomeArquivo": "PTAM-2026-0012.pdf", "legenda": "Seu laudo", "referencia": "PTAM-2026-0012" }
```
- `tipo`: `texto` (padrão, campo `texto`, até 4.000 caracteres) | `documento` | `imagem` | `audio`. Mídia até **12 MB** (PDF maior: mandar o **link público** do documento por `texto`).
- Resposta 200: `{ "ok": true, "via": "texto"|"modelo"|"midia"|"pendente", "waId": "wamid…" }`
  - `modelo`: pessoa sem conversa nas últimas 24 h → saiu pelo modelo aprovado `aviso_romatec` (texto numa mensagem só; quebras de linha viram " · ").
  - `pendente`: arquivo para quem está fora da janela → a pessoa recebeu "Temos o documento X para você. Responda esta mensagem para receber." e o PDF sai sozinho quando ela responder (até 7 dias). Mostre isso ao usuário: "Enviado — o arquivo chega quando o cliente responder".
- Erros: 400 dados · 401 assinatura/horário · 502 Meta recusou · 503 ponte desligada. Corpo `{ "ok": false, "erro": "…" }`.

### GET `/mensagens?desde=ISO&telefone=&limite=`
`{ "ok": true, "mensagens": [ { id, telefone, nome, direcao: "in"|"out", texto, status, erro, referencia, em } ] }` — envios **do AvalieImob** + **respostas** dos mesmos telefones. Códigos mascarados.

## Implementação no AvalieImob

### 1. `backend/services/whatsapp_oficial.py` (novo, sem `from __future__`)
```python
import hashlib, hmac, json, os, time
import httpx

BASE = (os.environ.get("ROMATEC_CRM_PONTE_URL") or "https://romateccrm.com").rstrip("/")
CAMINHO = "/api/integracoes/whatsapp-oficial"

def _segredo() -> str:
    return (os.environ.get("ROMATEC_CRM_INTEGRACAO_SECRET") or "").strip()

def ponte_ativa() -> bool:
    return os.environ.get("WHATSAPP_VIA_PONTE") == "1" and bool(_segredo())

def _cabecalhos(conteudo: str) -> dict:
    ts = str(int(time.time()))
    sig = hmac.new(_segredo().encode(), f"{ts}.{conteudo}".encode(), hashlib.sha256).hexdigest()
    return {"X-Romatec-Origem": "avalieimob", "X-Romatec-Timestamp": ts, "X-Romatec-Signature": sig}

class PonteErro(Exception):
    pass

async def enviar(telefone: str, *, tipo: str = "texto", texto: str | None = None, arquivo: bytes | None = None,
                 mime: str | None = None, nome_arquivo: str | None = None, legenda: str | None = None, referencia: str | None = None) -> dict:
    import base64
    corpo = {"telefone": telefone, "tipo": tipo, "referencia": referencia}
    if tipo == "texto":
        corpo["texto"] = texto
    else:
        corpo.update(arquivoBase64=base64.b64encode(arquivo).decode(), mime=mime, nomeArquivo=nome_arquivo, legenda=legenda)
    bruto = json.dumps({k: v for k, v in corpo.items() if v is not None}, ensure_ascii=False)
    async with httpx.AsyncClient(timeout=60) as c:
        r = await c.post(f"{BASE}{CAMINHO}/enviar", content=bruto.encode(), headers={"Content-Type": "application/json", **_cabecalhos(bruto)})
    j = r.json() if r.headers.get("content-type", "").startswith("application/json") else {}
    if r.status_code != 200 or not j.get("ok"):
        raise PonteErro(f"Ponte WhatsApp oficial HTTP {r.status_code}: {j.get('erro', 'sem detalhe')}")
    return j

async def mensagens(desde: str | None = None, telefone: str | None = None, limite: int | None = None) -> list:
    from urllib.parse import urlencode
    q = urlencode({k: v for k, v in {"desde": desde, "telefone": telefone, "limite": limite}.items() if v})
    caminho = f"{CAMINHO}/mensagens{'?' + q if q else ''}"
    async with httpx.AsyncClient(timeout=30) as c:
        r = await c.get(f"{BASE}{caminho}", headers=_cabecalhos(caminho))
    j = r.json() if r.headers.get("content-type", "").startswith("application/json") else {}
    if r.status_code != 200 or not j.get("ok"):
        raise PonteErro(f"Ponte WhatsApp oficial HTTP {r.status_code}: {j.get('erro', 'sem detalhe')}")
    return j["mensagens"]
```

### 2. Desvio nos envios
- `carregar_integracoes`: quando não há integração própria e (usuário é o dono **ou** o envio é da plataforma) e `ponte_ativa()` → `whatsapp_provider = "romatec_oficial"`.
- Nos pontos que hoje chamam `zapi_service.send_text` / `send_document_pdf` / `send_document` (são ~20; liste com `grep -rn "zapi_service\." backend`), criar um despacho único `services/whatsapp_envio.py` com `enviar_texto(cfg, telefone, texto, referencia=None)` e `enviar_pdf(cfg, telefone, pdf_bytes, nome, legenda, referencia=None)` que escolhe Z-API / Meta própria / `romatec_oficial` pelo `cfg`. Migrar os chamadores para o despacho (mudança mecânica; conferir cada um).
- `referencia` = número do documento (PTAM-AAAA-NNNN, recibo, GAR-…, ONR-…, PROP-…).
- PDF acima de 12 MB pela ponte → mandar `texto` com o **link público** do documento (os módulos já geram link público).
- Em erro da ponte: **não** repetir pela Z-API automaticamente (evita duplicidade); mostrar o erro ao usuário como hoje.
- `services/zapi_service` continua existindo (assinantes BYOK e prospecção).

### 3. Painel admin — "WhatsApp oficial"
- Rota `GET /admin/whatsapp-oficial?dias=30&telefone=` (`Depends(get_admin_user)`) → `whatsapp_oficial.mensagens(...)`.
- Tela `pages/admin/WhatsAppOficialAdmin.jsx`, item "WhatsApp oficial" no Sidebar (Administração): lista por telefone (nome, última mensagem, hora) + conversa (balões entrada/saída, situação: enviada · entregue · lida · **não chegou** + motivo, referência clicável quando for documento conhecido). Atualiza a cada 10 s. 390 px: lista e conversa em telas separadas.
- Responder é no CRM: botão "Responder no CRM" → `https://romateccrm.com/caixa-entrada`.

### 4. Testes (`tests/test_whatsapp_oficial.py`)
- HMAC: `_cabecalhos(corpo)` bate com `hmac.new(seg, f"{ts}.{corpo}", sha256).hexdigest()`.
- Escolha do provedor: assinante com Z-API própria → Z-API; dono sem integração + ponte ativa → `romatec_oficial`; ponte desligada → comportamento atual.
- Despacho `romatec_oficial` chama a ponte (httpx mockado) com `tipo`, `referencia` e base64 corretos; erro 502 vira mensagem legível e não chama Z-API.
- Prospecção continua chamando Z-API mesmo com a ponte ligada.

### 5. Variáveis (Railway do AvalieImob)
| Variável | Valor |
|---|---|
| `WHATSAPP_VIA_PONTE` | `1` para ligar |
| `ROMATEC_CRM_INTEGRACAO_SECRET` | já existe (mesmo do SSO) |
| `ROMATEC_CRM_PONTE_URL` | opcional, padrão `https://romateccrm.com` |

## Versionamento (CLAUDE.md do AvalieImob)
Incrementar `frontend/build-number.txt`, entrada no topo de `backend/data/releases.json` com `publico: "interno"` (painel administrativo), bump de `CACHEBUST`+`CACHEBUST_BACKEND`.

## Regras
- Número oficial só para a plataforma e para a conta da Romatec; nunca para clientes de outros assinantes.
- Mensagens individuais e com controle humano; nada de disparo em massa.
- Não imprimir segredos em log.
