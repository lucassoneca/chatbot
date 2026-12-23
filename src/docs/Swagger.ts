import { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

export function setupSwagger(app: INestApplication, prefix: string): void {
  const config = new DocumentBuilder()
    .setTitle('Chatbot de atendimento')
    .setDescription(
      'Conversas, respostas automáticas e consulta de pagamentos fictícios.',
    )
    .setVersion('1.0')
    .addBearerAuth() // Habilita o botão "Authorize" para Token JWT
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup(`${prefix}/docs`, app, document);
}
