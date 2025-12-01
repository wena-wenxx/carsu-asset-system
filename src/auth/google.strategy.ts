import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, VerifyCallback } from 'passport-google-oauth20';
import { AuthService } from './auth.service';

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
    constructor(private authService: AuthService) {
        super({
            clientID: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
            callbackURL: process.env.GOOGLE_CALLBACK_URL || 'http://localhost:3001/auth/google/callback',
            scope: ['email', 'profile'],
        });
    }

    async validate(
        accessToken: string,
        refreshToken: string,
        profile: any,
        done: VerifyCallback,
    ) {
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
                name: name?.givenName + ' ' + name?.familyName,
                photo: photos?.[0]?.value
            });

            const user = await this.authService.validateUserFromGoogle({
                id,
                displayName: name?.givenName + ' ' + name?.familyName,
                emails: [{ value: email }],
                photos: photos,
            });

            const endTime = Date.now();
            console.log(` GOOGLE STRATEGY - Validation completed in ${endTime - startTime}ms`);

            done(null, user);
        } catch (error) {
            const endTime = Date.now();
            console.error(` GOOGLE STRATEGY - Error after ${endTime - startTime}ms:`, error);
            done(error, null);
        }
    }
}