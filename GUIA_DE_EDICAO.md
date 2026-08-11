# Guia de edição do Dashboard Avenida 105

## 1. Alterar os dados (maneira recomendada)
Edite somente as células amarelas da sua planilha Google Sheets. Não altere os nomes das abas nem os cabeçalhos da primeira linha.

- `Config`: nome do projeto, data, responsável e imagem de capa.
- `AvancoFisico_Semanal`: Semana, Previsto e Realizado.
- `AvancoFisico_Acumulado`: Mês, Previsto e Realizado.
- `FluxoFinanceiro_Semanal`: Semana, Pedido e Aprovado.
- `FluxoFinanceiro_Trimestral`: Mês, Previsto e situação.
- `CurvaS`: valores físicos e financeiros.
- `AtividadesSemanais_Pontos`: item, descrição, responsável e status.
- `AtividadesSemanais_Fotos`: título e link público da foto.
- `Contratacoes`, `Concessionarias`, `Canteiro_Funcionarios`, `Canteiro_Layout` e `Rocontec`: atualizam as respectivas áreas.

Percentuais podem ser digitados como `12%` ou `0,12`. Valores financeiros podem ser números ou moeda.

## 2. Alterar imagens
### Foto de capa
1. Envie a imagem ao Google Drive.
2. Compartilhe como “Qualquer pessoa com o link — Leitor”.
3. Copie o link.
4. Na aba `Config`, cole o link na linha `ImagemCapa`.

### Fotos semanais
Na aba `AtividadesSemanais_Fotos`, crie uma linha com `Titulo` e `URL`. Uma linha corresponde a uma foto.

### Layout do canteiro
Na aba `Canteiro_Layout`, substitua o link da coluna `URL`.

## 3. Alterar gráficos sem mexer no código
Os gráficos são automáticos. Para acrescentar uma semana ou mês, adicione uma nova linha na aba correspondente. Mantenha os mesmos cabeçalhos.

## 4. Alterar textos e seções do site
Abra `index.html` com o Bloco de Notas ou Visual Studio Code. Procure o texto desejado, altere e salve. Depois publique novamente a pasta no Netlify.

## 5. Alterar cores
Abra `style.css`. No início do arquivo existem as variáveis:
- `--navy`: menu e fundo principal;
- `--blue`: cor principal;
- `--cyan`: cor de destaque;
- `--bg`: fundo da página.

Substitua apenas o código hexadecimal, por exemplo `#1547a8`.

## 6. Alterar tipo ou cores dos gráficos
Abra `script.js` e procure:
- `chart-weekly` — avanço semanal;
- `chart-cumulative` — avanço acumulado;
- `chart-scurve` — Curva S;
- `chart-fin-weekly` — financeiro semanal;
- `chart-workers` — funcionários.

`'bar'` cria colunas e `'line'` cria linhas. As cores aparecem em `borderColor` e `backgroundColor`.

## 7. Republicar após mudar arquivos
No Netlify, abra o site, vá a **Deploys** e arraste novamente a pasta atualizada. Alterações feitas apenas na planilha não precisam de nova publicação.

## 8. Controle administrativo (taxa/folha)
Os dados da aba `Rocontec` não aparecem mais direto na página — eles ficam em um pop-up
acessível pelo botão discreto "Controle administrativo", no rodapé do site. Para atualizar
os valores, edite a aba `Rocontec` normalmente; o conteúdo do pop-up é atualizado sozinho.

## 9. Erros comuns
- “Índice de C:\...” significa que a pasta foi aberta no navegador. Clique em `index.html` ou publique no Netlify.
- Fotos não aparecem: confirme o compartilhamento público no Drive.
- Dados antigos: aguarde alguns minutos após editar a planilha publicada e clique em “Atualizar”.
- Gráfico vazio: preencha os valores na aba correspondente e não modifique os cabeçalhos.
