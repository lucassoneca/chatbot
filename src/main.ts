import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module';
import { setupApp } from './app.setup';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  setupApp(app);

  const port = process.env.PORT ?? 8083;
  await app.listen(port);

  console.log(`\n🚀  Chatbot rodando em: http://localhost:${port}`);
  console.log(`📖  Swagger docs:       http://localhost:${port}/api/docs\n`);
}
void bootstrap();
