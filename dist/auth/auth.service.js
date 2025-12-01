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
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const users_service_1 = require("../users/users.service");
const bcrypt = require("bcrypt");
let AuthService = class AuthService {
    constructor(usersService) {
        this.usersService = usersService;
    }
    async validateUser(email, password) {
        try {
            console.log(' AUTH SERVICE - Validating:', email);
            const user = await this.usersService.findByEmail(email);
            if (!user) {
                console.log(' No user found with email:', email);
                return null;
            }
            if (!user.password) {
                console.log(' User has no password set (Google user)');
                return null;
            }
            console.log(' Comparing passwords...');
            const isPasswordValid = await bcrypt.compare(password, user.password);
            console.log(' Password valid:', isPasswordValid);
            if (!isPasswordValid) {
                console.log(' Password comparison failed');
                return null;
            }
            console.log(' User validation SUCCESSFUL');
            await this.usersService.trackLogin(user.id);
            return {
                id: user.id,
                email: user.email,
                name: user.name,
                googleId: user.googleId,
                profilePicture: null,
                lastLogin: user.lastLogin,
                loginCount: user.loginCount
            };
        }
        catch (error) {
            console.error(' Auth service error:', error);
            return null;
        }
    }
    async validateUserFromGoogle(profile) {
        var _a;
        console.log(' GOOGLE AUTH SERVICE - Starting');
        try {
            const { id, displayName, emails, photos } = profile;
            const email = emails[0].value;
            const profilePicture = (_a = photos === null || photos === void 0 ? void 0 : photos[0]) === null || _a === void 0 ? void 0 : _a.value;
            console.log(' Checking for existing Google user...');
            let user = await this.usersService.findByGoogleId(id);
            if (user) {
                console.log(' Found existing Google user');
                await this.usersService.trackLogin(user.id);
                return {
                    id: user.id,
                    email: user.email,
                    name: user.name,
                    googleId: user.googleId,
                    profilePicture: profilePicture,
                    lastLogin: user.lastLogin,
                    loginCount: user.loginCount
                };
            }
            console.log(' Checking for existing email...');
            user = await this.usersService.findByEmail(email);
            if (user) {
                console.log(' Found existing user by email, linking Google account');
                await this.usersService.update(user.id, { googleId: id });
                await this.usersService.trackLogin(user.id);
                return {
                    id: user.id,
                    email: user.email,
                    name: user.name,
                    googleId: id,
                    profilePicture: profilePicture,
                    lastLogin: user.lastLogin,
                    loginCount: user.loginCount
                };
            }
            console.log(' Creating new user for Google login...');
            const newUser = await this.usersService.create({
                googleId: id,
                name: displayName,
                email: email,
                lastLogin: new Date(),
                loginCount: 1
            });
            console.log(' Google auth completed (new user)');
            return {
                id: newUser.id,
                email: newUser.email,
                name: newUser.name,
                googleId: newUser.googleId,
                profilePicture: profilePicture,
                lastLogin: newUser.lastLogin,
                loginCount: newUser.loginCount
            };
        }
        catch (error) {
            console.error(' Google auth failed:', error);
            throw error;
        }
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [users_service_1.UsersService])
], AuthService);
//# sourceMappingURL=auth.service.js.map