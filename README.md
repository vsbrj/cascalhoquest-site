# Missão Crescer

Site de apresentação do aplicativo em desenvolvimento. A demonstração e as ferramentas são gratuitas e funcionam no navegador. Não há cadastro, lista de espera, pagamentos ou anúncios.

[Abrir o site](https://missaocrescer.com.br/) · [Quadro semanal](https://missaocrescer.com.br/quadro-de-rotina/) · [Avatar](https://missaocrescer.com.br/avatar/)

## Desenvolvimento e publicação

Use Python 3.10 ou mais recente na raiz do projeto. Não há etapa de instalação nem dependências de servidor em produção.

```sh
python3 scripts/validate.py
python3 scripts/smoke.py
python3 -m http.server 8000 --bind 127.0.0.1
```

Abra [a cópia local](http://127.0.0.1:8000/). O teste de interface requer Google Chrome ou Chromium na busca de executáveis e usa um servidor local temporário. O GitHub Actions valida cada pull request e publica apenas após as verificações na branch `main`. O workflow consulta o domínio configurado no Pages e mantém as URLs públicas anteriores no artefato enquanto não houver associação. Só o HTML público, os diretórios das páginas, os recursos, o sitemap e o arquivo de rastreamento entram no pacote.

O endereço canônico planejado é `https://missaocrescer.com.br/` na raiz do host. A navegação e os recursos continuam relativos para funcionar também em uma cópia na subpasta anterior. O GitHub Pages é publicado por Actions; a associação do domínio é feita em Settings → Pages e não por um arquivo CNAME no repositório. Consulte [o roteiro de migração](docs/migracao-missao-crescer.md) antes de habilitar a publicação.

## Páginas e testes manuais

- Acesse a [rotina da manhã](https://missaocrescer.com.br/rotina-antes-da-escola/) e o [guia de telas](https://missaocrescer.com.br/tempo-de-tela/). Os botões devem abrir a demonstração ou o quadro no cenário correspondente.
- Deixe uma missão fora da lista, devolva outra para nova tentativa e aprove. Compare gastar, guardar e desativar moedas. Apenas a seleção inicial segue para o quadro por meio dos parâmetros `rotina` e `itens`.
- Na [simulação financeira](https://missaocrescer.com.br/educacao-financeira-infantil/), varie o saldo e a meta. O cálculo arredonda as semanas para cima, sem juros ou valores reais.
- No quadro, edite e reordene as linhas, inclua o fim de semana e abra a impressão A4. O PDF é gerado pela opção de impressão do aparelho. O texto editado fica em memória. Apenas o avatar possui salvamento local opcional.

## Privacidade e avaliação

O evento local `cb:acao` serve para acompanhar um teste de uso no próprio navegador. Sua carga contém o nome da ação e o canal de origem de uma lista restrita. Somente após consentimento do responsável, o GA4 recebe visualizações e nomes de ações de uma lista fechada. A tag não é carregada no estúdio incorporado. A escolha pode ser alterada no rodapé. Não há envio de edições ou contatos. O compartilhamento depende de uma ação do visitante e usa somente o novo endereço canônico. O canal UTM é lido da URL da página atual (sem persistência entre páginas). A chave interna de salvamento de avatar e a interface de eventos foram mantidas; dados locais do domínio antigo não podem ser lidos pelo domínio novo.

Para avaliar o percurso em sessões acompanhadas, diferencie clique na demonstração, início, aprovação, conclusão, acesso ao quadro, primeira marcação ou pedido válido de impressão e solicitação de impressão. O pedido de impressão não confirma que o PDF foi salvo. Os relatórios de visitas cobrem somente quem aceita a medição. Não há confirmação de assinatura.

## Recursos

Ilustrações do projeto original. Arquivos latinos WOFF2 de Fredoka, Nunito Sans e Pixelify Sans distribuídos por [Fontsource](https://github.com/fontsource/font-files). Licenças SIL OFL em `assets/fonts/`.

## Descoberta e acompanhamento

[Central de guias](https://missaocrescer.com.br/guias/) · [Mapa das páginas](https://missaocrescer.com.br/sitemap.xml)

Após cada publicação, a etapa de diagnóstico consulta a raiz da hospedagem e confirma a URL canônica das páginas. Ela não representa visitas reais dos rastreadores. A ferramenta de inspeção do Google e o Bing Webmaster Tools exigem propriedade verificada pelo responsável.

Para avaliar descoberta, acompanhar semanalmente impressões e cliques por consulta e página no Search Console, além das páginas citadas e citações no relatório de desempenho de IA do Bing, quando disponível. Comparar períodos de 28 dias e registrar a data de cada alteração. Distinguir visitas de citações e conferir o contexto de cada resposta antes de atribuir um resultado à mudança.
