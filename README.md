# Crescer Brincando

Site de apresentação do aplicativo em desenvolvimento. A demonstração e as ferramentas são gratuitas e funcionam no navegador. Não há cadastro, lista de espera, pagamentos ou envio de dados para serviços de marketing.

[Abrir o site](https://vsbrj.github.io/cascalhoquest-site/) · [Quadro semanal](https://vsbrj.github.io/cascalhoquest-site/quadro-de-rotina/) · [Avatar](https://vsbrj.github.io/cascalhoquest-site/avatar/)

## Desenvolvimento e publicação

Use Python 3.10 ou mais recente na raiz do projeto. Não há etapa de instalação nem dependências de servidor em produção.

```sh
python3 scripts/validate.py
python3 scripts/smoke.py
python3 -m http.server 8000 --bind 127.0.0.1
```

Abra [a cópia local](http://127.0.0.1:8000/). O teste de interface requer Google Chrome ou Chromium na busca de executáveis e usa um servidor local temporário. O GitHub Actions valida cada pull request e publica após as verificações na branch `main`. Só o HTML público, os diretórios das páginas, os recursos, o sitemap e o arquivo de rastreamento entram no pacote.

No GitHub Pages, mantenha os caminhos relativos à subpasta do projeto. Ao migrar para domínio próprio, atualize as URLs absolutas dos metadados, sitemap, robots e a base de validação. O robots.txt efetivo do host fica na raiz da origem. O arquivo desta publicação em subpasta não altera regras da raiz.

## Páginas e testes manuais

- Acesse a [rotina da manhã](https://vsbrj.github.io/cascalhoquest-site/rotina-antes-da-escola/) e o [guia de telas](https://vsbrj.github.io/cascalhoquest-site/tempo-de-tela/). Os botões devem abrir a demonstração ou o quadro no cenário correspondente.
- Deixe uma missão fora da lista, devolva outra para nova tentativa e aprove. Compare gastar, guardar e desativar moedas. Apenas a seleção inicial segue para o quadro por meio dos parâmetros `rotina` e `itens`.
- Na [simulação financeira](https://vsbrj.github.io/cascalhoquest-site/educacao-financeira-infantil/), varie o saldo e a meta. O cálculo arredonda as semanas para cima, sem juros ou valores reais.
- No quadro, edite e reordene as linhas, inclua o fim de semana e abra a impressão A4. O PDF é gerado pela opção de impressão do aparelho. O texto editado fica em memória. Apenas o avatar possui salvamento local opcional.

## Privacidade e avaliação

O evento local `cb:acao` serve para acompanhar um teste de uso no próprio navegador. Sua carga contém o nome da ação e o canal de origem de uma lista restrita. O site não armazena esses eventos, não lê a lista de contatos e não envia as edições do quadro. O compartilhamento depende de uma ação do visitante e usa somente o endereço canônico.

Para avaliar o percurso em sessões acompanhadas, diferencie clique na demonstração, início, aprovação, conclusão, acesso ao quadro, primeira marcação ou pedido válido de impressão e solicitação de impressão. O pedido de impressão não confirma que o PDF foi salvo. Não há contagem automática de visitas, pessoas ou assinaturas.

## Recursos

Ilustrações do projeto original. Arquivos latinos WOFF2 de Fredoka, Nunito Sans e Pixelify Sans distribuídos por [Fontsource](https://github.com/fontsource/font-files). Licenças SIL OFL em `assets/fonts/`.

## Descoberta e acompanhamento

[Central de guias](https://vsbrj.github.io/cascalhoquest-site/guias/) · [Mapa das páginas](https://vsbrj.github.io/cascalhoquest-site/sitemap.xml)

Após cada publicação, a etapa de diagnóstico consulta a raiz da hospedagem e confirma a URL canônica das páginas. Ela não representa visitas reais dos rastreadores. A ferramenta de inspeção do Google e o Bing Webmaster Tools exigem propriedade verificada pelo responsável.

Para avaliar descoberta, acompanhar semanalmente impressões e cliques por consulta e página no Search Console, além das páginas citadas e citações no relatório de desempenho de IA do Bing, quando disponível. Comparar períodos de 28 dias e registrar a data de cada alteração. Distinguir visitas de citações e conferir o contexto de cada resposta antes de atribuir um resultado à mudança.
