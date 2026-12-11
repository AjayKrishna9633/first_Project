import { rateLimit } from 'express-rate-limit';

const TOO_MANY = 'Too many attempts. Please wait a few minutes and try again.';

/**
 * Builds a per-IP limiter. Responds in the format the page expects:
 * JSON for fetch() calls, or a re-rendered view for plain form posts.
 */
const createLimiter = ({ windowMinutes, limit, view }) => rateLimit({
    windowMs: windowMinutes * 60 * 1000,
    limit,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (req, res) => {
        res.status(429);
        if (view && !req.is('application/json')) {
            return res.render(view, {
                message: TOO_MANY,
                isError: true,
                oldInput: { email: req.body?.email, name: req.body?.name }
            });
        }
        return res.json({ success: false, message: TOO_MANY });
    }
});

// Password guessing
export const loginLimiter = createLimiter({ windowMinutes: 15, limit: 10, view: 'user/login' });
export const adminLoginLimiter = createLimiter({ windowMinutes: 15, limit: 5, view: 'admin/login' });

// Each of these sends an email, so they also guard against mail spam
export const signupLimiter = createLimiter({ windowMinutes: 60, limit: 10, view: 'user/signup' });
export const otpSendLimiter = createLimiter({ windowMinutes: 15, limit: 5 });
export const contactLimiter = createLimiter({ windowMinutes: 60, limit: 5 });

// OTP guessing (6-digit codes)
export const otpVerifyLimiter = createLimiter({ windowMinutes: 15, limit: 10 });
