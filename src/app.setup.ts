import { INestApplication, ValidationPipe } from '@nestjs/common';
import helmet from 'helmet';
import { TypeOrmExceptionFilter } from './common/typeorm-exception.filter.js';
// Configuración común: la usan main.ts y las pruebas e2e
export function configurarApp(app: INestApplication) {
app.setGlobalPrefix('api');
app.use(helmet());
app.enableCors({
origin: process.env.CORS_ORIGIN?.split(',') ?? 'http://localhost:4200',
});
app.useGlobalPipes(
new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
);
app.useGlobalFilters(new TypeOrmExceptionFilter());
}
