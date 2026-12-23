# 🤖 Chatbot

Atendente virtual por regras. Responde dúvidas, consulta pagamentos e mostra, ao lado da conversa, por que escolheu cada resposta.

**[Conversar com o chatbot](https://lucas-chatbot-atendimento.onrender.com)** · [Documentação da API](https://lucas-chatbot-atendimento.onrender.com/api/docs)

A hospedagem é gratuita: a primeira abertura pode levar cerca de 1 minuto. Os dados voltam ao exemplo inicial quando o projeto reinicia.

A primeira versão testava uma API não oficial do WhatsApp. Ela saiu do projeto, porque a Meta bloqueia números que usam esse tipo de API. A conversa agora acontece na própria página. Não usa inteligência artificial: as respostas vêm de palavras-chave, e todos os dados são fictícios.

![Conversa e o motivo de cada resposta](docs/conversa.png)

![Painel de respostas](docs/respostas.png)

## O que ele faz

- Entende palavras com ou sem acento e no plural.
- Menu com opções e consulta de pagamento passo a passo.
- Painel com senha para criar, editar e apagar respostas, sem mexer no código.
- Limite de mensagens por minuto e conversas apagadas depois de 24 horas.

## Tecnologias

- **Backend:** Node.js, NestJS e TypeORM
- **Banco:** PostgreSQL (ou SQLite em memória, sem instalar nada)
- **Frontend:** React, TypeScript e Vite
- **Testes:** Jest e Supertest

## Como rodar

### Com Docker

Sobe o projeto e o PostgreSQL juntos:

```bash
docker compose up --build
```

Abra http://localhost:8083. A documentação da API fica em http://localhost:8083/api/docs.

A senha do painel aparece no terminal. Para escolher a sua, crie um arquivo `.env` com `ADMIN_SENHA=...`.

### Para desenvolver

Precisa de Node.js 22. O banco é opcional: sem configurar nada, os dados ficam na memória. Use dois terminais.

```bash
# 1. Backend, na porta 8083
npm install
npm run start:dev
```

```bash
# 2. Telas, na porta 5183
cd frontend
npm install
npm run dev
```

Abra http://localhost:5183. As telas se atualizam sozinhas quando você salva um arquivo.

### Testes

```bash
npm test
npm run test:e2e
```

## Rotas principais

| Rota | O que faz | Acesso |
| :--- | :--- | :--- |
| `POST /api/conversas` | Começa uma conversa | Livre |
| `GET /api/conversas/{id}` | Histórico da conversa | Livre |
| `POST /api/conversas/{id}/mensagens` | Envia uma mensagem e recebe a resposta | Livre |
| `POST /api/auth/login` | Entra no painel | Livre |
| `/api/respostas` | Lista, cria, edita e apaga respostas | Com senha |

## Organização

```text
src
├── controller/    Rotas da API. Recebem o pedido e chamam o service
├── service/       Regras do sistema
├── entity/        Tabelas do banco
├── dto/           O que a API recebe e devolve
├── module/        Liga controller, service e entity de cada assunto
├── exceptions/    Erros do sistema
├── filters/       Transforma erros em respostas da API
├── guards/        Proteção das rotas com senha
└── config/        Banco e painel

frontend/src
├── pages/         Uma tela por arquivo
├── components/    Partes usadas nas telas
├── services/      Chamadas para a API
├── types/         Formato dos dados
└── styles/        tema.css (cores, igual em todos os meus projetos) e app.css (só deste)
```

## Onde mexer

| Para mudar | Abra |
| :--- | :--- |
| As respostas | Pela tela **Respostas**. As iniciais estão em `service/Seed.ts` |
| Como ele entende as palavras | `service/Matcher.ts` |
| O caminho da conversa | `service/Conversation.ts` |
| A consulta de pagamentos | `service/Payment.ts` |
| As telas | `frontend/src/pages` |

## Variáveis de ambiente

Nenhuma é obrigatória para testar.

| Nome | Para que serve |
| :--- | :--- |
| `ADMIN_SENHA` | Senha do painel. Vazio: uma nova aparece no terminal a cada execução |
| `JWT_SECRET` | Chave dos logins. Vazio: muda a cada execução |
| `DB_HOST` | Endereço do PostgreSQL. Vazio: banco em memória, que recomeça a cada execução |
| `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` | Acesso ao banco |
| `DB_SSL` | `true` se o banco exigir conexão segura |
| `PORT` | Porta do servidor (padrão 8083) |

## Publicar

O `Dockerfile` gera uma imagem com a API e as telas juntas. Em serviços como o Render, crie um **Web Service** com Docker a partir deste repositório, um banco PostgreSQL e preencha as variáveis acima.
