import { ValidationPipe } from '@nestjs/common';
import { NestExpressApplication } from '@nestjs/platform-express';
import { setupSwagger } from './docs/Swagger';
import { AllExceptionsFilter } from './filters/all-exceptions.filter';

/** Configuração da aplicação, usada no main.ts e nos testes. */
export function setupApp(app: NestExpressApplication): void {
  app.setGlobalPrefix('api');
  // Atrás do proxy da hospedagem, usa o IP de quem acessou para contar o limite de pedidos
  app.set('trust proxy', 1);
  app.useGlobalFilters(new AllExceptionsFilter());
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  setupSwagger(app, 'api');
}
