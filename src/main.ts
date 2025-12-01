import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module';
import * as session from 'express-session';
import * as passport from 'passport';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config();

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  app.use(
    session({
      secret: process.env.SESSION_SECRET || 'carsu-inventory-secret-2024',
      resave: false,
      saveUninitialized: false,
      cookie: {
        maxAge: 24 * 60 * 60 * 1000,
        secure: false,
        httpOnly: true
      },
    }),
  );

  app.use(passport.initialize());
  app.use(passport.session());

  passport.serializeUser((user: any, done) => {
    console.log(' SERIALIZE USER:', user?.email);
    done(null, user);
  });

  passport.deserializeUser((user: any, done) => {
    console.log(' DESERIALIZE USER:', user?.email);
    done(null, user);
  });

  app.useStaticAssets(path.join(process.cwd(), 'public'));
  app.setBaseViewsDir(path.join(process.cwd(), 'views'));
  app.setViewEngine('ejs');

  const port = process.env.PORT || 3001;
  await app.listen(port);
  console.log(` CARSU Asset Inventory running at http://localhost:${port}`);
}

bootstrap();