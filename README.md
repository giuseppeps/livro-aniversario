# Livro Interativo Romantico

Jogo web em HTML, CSS e JavaScript puro com tema de livro de historias.

## Como executar

1. Abra o arquivo `index.html` no navegador.
2. Clique no livro para abrir.
3. Resolva o puzzle 3x3 de cada pagina trocando as pecas por clique.

Nao precisa de servidor local.

## Como trocar as imagens

1. Coloque suas imagens na pasta `images/`.
2. Recomenda-se imagem quadrada (ex.: 900x900) para melhor encaixe no grid 3x3.
3. Edite o array `pages` no arquivo `script.js`:

```js
const pages = [
  {
    text: "Tudo comecou com um encontro meio aleatorio...",
    image: "images/foto1.jpeg"
  },
  {
    text: "E a gente nem imaginava onde isso ia dar...",
    image: "images/foto2.jpeg"
  }
];
```

## Como adicionar novas paginas

1. Adicione uma nova imagem na pasta `images/`.
2. Inclua um novo objeto no final do array `pages` em `script.js`.
3. O fluxo de virada de pagina funciona automaticamente.

## Observacoes

- Cada texto foi pensado para caber em no maximo 2 linhas em telas comuns.
- O puzzle embaralha automaticamente e evita iniciar resolvido.
- Ha som curto sintetizado ao virar pagina (Web Audio API).
