# Como contribuir com o GuitarPulse

Obrigado por querer ajudar! 🖤 O GuitarPulse é um projeto **open source e gratuito** para aprender violão e guitarra no navegador.

## Por que este projeto existe

Plataformas de ensino de música costumam ser caras e liberar o conteúdo só por um **tempo de acesso limitado**: quando a assinatura acaba, o aluno perde as aulas e o progresso. O GuitarPulse nasceu para ser o oposto disso:

- **gratuito e sem prazo:** tudo fica aberto, para sempre;
- **o progresso é do aluno:** fica no próprio navegador, com perfis locais e exportação em JSON;
- **feito em comunidade:** qualquer pessoa pode sugerir músicas, corrigir uma tablatura ou melhorar a escuta.

> **Importante:** o GuitarPulse **não substitui um professor particular presencial nem uma escola de música.** Ele é um apoio para estudar entre as aulas, praticar no seu ritmo e começar quando não há outra opção. Postura, técnica e musicalidade se desenvolvem muito melhor com alguém olhando você tocar.

## Branches

| Branch | Para que serve | Quem escreve |
|---|---|---|
| `develop` | Integração: **todo commit e todo PR entram aqui** | Contribuidores, por Pull Request |
| `main` | Produção (publicada em https://guitarpulse-smoky.vercel.app/) | Só recebe a `develop`, pelo mantenedor |

Regras configuradas no GitHub:

- A `main` é protegida: não aceita push direto, force push nem exclusão. Um PR para a `main` só é aceito **vindo da `develop`** e com as verificações aprovadas.
- Contribuições chegam à `develop` por **Pull Request** (a partir de um fork). O workflow `validacao` roda em todo PR e em todo push, e a `develop` não pode ser apagada nem reescrita (force push).
- O mantenedor (@araujoajoao) pode publicar direto na `main` quando necessário.
- As duas branches ficam **sempre iguais sempre que possível**: depois de cada publicação, a `develop` é atualizada automaticamente para o mesmo commit da `main` (workflow `sincronizar-develop`).

## Passo a passo

1. Faça um fork e crie sua branch a partir da `develop`:
   ```bash
   git checkout develop && git pull
   git checkout -b feat/minha-melhoria
   ```
2. Rode o site localmente: `./start.sh` (ou `python3 -m http.server` na raiz) e abra `http://localhost:8000`.
3. Faça a mudança seguindo as regras abaixo e o [AGENTS.md](AGENTS.md).
4. Rode os testes (veja [tests/README.md](tests/README.md)):
   ```bash
   cd tests && npm install && npx playwright install chromium
   python3 -m pip install -r requirements.txt
   node run-all.mjs
   ```
5. Abra o Pull Request **para a `develop`** e preencha o checklist.

## Mensagens de commit

Usamos [Conventional Commits](https://www.conventionalcommits.org/pt-br/), conferidos automaticamente:

```
<tipo>(escopo opcional): descrição curta no imperativo
```

Tipos: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`.
Exemplos: `feat(musicas): adiciona Wish You Were Here` · `fix(escuta): ignora o som do próprio site no Laboratório`.

## Regras do projeto

- **Professor de Guitarra:** toda música, riff ou tablatura nova precisa do nível (`easy`, `normal` ou `hard`) e dos **4 eixos de "Como tocar"**: Mão Direita, Mão Esquerda, Técnica & Dinâmica e Metrônomo (BPM original e de treino). Detalhes em [AGENTS.md](AGENTS.md) e [.agents/rules/guitar-teacher.md](.agents/rules/guitar-teacher.md).
- **Conteúdo como dado:** tablaturas em `data/tabs.js`, músicas em `data/songs.js`, exercícios em `data/exercises.js`, acordes em `data/chords.js` (`frets` são as casas reais; `node tests/check-chords.cjs` confere cada um).
- **Tablaturas** no formato de 6 linhas `e| B| G| D| A| E|`, para entrarem no Treino de Agilidade.
- **Controles** com `data-action`/`data-args` (delegação em `js/actions.js`), nunca `onclick` inline.
- **Escuta por microfone** só pelo `js/string-listener.js` (`window.GPListener`). Não crie outra detecção de altura.
- **Progresso do aluno** em chaves novas do `localStorage` entra em `PROFILE_KEYS` (`js/profile.js`).
- **Estilo** "escuro sóbrio" de `css/theme.css`: sem vidro fosco, brilho ou gradiente decorativo.
- **Direitos autorais:** tablaturas e trechos de músicas apenas para fins didáticos, sempre com o crédito do artista. Não envie partituras, áudios ou textos completos protegidos.

## Reportar problemas

Abra uma issue dizendo o que aconteceu, o navegador e o aparelho. Para problemas de escuta, cole o **Diagnóstico da escuta** (botão "Copiar" na aba onde aconteceu).

## Licença

Ao contribuir, você concorda que sua contribuição será distribuída sob a [licença MIT](LICENSE).
