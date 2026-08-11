# Dashboard AVENIDA 105 — pronto para publicar

Esta pasta é uma cópia do dashboard SCIC, com todos os textos, título e nomes de arquivo já
trocados para "Avenida 105". Design, cores e tipografia foram mantidos 100% iguais.

## ⚠️ Antes do deploy — passo a passo obrigatório

Existem pendências que **você precisa resolver antes de publicar**. Elas estão mantidas como
placeholders funcionais para você substituir com calma.

### 1. Concluir a conexão com o Google Sheets (planilha já identificada)
O `sheets.js` já está apontando para a planilha **"V2.0 dashboard avenida"**
(`SPREADSHEET_ID = 1GecjOAxBfCJG7r5K0RsXuzmVMECZKT6bzRrjO2bWVoY`) e o GID da aba `Config` já
foi confirmado e preenchido (`1629804239`). Falta apenas completar o GID das outras 11 abas —
não é possível obter esses números automaticamente, então siga:

1. Abra a planilha: https://docs.google.com/spreadsheets/d/1GecjOAxBfCJG7r5K0RsXuzmVMECZKT6bzRrjO2bWVoY/edit
2. Confirme o compartilhamento como "Qualquer pessoa com o link — Leitor" (**Compartilhar**,
   canto superior direito) — é assim que o dashboard consegue ler os dados sem precisar de
   "Publicar na Web".
3. Clique em cada uma das abas (`AvancoFisico_Semanal`, `AvancoFisico_Acumulado`,
   `FluxoFinanceiro_Semanal`, `FluxoFinanceiro_Trimestral`, `CurvaS`,
   `AtividadesSemanais_Pontos`, `AtividadesSemanais_Fotos`, `Contratacoes`, `Concessionarias`,
   `Canteiro_Funcionarios`, `Canteiro_Layout`, `Rocontec`) e copie o número que aparece depois
   de `gid=` no final da URL do navegador.
4. Abra `sheets.js` e substitua cada `"COLOQUE_AQUI_O_GID_..."` pelo gid correspondente (o
   nome depois de `GID_` já indica a aba).
5. Preencha as células da aba `Config` e das demais abas com os dados reais da obra (veja
   `GUIA_DE_EDICAO.md`).

Enquanto os GIDs não forem preenchidos, o dashboard abre normalmente usando os dados de
exemplo (`sample-data.js`) e mostra o aviso de "cópia de segurança".

### 2. Trocar os documentos em PDF
Três painéis ainda apontam para PDFs da obra SCIC (mantidos como placeholder para não quebrar
o layout):
- `assets/relatorio-gescorp-av105.pdf` (+ `relatorio-gescorp-av105-thumb.jpg`)
- `assets/ata-reuniao-av105.pdf` (+ `ata-reuniao-av105-thumb.jpg`)
- `assets/projeto-perfis-revisado.pdf` (+ `projeto-perfis-revisado-thumb.jpg`)

Substitua esses 6 arquivos pelos documentos e miniaturas reais da Avenida 105, mantendo
exatamente os mesmos nomes de arquivo (ou, se usar outros nomes, atualize as referências
correspondentes em `index.html`, seção "Acompanhamento administrativo").

> O painel "Projeto" (antigo "Projeto Perfis Revisado") sempre aponta para
> `assets/projeto-perfis-revisado.pdf`. Para atualizar o PDF semanalmente, basta subir um
> novo arquivo com esse mesmo nome no Netlify — não é preciso mexer no `index.html`.

### 3. Trocar os logos de parceiros
A seção "PARCEIROS" na capa usa 2 imagens placeholder:
`assets/logo-parceiro-1.png` e `assets/logo-parceiro-2.png`. Substitua pelos logos reais dos
parceiros da Avenida 105 (mantendo os mesmos nomes de arquivo) e ajuste o texto
`alt="Parceiro 1"` etc. em `index.html` para o nome de cada parceiro. Se a Avenida 105 não
tiver parceiros externos, você pode remover a tag `<aside class="partners-card">...</aside>`
inteira em `index.html`.

### 4. Controle administrativo (taxa/folha) e Controle de MTR CETESB
O painel "Rocontec — Taxa administrativa e folha" não aparece mais direto na página: ele foi
para um pop-up discreto, acessível pelo botão "Controle administrativo" no rodapé do site. Os
dados continuam vindo da aba `Rocontec` da planilha normalmente.

O antigo botão "Controle Terraplanagem" do menu superior foi substituído por "Controle de MTR
CETESB", que abre https://mtr.cetesb.sp.gov.br/#/inicio em uma nova aba.

## Publicação no Netlify
1. Extraia o ZIP (se ainda não fez).
2. Acesse https://app.netlify.com/drop
3. Arraste a pasta `dashboard-avenida-105` inteira para a página.
4. Abra o endereço `.netlify.app` criado.

Não abra a pasta pelo navegador. Para teste local, dê dois cliques no arquivo `index.html`.

## Atualização
Os dados são lidos da planilha publicada a cada abertura e a cada 5 minutos. Se o Google
Sheets estiver temporariamente indisponível, o painel mostra uma cópia de segurança.

Leia `GUIA_DE_EDICAO.md` para alterar dados, imagens, gráficos, cores e textos.
