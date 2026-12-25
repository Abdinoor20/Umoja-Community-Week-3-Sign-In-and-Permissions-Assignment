import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import cookieParser from 'cookie-parser';
import { AppModule } from './app.module';
import { MongoExceptionFilter } from './core/common/filters/mongo-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.use(cookieParser());
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }));
  app.useGlobalFilters(new MongoExceptionFilter());
  await app.listen(Number(process.env.PORT) || 3000);
  console.log(`Umoja Community API running on port ${process.env.PORT || 3000}`);
}
bootstrap();
