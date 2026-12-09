# Portfólio Pessoal Web

Projeto Integrador Final | Desenvolvimento de Sistemas
Autor(a): **Seu Nome Completo**

## Sobre o projeto

Portfólio pessoal feito com **HTML e CSS** (e uma linha de JavaScript para o botão de impressão). Começa com um avatar, meu nome e características pessoais, e depois mostra sobre mim, projetos, habilidades, interesses e contato.

**Público-alvo:** recrutadores, empresas, colegas e professores.

## Estrutura

```
portfolio-pessoal/
├── index.html
├── README.md
├── css/style.css
├── images/   (avatar.svg, foto.svg, projeto-1.svg, projeto-2.svg, projeto-3.svg)
└── fonts/
```

Para ver o site, abra o `index.html` no navegador.

## Como foi o processo

1. **Planejamento:** defini objetivo, público, seções e a paleta (azul-escuro, azul e amarelo).
2. **Estruturação:** montei o HTML semântico (`header`, `nav`, `main`, `section`, `footer`) com todo o conteúdo.
3. **Estilização:** comecei por cores, fonte e menu, depois hero e cards, e por último os recursos avançados. O CSS ficou em blocos comentados.
4. **Testes:** conferi os links, o layout no celular, o contraste e a visualização de impressão.
5. **Apresentação:** preparei a demonstração e a explicação dos recursos.

## Recursos CSS e onde estão

| Recurso | Onde foi usado |
|---|---|
| Seletores | `body`, `.card`, `#inicio`, `h1, h2, h3`, `.menu a:hover`, `a[target="_blank"]` |
| Cores | hex, `rgb()` e `rgba()` em `:root`; `currentColor` nas bordas |
| Gradientes | botões, hero e rodapé |
| Columns | Sobre mim e Interesses |
| Transformações | `rotate` na foto, `scale` nos cards, `translateY` no menu |
| Transition | menu, botões e cards |
| Animation | foto do hero flutuando |
| Border-image | card "Catálogo de Produtos" |
| Múltiplos backgrounds | hero |
| `@font-face` | fonte "MinhaFonte" |
| Impressão | `@media print`, `@page` A4 e botão `window.print()` |

## Maiores dificuldades

1. **A animação desfazia o `rotate` da foto.** O `transform` do `@keyframes` substitui o do elemento. Resolvi repetindo o `rotate` nos quadros da animação.
2. **O `border-image` ignorava o `border-radius`.** É uma regra do CSS, então deixei só esse card com cantos retos.
3. **A impressão saiu bagunçada** (menu, fundos coloridos e cards cortados). Resolvi com `display: none`, fundo branco, `break-inside: avoid` e `@page`.
4. **A ordem dos múltiplos backgrounds.** A primeira camada declarada fica por cima, então coloquei o brilho antes do degradê.
5. **Fonte sem o arquivo na pasta `fonts/`.** Usei `local()` antes do `url()` e uma fonte alternativa.

## O que aprendi

O recurso mais útil foi **transition + transform**, que dá vida à interface com pouco código. CSS organizado e comentado também facilita os testes e a explicação.

## Como personalizar

Troque o avatar, os textos, os projetos e os links no `index.html`. Se quiser uma fonte própria, coloque `minhafonte.woff2` em `fonts/`.





## Respostas :


 1- Recurso mais útil: na minha vista foi border-color e background-color variáveis de cor. Guardei o azul, o amarelo e o fundo num só lugar e usei em todo o código

 2- Maior dificuldade: a impressão. Quando eu imprimia, saíam  o menu, os botões e os fundos coloridos, e os cards ficavam cortados no meio.

 3- Contribuição do CSS: as cores, os degradês e a fonte deram a cara do site fazendo o site ficar apresentavel. 

 4- Ajuda do portfólio: ele mostra meus projetos, minhas habilidades e minhas redes fazendo a pessoa conhecer um pouco sobre mim.