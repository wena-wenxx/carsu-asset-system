import { Controller, Get, Post, Req, Res, UseGuards, Body, Query } from '@nestjs/common';
import { Request, Response } from 'express';
import { AuthGuard } from '@nestjs/passport';
import { LocalAuthGuard } from './local-auth.guard';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';

@Controller('auth')
export class AuthController {
  constructor(
    private authService: AuthService,
    private usersService: UsersService,
  ) { }

  @Get('/login')
  loginPage(@Res() res: Response, @Query() query: any) {
    console.log(' Login page accessed');
    return res.render('login', {
      user: null,
      title: 'Login - CARSU Asset Inventory',
      error: query.error || null,
      message: query.message || null,
    });
  }

  @Post('/login')
  @UseGuards(LocalAuthGuard)
  async login(@Req() req: Request, @Res() res: Response) {
    console.log(' LOGIN CONTROLLER - User object:', (req as any).user);

    if (!(req as any).user) {
      console.log(' NO USER IN REQUEST - redirecting to login');
      return res.redirect('/auth/login?error=Invalid email or password');
    }

    console.log(' Login successful for:', (req as any).user.email);

    (req as any).login((req as any).user, (err) => {
      if (err) {
        console.error(' Passport login error:', err);
        return res.redirect('/auth/login?error=Session creation failed');
      }

      console.log(' Passport login successful, redirecting to dashboard');
      res.redirect('/dashboard');
    });
  }

  @Get('/register')
  registerPage(@Res() res: Response, @Query() query: any) {
    console.log(' Register page accessed');
    return res.render('register', {
      user: null,
      title: 'Register - CARSU Asset Inventory',
      error: query.error || null,
      message: query.message || null
    });
  }

  @Post('/register')
  async register(@Body() body: { name: string; email: string; password: string }, @Req() req: Request, @Res() res: Response) {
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

      (req as any).login(userForLogin, (err) => {
        if (err) {
          console.error(' Auto-login error:', err);
          return res.redirect('/auth/login?message=Registration successful! Please login.');
        }

        console.log(' Auto-login successful, redirecting to dashboard');
        res.redirect('/dashboard');
      });

    } catch (error) {
      console.error(' Registration error:', error);
      res.redirect('/auth/register?error=Registration failed. Please try again.');
    }
  }

  @Get('/logout')
  logout(@Req() req: Request, @Res() res: Response) {
    console.log(' Logout requested - destroying session');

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

  @Get('/google')
  @UseGuards(AuthGuard('google'))
  googleLogin() {
    console.log(' Google OAuth initiated');
  }

  @Get('/google/callback')
  @UseGuards(AuthGuard('google'))
  async googleCallback(@Req() req: Request, @Res() res: Response) {
    console.log(' GOOGLE CALLBACK - Authentication successful');

    if (!(req as any).user) {
      console.log(' No user in Google callback');
      return res.redirect('/auth/login?error=Google authentication failed');
    }

    console.log(' Google user authenticated:', (req as any).user.email);

    (req as any).login((req as any).user, (loginErr) => {
      if (loginErr) {
        console.error(' Passport login error in Google callback:', loginErr);
        return res.redirect('/auth/login?error=Session creation failed');
      }

      console.log(' Google session established, redirecting to dashboard');
      res.redirect('/dashboard');
    });
  }

  @Get('/test-setup')
  async testSetup(@Res() res: Response) {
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
    } catch (error) {
      console.error(' Test setup error:', error);
      res.status(500).json({ error: error.message });
    }
  }
}