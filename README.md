# Site de Filipe Martins Vono

Site estático, sem JavaScript, com perfil e artigos de endodontia.

- `config.mjs`: endereço do site, links e referências.
- `conteudo/artigos.mjs`: textos dos artigos.
- `build.mjs`: gera tudo em `docs/`, inclusive sitemap, robots.txt, llms.txt, feed e dados estruturados.
- `estatico/`: estilo, fontes e fotos.

Para gerar: `node build.mjs`. Não edite `docs/` à mão, porque a pasta é recriada a cada geração.

Para um domínio próprio, troque `SITE` em `config.mjs`, gere de novo e aponte o DNS para o GitHub Pages. O arquivo `CNAME` é criado sozinho.
