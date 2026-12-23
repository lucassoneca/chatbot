import { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { setupApp } from '../src/app.setup';
import { Message } from '../src/entity/Message';

/** Testa a API inteira com o banco em memória. */
describe('Chatbot (e2e)', () => {
  let app: NestExpressApplication;
  let ip = 0;

  beforeAll(async () => {
    process.env.ADMIN_SENHA = 'senha-de-teste';
    delete process.env.DB_HOST;
    const module = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = module.createNestApplication<NestExpressApplication>();
    app.useLogger(false);
    setupApp(app);
    await app.init();
  });

  // Cada teste usa outro IP, para o limite de pedidos de um não atrapalhar o outro
  beforeEach(() => ip++);
  afterAll(() => app.close());

  type Method = 'get' | 'post' | 'put' | 'delete';
  const call = (method: Method, url: string, token = '') =>
    request(app.getHttpServer())
      [method](`/api${url}`)
      .set('X-Forwarded-For', `10.0.0.${ip}`)
      .set('Authorization', `Bearer ${token}`);

  const start = async () =>
    (await call('post', '/conversas').expect(201)).body as {
      id: string;
      messages: Message[];
    };
  const say = async (id: string, text: string) => {
    const { body } = await call('post', `/conversas/${id}/mensagens`)
      .send({ text })
      .expect(201);
    return (body as Message[])[1];
  };
  const login = async () => {
    const { body } = await call('post', '/auth/login')
      .send({ senha: 'senha-de-teste' })
      .expect(200);
    return (body as { token: string }).token;
  };

  it('começa com boas-vindas e opções', async () => {
    const { messages } = await start();
    expect(messages[0]).toMatchObject({ from: 'bot', rule: 'Boas-vindas' });
    expect(messages[0].options).toContain('Consultar pagamento');
  });

  it('toda opção do menu leva a uma resposta', async () => {
    const { id, messages } = await start();
    for (const option of messages[0].options) {
      expect((await say(id, option)).rule).not.toBe('Nenhuma regra combinou');
      await say(id, 'menu');
    }
  });

  it('responde por palavra-chave e explica a regra usada', async () => {
    const { id } = await start();
    expect(await say(id, 'Vocês abrem no SÁBADO?')).toMatchObject({
      rule: 'Horário de atendimento',
      matched: ['sábado'],
    });
    expect((await say(id, 'qual a capital da França?')).rule).toBe(
      'Nenhuma regra combinou',
    );
  });

  it('consulta o pagamento em etapas', async () => {
    const { id } = await start();
    expect((await say(id, 'Consultar pagamento')).rule).toBe(
      'Consulta de pagamento',
    );
    expect((await say(id, 'não sei')).rule).toBe('Lote em formato inválido');
    expect((await say(id, '9999')).rule).toBe('Lote não encontrado');
    expect((await say(id, '1001')).text).toContain('pago em');
    expect((await say(id, 'e o lote 1002?')).text).toContain('em aberto');
    expect((await say(id, 'lote 1003')).text).toContain('venceu em');
  });

  it('guarda o histórico da conversa', async () => {
    const { id } = await start();
    await say(id, 'pix');
    const { body } = await call('get', `/conversas/${id}`).expect(200);
    expect(
      (body as { messages: Message[] }).messages.map((m) => m.from),
    ).toEqual(['bot', 'cliente', 'bot']);
  });

  it('recusa mensagens e conversas inválidas', async () => {
    const { id } = await start();
    await call('post', `/conversas/${id}/mensagens`)
      .send({ text: '   ' })
      .expect(400);
    await call('post', `/conversas/${id}/mensagens`)
      .send({ text: 'a'.repeat(301) })
      .expect(400);
    await call('get', '/conversas/123').expect(400);
    await call('get', '/conversas/00000000-0000-4000-8000-000000000000').expect(
      404,
    );
  });

  it('só o administrador vê e altera as respostas', async () => {
    await call('get', '/respostas').expect(401);
    await call('post', '/auth/login').send({ senha: 'errada' }).expect(401);

    const token = await login();
    const dados = {
      title: 'Frete',
      keywords: ['frete', 'entrega'],
      text: 'A entrega leva 5 dias.',
    };
    await call('post', '/respostas', token)
      .send({ ...dados, keywords: [] })
      .expect(400);
    const { body } = await call('post', '/respostas', token)
      .send(dados)
      .expect(201);
    const { id: replyId } = body as { id: number };

    const { id } = await start();
    expect((await say(id, 'quanto é o frete?')).text).toBe(dados.text);
    await call('put', `/respostas/${replyId}`, token)
      .send({ ...dados, text: 'Grátis.' })
      .expect(200);
    expect((await say(id, 'frete')).text).toBe('Grátis.');
    await call('delete', `/respostas/${replyId}`, token).expect(204);
    await call('delete', `/respostas/${replyId}`, token).expect(404);
  });

  it('limita as tentativas de senha', async () => {
    for (let i = 0; i < 5; i++)
      await call('post', '/auth/login').send({ senha: 'x' }).expect(401);
    await call('post', '/auth/login').send({ senha: 'x' }).expect(429);
  });
});
