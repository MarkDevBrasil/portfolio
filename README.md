# MarkDevBrasil — Portfólio de cibersegurança

Portfólio estático em HTML, CSS e JavaScript. O painel SEC / LAB usa uma cena procedural em Three.js com React Three Fiber e Drei. GSAP ScrollTrigger conecta a rolagem à cena e aos títulos, e Lenis suaviza a rolagem por roda do mouse. A publicação usa o build estático do Vite.

## Executar

Use Node.js 22.12+ ou 20.19+ na série 20.

```sh
npm install
npm run dev
```

Abra <http://localhost:3000>. Para reproduzir a instalação registrada no lockfile, use `npm ci` no lugar de `npm install`.

```sh
npm run build
npm run preview
```

A prévia de produção geralmente abre em <http://localhost:4173>. Publique o conteúdo de `dist/` em um host estático.

## Arquivos

| Arquivo | Responsabilidade |
| --- | --- |
| `index.html` | Seções originais, preloader e ponto de montagem da cena, marcado dentro do painel SEC / LAB. |
| `css/style.css` | Estilos base, responsividade e paleta do portfólio. |
| `css/scene-3d.css` | Cortina de abertura, composição do painel e profundidade das capas dos projetos. |
| `js/content.js` | Textos e cinco projetos originais nas versões PT, EN e ES. |
| `js/main.js` | Navegação, filtros, diálogos, idioma, preferências de efeitos e som. |
| `js/experience.js` | Preloader, carregamento sob demanda e ativação dos efeitos. |
| `js/motion.js` | GSAP ScrollTrigger, Lenis e parallax das capas. |
| `js/scene-3d.jsx` | Escudo extrudado, circuitos, partículas, iluminação e renderização sob demanda. |
| `assets/` | Avatar, ícone do GitHub e ilustração WebP adaptada à paleta preta e vermelha. |
| `package.json` e `package-lock.json` | Scripts, dependências e versões registradas. |

## Carregamento e efeitos

O percentual representa três etapas concluídas. A imagem de fallback vale 20%, a importação da cena vale 35% e o primeiro quadro renderizado vale 45%. Se o WebGL estiver indisponível, a confirmação do fallback encerra a última etapa. A cortina some após o carregamento, ao iniciar uma interação ou após 2,8 segundos.

O escudo e seu entorno reagem ao cursor e à rolagem. O WebGL carrega quando o painel se aproxima da área visível e desenha quadros enquanto há movimento. Telas touch usam rolagem nativa e densidade de pixels limitada. O painel usa a ilustração estática em caso de indisponibilidade ou perda de contexto, preferência por movimento reduzido, economia de dados ou opção Efeitos desligada. A página mantém os links dos projetos disponíveis sem JavaScript.
