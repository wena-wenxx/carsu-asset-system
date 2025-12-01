import 'express';
import 'express-session';

declare global {
    namespace Express {
        interface User {
            id?: string;
            username?: string;
        }

        interface Request {
            user?: User;
            logout(callback?: (err: any) => void): void;
            isAuthenticated(): boolean;
        }
    }
}
