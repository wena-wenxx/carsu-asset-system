"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const app_module_1 = require("./app.module");
const session = require("express-session");
const passport = require("passport");
const dotenv = require("dotenv");
const path = require("path");
dotenv.config();
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    app.use(session({
        secret: process.env.SESSION_SECRET || 'carsu-inventory-secret-2024',
        resave: false,
        saveUninitialized: false,
        cookie: {
            maxAge: 24 * 60 * 60 * 1000,
            secure: false,
            httpOnly: true
        },
    }));
    app.use(passport.initialize());
    app.use(passport.session());
    passport.serializeUser((user, done) => {
        console.log(' SERIALIZE USER:', user === null || user === void 0 ? void 0 : user.email);
        done(null, user);
    });
    passport.deserializeUser((user, done) => {
        console.log(' DESERIALIZE USER:', user === null || user === void 0 ? void 0 : user.email);
        done(null, user);
    });
    app.useStaticAssets(path.join(process.cwd(), 'public'));
    app.setBaseViewsDir(path.join(process.cwd(), 'views'));
    app.setViewEngine('ejs');
    const port = process.env.PORT || 3001;
    await app.listen(port);
    console.log(`🚀 CARSU Asset Inventory running at http://localhost:${port}`);
}
bootstrap();
//# sourceMappingURL=main.js.map