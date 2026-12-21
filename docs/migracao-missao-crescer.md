# Migração controlada: Missão Crescer

Roteiro de publicação aprovado em 21/12/2026.

## Ativação em 21/12/2026

O GitHub Pages confirmou a associação de `missaocrescer.com.br`, a verificação DNS e o HTTPS obrigatório. Para uma republicação completa, iniciar uma **nova execução** em Actions → Run workflow na main. Repetir a etapa de preparação na mesma execução pode criar dois artefatos `github-pages` e impedir a publicação. Validar o resultado no job discovery antes de distribuir os links.

## Diagnóstico anterior à ativação

- Base auditada: `main`, commit `5de155fa43951cb9a632e015fc4587be061926bd` (17/12/2026). Site estático com GitHub Actions e 10 páginas indexáveis. O estúdio incorporado é noindex.
- Consulta pública Google Public DNS em 21/12/2026: NS `boyd.ns.cloudflare.com.` e `pola.ns.cloudflare.com.`; A `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`; AAAA `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153`; `www` CNAME `vsbrj.github.io.`. TTL público dos A/AAAA/CNAME: 300 s. Os valores coincidem com os recomendados pelo GitHub Pages. MX: `0 .` (null MX, não anunciado para recebimento de e-mail). Não alterar MX/TXT ou configurar e-mail nesta entrega.
- A tentativa pública de abrir `https://missaocrescer.com.br/` encontrou falha de protocolo HTTP/2 no navegador; isso não prova ausência de certificado, nem permite afirmar que o domínio está publicado. Painéis privados de Registro.br e GitHub Pages não estavam autenticados; configuração de Custom domain, propriedade verificada e Enforce HTTPS precisam ser conferidas pelo titular.
- Não há necessidade de trocar nameservers ou regravar registros web que já estão corretos. Verificar no painel Cloudflare se estão DNS only, sem registros conflitantes nem wildcard.
- O Pages utiliza um workflow personalizado de Actions. Nesse modo CNAME no código é ignorado; a associação fica no Settings → Pages.

Evidência pública: [A](https://dns.google/resolve?name=missaocrescer.com.br&type=A) · [AAAA](https://dns.google/resolve?name=missaocrescer.com.br&type=AAAA) · [NS](https://dns.google/resolve?name=missaocrescer.com.br&type=NS) · [WWW](https://dns.google/resolve?name=www.missaocrescer.com.br&type=CNAME) · [MX](https://dns.google/resolve?name=missaocrescer.com.br&type=MX).

## Decisão: um endereço canônico, sem mudar os caminhos

Canônica: `https://missaocrescer.com.br/` (sem www). As URLs antigas devem redirecionar permanentemente para a correspondente, não todas para a home. O alias www deve redirecionar para o domínio principal. Manter parâmetros (rotina, itens, faixa, objetivo e UTM), âncoras, arquivos públicos e navegação relativa.

| Antes (prefixo: https://vsbrj.github.io/cascalhoquest-site/) | Depois (prefixo: https://missaocrescer.com.br/) |
| --- | --- |
| / | / |
| guias/ | guias/ |
| tarefas-infantis-por-idade/ | tarefas-infantis-por-idade/ |
| recompensas-para-criancas/ | recompensas-para-criancas/ |
| aplicativo-de-tarefas-infantis/ | aplicativo-de-tarefas-infantis/ |
| rotina-antes-da-escola/ | rotina-antes-da-escola/ |
| tempo-de-tela/ | tempo-de-tela/ |
| educacao-financeira-infantil/ | educacao-financeira-infantil/ |
| avatar/ | avatar/ |
| quadro-de-rotina/ | quadro-de-rotina/ |

O redirecionamento servidor-a-servidor é responsabilidade do GitHub Pages após configurar domínio próprio. Não usar JS ou meta refresh como substituto de 301/308. O teste pós-deploy irá exigir um redirect permanente direto de cada URL antiga e do alias www para a nova; se o Pages não cumprir, pausar e revisar a arquitetura antes de divulgar. Preservar os redirects por pelo menos 1 ano, idealmente indefinidamente.

## Marca, SEO e GEO

- Apenas o nome e URLs mudam; CSS, fontes, ilustrações, identidade voxel, favicon, capa social, descrição, títulos temáticos, CTA, dados fictícios, 72 tarefas, 24 modelos, 18 recompensas e ferramentas continuam.
- Nas 10 páginas: title, application-name, OG, Twitter, canonical, JSON-LD de Organization, WebSite, página, Article, WebApplication, breadcrumbs e links de entidades atualizados. O nome anterior é apenas alternateName e constará em uma pergunta na home para ligar buscas históricas à nova marca. Manter datas originais dos artigos, autoria e fontes externas. Não criar dados estruturados de avaliações, depoimentos, ofertas ou disponibilidade inexistentes.
- Sitemap e robots.txt passam ao endereço próprio, na raiz efetiva. Não bloquear rastreadores de busca em robots. A indexação do estúdio interno continua vedada por meta noindex. O diagnóstico de descoberta lê Googlebot, bingbot e OAI-SearchBot; não é garantia de indexação ou citação de IA.
- A mudança pode gerar oscilações nas buscas. Não combinar esta alteração com redesign, troca de slugs, expansão de conteúdo ou alterações de precificação.
- A origem mudou: preferências salvas em localStorage do avatar antigo não são acessíveis no domínio novo (segurança do navegador); chave interna mantida, PNGs já baixados permanecem. Aviso na FAQ. Não copiar dados de crianças entre origens, nem criar captura de dados para migrar preferências.
- Compatibilidade dos eventos `cb:acao` e `cbEvent`, parâmetros da demonstração, quadro, impressão, avatar 3D e nome do PNG atualizado. Links compartilhados usam a nova canônica, sem UTM nem dados de crianças. Não adicionar analytics, pixels ou listas de espera; não prometer o aplicativo pronto.

## Roteiro de corte (somente após aprovação)

1. Registrar baseline dos relatórios Search Console/Bing, sitemaps, cliques/impressões por página e URL antiga; guardar configuração Pages e zona DNS (sem expor tokens).
2. Revisar o PR e confirmar que testes CI passaram. Ao fazer merge, o workflow publica a marca no endereço ativo. Sem domínio associado, somente o artefato mantém URLs antigas. Se houver outro domínio ou falhar a validação HTTPS da nova origem, a publicação para antes do deploy.
3. Em GitHub → Settings do usuário → Pages, verificar domínio por TXT _github-pages-challenge-vsbrj conforme o valor gerado pelo GitHub; não inventar valor. Manter TXT de verificação. Revisar DNS Cloudflare e não usar proxy/wildcard. Manter registros de e-mail independentes (iCloud+, se configurado futuramente).
4. Em [Settings → Pages do repositório](https://github.com/vsbrj/cascalhoquest-site/settings/pages), confirmar Source GitHub Actions, associar `missaocrescer.com.br` como Custom domain. Aguardar DNS check, emissão do certificado, habilitar Enforce HTTPS. A associação pode redirecionar as URLs antigas antes da publicação; fazer em janela controlada, sem anunciar o domínio até validação. Não alterar outros sites do usuário.
5. Após a associação, executar o workflow manualmente em `main` para publicar todas as URLs novas.
6. Validar a etapa discovery: 10/10 canônicas, sitemap e robots na raiz, ausência de bloqueio por meta/X-Robots-Tag, 301/308 para as 10 antigas e 10 www, parâmetros. Confirmar também HTTP → HTTPS, site com e sem www, imagens, fontes, compartilhamento e deep links em mobile. Não anunciar se qualquer item falhar. Subir novamente após corrigir (a etapa discovery apenas diagnostica; não reverte).
7. Verificar nova propriedade de domínio no Google Search Console pelo TXT, enviar o sitemap novo, inspecionar as 10 URLs. Manter propriedade anterior e observar cobertura. **Não usar Change of Address para todo vsbrj.github.io**: origem é apenas a subpasta de um host potencialmente compartilhado; a ferramenta é restrita a propriedades de domínio/subdomínio. Usar redirecionamentos, inspeção e sitemap novo. Adicionar/verificar o domínio no Bing Webmaster Tools; enviar sitemap. Conferir regras e citações quando o relatório estiver disponível.
8. Atualizar links de bios, materiais, QR codes, assinaturas, campanhas, postagens fixadas e documentação/segundo cérebro após validação. Evitar distribuir links antes do go-live.

## Marketing: conservar funil e intenção de busca

O funil existente (conteúdo/guia → demonstração → quadro grátis → uso em família → convite ao piloto) não muda. Atualizar somente a marca e destino. Exemplos de links novos para distribuição após o corte:

| Canal/peça | Destino sugerido |
| --- | --- |
| Instagram / volta às aulas | https://missaocrescer.com.br/rotina-antes-da-escola/?utm_source=instagram&utm_medium=social&utm_campaign=volta_as_aulas |
| Facebook / quadro de rotina | https://missaocrescer.com.br/quadro-de-rotina/?utm_source=facebook&utm_medium=social&utm_campaign=rotina_em_familia |
| WhatsApp / indicação | https://missaocrescer.com.br/?utm_source=whatsapp&utm_medium=referral&utm_campaign=rotina_em_familia |
| Pinterest / modelo por idade | https://missaocrescer.com.br/tarefas-infantis-por-idade/?utm_source=pinterest&utm_medium=social&utm_campaign=rotina_em_familia |
| YouTube / moedas | https://missaocrescer.com.br/educacao-financeira-infantil/?utm_source=youtube&utm_medium=social&utm_campaign=educacao_financeira |
| Google / campanha futura | https://missaocrescer.com.br/quadro-de-rotina/?utm_source=google&utm_medium=cpc&utm_campaign=rotina_em_familia |

UTM é lida localmente no ingresso de cada página; não há persistência entre páginas, contagem de conversões ou coleta de dados. Manter o princípio de privacidade e discutir mensuração/consentimento em tarefa separada antes de qualquer coleta. Acompanhar semanalmente, e comparar períodos de 28 dias: tráfego orgânico, cliques/impressões e CTR por consulta/página, indexação, erros 404, cobertura do sitemap, citações de IA por página/contexto quando disponível. Diferenciar tráfego de citações e sessões acompanhadas das estatísticas de busca. Sem prometer ranking.

## Rollback

Antes de divulgar o domínio: se teste falhar, interromper publicidade/campanhas, suspender novos deploys e corrigir. Se for preciso voltar a servir o conteúdo antigo, reverter o commit de migração e publicar o snapshot anterior somente após restaurar a configuração anterior de Pages; avaliar DNS junto com o titular para não deixar registros apontando para Pages sem domínio associado (risco de takeover). Não deixar sitemap e canônicas contraditórios. Se a migração já estiver indexada, preferir corrigir no novo domínio em vez de reverter às pressas, preservar o domínio registrado e seus redirects. Não fazer rollback automático, que poderia afetar outros serviços.

## Referências técnicas

- [GitHub: domínio personalizado](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site)
- [GitHub: verificar domínio](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages)
- [Google: migração com alteração de URLs](https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes)
- [Google: Change of Address](https://support.google.com/webmasters/answer/9370220)
