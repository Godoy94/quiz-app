# Quiz: Quanto você sabe? ❓

[![CI](https://github.com/Godoy94/quiz-app/actions/workflows/ci.yml/badge.svg)](https://github.com/Godoy94/quiz-app/actions/workflows/ci.yml)

Um quiz com tempo por pergunta, pontuação e ranking. Fiz o mesmo app **duas vezes**, uma em **Angular** e outra em **React**, com as mesmas funcionalidades e o mesmo visual.

## Como funciona

1. Você digita seu nome e escolhe um tema: **JavaScript**, **Geografia do Brasil** ou **Conhecimentos gerais**.
2. São 8 perguntas por rodada, sempre em ordem diferente (as alternativas também são embaralhadas).
3. Cada pergunta tem 15 segundos. Se o tempo acabar, conta como erro.
4. Logo depois de responder aparece se você acertou, qual era a resposta certa e uma explicação curta.
5. No fim aparece a pontuação, o percentual de acertos, uma revisão das perguntas e a sua posição no ranking.

**Pontuação:** cada acerto vale 100 pontos mais 5 pontos por segundo que sobrou. Responder rápido faz diferença.

**Ranking:** fica salvo no `localStorage` do navegador, com os 10 melhores de cada tema. Dá para ver todos juntos ou filtrar por tema. No empate, quem jogou primeiro fica na frente.

As perguntas ficam num arquivo JSON dentro do projeto (`questions.json`), então não tem API nem internet envolvida. Para adicionar um tema novo é só incluir no arquivo.

## Acessibilidade

- As alternativas são botões de verdade, então dá para jogar só com o teclado (Tab e Enter).
- Depois de responder, o foco vai para o botão "Próxima pergunta"; numa pergunta nova, vai para o enunciado.
- O feedback é anunciado por leitor de tela (`role="status"`), e o cronômetro tem `role="timer"` com o tempo restante.
- A cor não é a única pista: a resposta certa também é indicada em texto.

## Tecnologias

| Pasta | Stack |
| --- | --- |
| [`angular/`](angular) | Angular 22 (standalone components, signals, `linkedSignal`, `afterRenderEffect`, zoneless), Tailwind CSS 4, testes com Vitest |
| [`react/`](react) | React 19, Vite, TypeScript, Tailwind CSS 4, testes com Vitest e React Testing Library, lint com oxlint |

## Como rodar

Pré-requisito: [Node.js](https://nodejs.org/) 22.22+ ou 24 (o CI usa a versão 24).

### Angular

```bash
cd angular
npm install
npm start          # abre em http://localhost:4200
npm test           # roda os testes uma vez
npm run build      # gera a versão de produção em dist/angular/browser
```

### React

```bash
cd react
npm install
npm run dev        # abre em http://localhost:5173
npm test           # roda os testes uma vez
npm run lint
npm run build      # gera a versão de produção em dist
```

## Estrutura

A lógica do jogo é um *reducer* em TypeScript puro (`quiz.ts`): recebe o estado atual e uma ação (`answer`, `tick` ou `next`) e devolve o próximo estado. No React ele é usado com `useState`; no Angular, com um `signal`. Assim as regras são as mesmas nas duas versões e fáceis de testar.

```
quiz-app/
├── angular/src/app/
│   ├── core/            # questions.json, quiz.ts (reducer), ranking.ts, models
│   ├── components/      # home-screen, quiz-screen, result-screen, ranking-table
│   └── app.ts           # troca de telas e cronômetro
├── react/src/
│   ├── lib/             # o mesmo código de regras do Angular
│   ├── components/      # HomeScreen, QuizScreen, ResultScreen, RankingTable
│   └── App.tsx
└── .github/workflows/ci.yml
```

## Testes

- **Regras**: embaralhamento sem perder a resposta certa, pontuação com bônus de tempo, tempo esgotado, não aceitar duas respostas, fim da rodada, ranking (ordem, empate, limite de 10 por tema) e `localStorage` com dados inválidos.
- **Tela**: validação do nome, feedback de acerto e erro, cronômetro (com timers falsos do Vitest), resultado, ranking salvo, filtro do ranking, jogar de novo e foco do teclado.

Como a ordem das perguntas é aleatória, os testes de tela descobrem a resposta certa lendo o enunciado e procurando no JSON.

## Licença

[MIT](LICENSE) © Gustavo Godoy Domingues
