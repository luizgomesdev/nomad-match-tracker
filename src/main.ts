import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import { AppModule } from './app.module';

async function bootstrap() {
    const app = await NestFactory.create(AppModule);

    app.use(helmet());
    app.enableCors();

    const swaggerConfig = new DocumentBuilder()
        .setTitle('Nomad FPS Match Log Parser')
        .setDescription(
            'API for processing FPS match logs, persisting data, and exposing rankings and statistics.',
        )
        .setVersion('1.0')
        .addTag('Logs', 'Log file upload and processing')
        .addTag('Matches', 'Match listings, details, and rankings')
        .build();

    const document = SwaggerModule.createDocument(app, swaggerConfig);
    SwaggerModule.setup('api/docs', app, document);

    await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
