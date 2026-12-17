<!-- PRs entram SOMENTE na branch `develop`. A `main` recebe apenas a `develop`, pelo mantenedor. -->

## O que muda

<!-- Descreva a mudança e o motivo. Se fechar uma issue: "Fecha #123". -->

## Checklist (veja o CONTRIBUTING.md)

- [ ] O PR aponta para `develop`.
- [ ] Commits no padrão Conventional Commits (`feat:`, `fix:`, `docs:`…).
- [ ] Música, riff ou tablatura nova: nível definido e os 4 eixos do Professor (Mão Direita, Mão Esquerda, Técnica & Dinâmica, Metrônomo).
- [ ] Conteúdo entrou como dado (`data/*.js`), sem HTML duplicado.
- [ ] Controles com `data-action` (sem `onclick` inline); escuta só pelo `GPListener`.
- [ ] `cd tests && node run-all.mjs` passou (cole o resumo abaixo). Se o conteúdo mudou de propósito, rodei `node snapshot.mjs --write`.

## Testes

```
NN/NN verificações aprovadas
```
