import { Injectable, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Observable } from 'rxjs';

@Injectable()
export class LocalAuthGuard extends AuthGuard('local') {
    canActivate(context: ExecutionContext): boolean | Promise<boolean> | Observable<boolean> {
        console.log(' LOCAL GUARD - Starting authentication');
        return super.canActivate(context);
    }

    handleRequest(err: any, user: any, info: any, context: ExecutionContext) {
        console.log(' LOCAL GUARD - Handle request');
        console.log('   Error:', err);
        console.log('   User:', user);
        console.log('   Info:', info);

        if (err || !user) {
            console.log(' LOCAL GUARD - Authentication FAILED');
            throw err || new UnauthorizedException('Invalid credentials');
        }

        console.log(' LOCAL GUARD - Authentication SUCCESS');
        return user;
    }
}