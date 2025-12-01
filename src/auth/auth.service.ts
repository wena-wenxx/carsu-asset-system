import { Injectable } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(private usersService: UsersService) { }

  async validateUser(email: string, password: string): Promise<any> {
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
    } catch (error) {
      console.error(' Auth service error:', error);
      return null;
    }
  }

  async validateUserFromGoogle(profile: any): Promise<any> {
    console.log(' GOOGLE AUTH SERVICE - Starting');

    try {
      const { id, displayName, emails, photos } = profile;
      const email = emails[0].value;
      const profilePicture = photos?.[0]?.value;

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
    } catch (error) {
      console.error(' Google auth failed:', error);
      throw error;
    }
  }
}