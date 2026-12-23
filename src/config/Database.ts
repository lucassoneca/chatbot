import { registerAs } from '@nestjs/config';

/**
 * Sem DB_HOST, usa um banco em memória que recomeça a cada execução.
 * Com DB_HOST, usa PostgreSQL (veja o docker-compose.yml).
 */
export default registerAs('database', () => ({
  ...(process.env.DB_HOST
    ? {
        type: 'postgres',
        host: process.env.DB_HOST,
        port: parseInt(process.env.DB_PORT || '5432', 10),
        username: process.env.DB_USER || 'postgres',
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME || 'chatbot',
        ssl: process.env.DB_SSL === 'true',
      }
    : { type: 'sqljs' }),
  entities: [__dirname + '/../entity/*{.ts,.js}'],
  // Cria as tabelas a partir das entidades. Desligue se passar a usar migrations.
  synchronize: process.env.DB_SYNCHRONIZE !== 'false',
  logging: process.env.DB_LOGGING === 'true',
}));
