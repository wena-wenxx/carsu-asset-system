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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthController = void 0;
const common_1 = require("@nestjs/common");
const passport_1 = require("@nestjs/passport");
const local_auth_guard_1 = require("./local-auth.guard");
const auth_service_1 = require("./auth.service");
const users_service_1 = require("../users/users.service");
let AuthController = class AuthController {
    constructor(authService, usersService) {
        this.authService = authService;
        this.usersService = usersService;
    }
    loginPage(res, query) {
        console.log(' Login page accessed');
        return res.render('login', {
            user: null,
            title: 'Login - CARSU Asset Inventory',
            error: query.error || null,
            message: query.message || null,
        });
    }
    async login(req, res) {
        console.log(' LOGIN CONTROLLER - User object:', req.user);
        if (!req.user) {
            console.log(' NO USER IN REQUEST - redirecting to login');
            return res.redirect('/auth/login?error=Invalid email or password');
        }
        console.log(' Login successful for:', req.user.email);
        req.login(req.user, (err) => {
            if (err) {
                console.error(' Passport login error:', err);
                return res.redirect('/auth/login?error=Session creation failed');
            }
            console.log(' Passport login successful, redirecting to dashboard');
            res.redirect('/dashboard');
        });
    }
    registerPage(res, query) {
        console.log(' Register page accessed');
        return res.render('register', {
            user: null,
            title: 'Register - CARSU Asset Inventory',
            error: query.error || null,
            message: query.message || null
        });
    }
    async register(body, req, res) {
        try {
            console.log(' Registration attempt:', body.email);
            const existingUser = await this.usersService.findByEmail(body.email);
            if (existingUser) {
                console.log(' User already exists:', body.email);
                return res.redirect('/auth/register?error=User with this email already exists');
            }
            const newUser = await this.usersService.createWithPassword({
                name: body.name,
                email: body.email,
                password: body.password,
            });
            console.log(' User registered successfully:', body.email);
            const userForLogin = {
                id: newUser.id,
                email: newUser.email,
                name: newUser.name,
                googleId: newUser.googleId,
                profilePicture: null
            };
            req.login(userForLogin, (err) => {
                if (err) {
                    console.error(' Auto-login error:', err);
                    return res.redirect('/auth/login?message=Registration successful! Please login.');
                }
                console.log(' Auto-login successful, redirecting to dashboard');
                res.redirect('/dashboard');
            });
        }
        catch (error) {
            console.error(' Registration error:', error);
            res.redirect('/auth/register?error=Registration failed. Please try again.');
        }
    }
    logout(req, res) {
        console.log('🚪 Logout requested - destroying session');
        req.logout((err) => {
            if (err) {
                console.error(' Logout error:', err);
            }
            req.session.destroy((destroyErr) => {
                if (destroyErr) {
                    console.error(' Session destroy error:', destroyErr);
                }
                console.log(' Session destroyed, redirecting to login');
                res.redirect('/auth/login?message=Logged out successfully');
            });
        });
    }
    googleLogin() {
        console.log(' Google OAuth initiated');
    }
    async googleCallback(req, res) {
        console.log(' GOOGLE CALLBACK - Authentication successful');
        if (!req.user) {
            console.log(' No user in Google callback');
            return res.redirect('/auth/login?error=Google authentication failed');
        }
        console.log('👤 Google user authenticated:', req.user.email);
        req.login(req.user, (loginErr) => {
            if (loginErr) {
                console.error(' Passport login error in Google callback:', loginErr);
                return res.redirect('/auth/login?error=Session creation failed');
            }
            console.log(' Google session established, redirecting to dashboard');
            res.redirect('/dashboard');
        });
    }
    async testSetup(res) {
        try {
            console.log(' Test setup requested');
            const existingUser = await this.usersService.findByEmail('test@carsu.edu.ph');
            if (existingUser) {
                await this.usersService.delete(existingUser.id);
                console.log(' Old test user deleted');
            }
            await this.usersService.createWithPassword({
                name: 'Test User',
                email: 'test@carsu.edu.ph',
                password: 'password123'
            });
            console.log(' Test user created successfully');
            res.json({
                message: ' Test user created!',
                email: 'test@carsu.edu.ph',
                password: 'password123'
            });
        }
        catch (error) {
            console.error(' Test setup error:', error);
            res.status(500).json({ error: error.message });
        }
    }
};
exports.AuthController = AuthController;
__decorate([
    (0, common_1.Get)('/login'),
    __param(0, (0, common_1.Res)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], AuthController.prototype, "loginPage", null);
__decorate([
    (0, common_1.Post)('/login'),
    (0, common_1.UseGuards)(local_auth_guard_1.LocalAuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "login", null);
__decorate([
    (0, common_1.Get)('/register'),
    __param(0, (0, common_1.Res)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], AuthController.prototype, "registerPage", null);
__decorate([
    (0, common_1.Post)('/register'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __param(2, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "register", null);
__decorate([
    (0, common_1.Get)('/logout'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], AuthController.prototype, "logout", null);
__decorate([
    (0, common_1.Get)('/google'),
    (0, common_1.UseGuards)((0, passport_1.AuthGuard)('google')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AuthController.prototype, "googleLogin", null);
__decorate([
    (0, common_1.Get)('/google/callback'),
    (0, common_1.UseGuards)((0, passport_1.AuthGuard)('google')),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "googleCallback", null);
__decorate([
    (0, common_1.Get)('/test-setup'),
    __param(0, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "testSetup", null);
exports.AuthController = AuthController = __decorate([
    (0, common_1.Controller)('auth'),
    __metadata("design:paramtypes", [auth_service_1.AuthService,
        users_service_1.UsersService])
], AuthController);
//# sourceMappingURL=auth.controller.js.map