# Colocar o Bom Jardims no mapa aberto (OpenStreetMap)

O Organic Maps, o OsmAnd, o Maps.me e vários GPS usam o **OpenStreetMap (OSM)**, um mapa feito por voluntários.
Cadastrar o condomínio lá faz o Bom Jardims aparecer nesses apps para qualquer pessoa, sem precisar do arquivo.

## Regra do OSM (importante)
- Só entra o que **existe no terreno hoje** e que você conferiu: portal, cerca, ruas internas já abertas.
- Rua que ainda é só projeto **não entra**. Quando for aberta, cadastra.
- Nada de propaganda: sem preço, telefone de vendas ou "lotes à venda" no nome.
- O desenho pode ser feito por cima da imagem de satélite do próprio editor ou do levantamento georreferenciado da Romatec (dado próprio).

## Passo a passo (uns 20 minutos, no computador)
1. Crie a conta em https://www.openstreetmap.org/user/new
2. Abra o local: https://www.openstreetmap.org/edit#map=17/-4.92877/-47.38099 (editor "iD", que abre no navegador).
3. **Portal:** clique em "Ponto", coloque no portal de entrada e escolha **Portão** (`barrier=gate`). Nome: `Portal Bom Jardims`.
4. **Área do condomínio:** clique em "Área", contorne o perímetro (a cerca) e escolha **Área residencial** (`landuse=residential`).
   Em "Nome" coloque `Condomínio de Chácaras Bom Jardims`. Se a entrada for controlada, acrescente a etiqueta `access=private`.
5. **Acesso:** confira se a estrada do Balneário Walter Figueiredo até o portal já existe no mapa. Se faltar um trecho, desenhe com "Linha" → **Via de acesso** (`highway=unclassified` ou `track`, se for de terra).
6. **Ruas internas abertas:** "Linha" → **Rua de serviço** (`highway=service`) com o nome da rua, se tiver placa.
7. Clique em **Salvar**, escreva no comentário: `Condomínio de Chácaras Bom Jardims, Açailândia/MA: portal, perímetro e acesso` e envie.

## Quando aparece nos apps
- No site do OpenStreetMap: em minutos.
- No Organic Maps: na próxima atualização dos mapas do app (em geral, algumas semanas). Depois, quem baixar o mapa do Maranhão já vê o condomínio.

## Enquanto isso
O CRM já entrega o **mapa offline** (`/bom-jardims/mapa-offline.kml`, botão nas páginas do Bom Jardims, da rota e de cada chácara),
com a rota, o portal e todas as chácaras: funciona no Organic Maps hoje, sem esperar o OSM.
