import { registerAs } from '@nestjs/config';
import { randomBytes } from 'crypto';

/** Sem ADMIN_SENHA, cria uma senha a cada execução e mostra no terminal. */
export default registerAs('admin', () => {
  const senha = process.env.ADMIN_SENHA || randomBytes(6).toString('hex');
  if (!process.env.ADMIN_SENHA)
    console.log(`🔑  Senha do painel nesta execução: ${senha}`);
  return {
    senha,
    jwtSecret: process.env.JWT_SECRET || randomBytes(32).toString('hex'),
    jwtExpiresIn: '8h',
  };
});
