"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.GoogleStrategy = void 0;
const common_1 = require("@nestjs/common");
const passport_1 = require("@nestjs/passport");
const passport_google_oauth20_1 = require("passport-google-oauth20");
const auth_service_1 = require("./auth.service");
let GoogleStrategy = class GoogleStrategy extends (0, passport_1.PassportStrategy)(passport_google_oauth20_1.Strategy, 'google') {
    constructor(authService) {
        super({
            clientID: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
            callbackURL: process.env.GOOGLE_CALLBACK_URL || 'http://localhost:3001/auth/google/callback',
            scope: ['email', 'profile'],
        });
        this.authService = authService;
    }
    async validate(accessToken, refreshToken, profile, done) {
        var _a;
        console.log(' GOOGLE STRATEGY - Starting validation');
        const startTime = Date.now();
        try {
            const { name, emails, id, photos } = profile;
            const email = emails[0].value;
            if (!email.endsWith('@carsu.edu.ph')) {
                console.log(' Invalid email domain:', email);
                throw new Error('Only CARSU email addresses (@carsu.edu.ph) are allowed');
            }
            console.log(' Google profile received:', {
                id: id,
                email: email,
                name: (name === null || name === void 0 ? void 0 : name.givenName) + ' ' + (name === null || name === void 0 ? void 0 : name.familyName),
                photo: (_a = photos === null || photos === void 0 ? void 0 : photos[0]) === null || _a === void 0 ? void 0 : _a.value
            });
            const user = await this.authService.validateUserFromGoogle({
                id,
                displayName: (name === null || name === void 0 ? void 0 : name.givenName) + ' ' + (name === null || name === void 0 ? void 0 : name.familyName),
                emails: [{ value: email }],
                photos: photos,
            });
            const endTime = Date.now();
            console.log(` GOOGLE STRATEGY - Validation completed in ${endTime - startTime}ms`);
            done(null, user);
        }
        catch (error) {
            const endTime = Date.now();
            console.error(` GOOGLE STRATEGY - Error after ${endTime - startTime}ms:`, error);
            done(error, null);
        }
    }
};
exports.GoogleStrategy = GoogleStrategy;
exports.GoogleStrategy = GoogleStrategy = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [auth_service_1.AuthService])
], GoogleStrategy);
//# sourceMappingURL=google.strategy.js.map