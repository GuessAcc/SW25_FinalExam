"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.hashPassword = hashPassword;
exports.verifyPassword = verifyPassword;
exports.toPublicUser = toPublicUser;
exports.createToken = createToken;
exports.verifyToken = verifyToken;
exports.extractBearerToken = extractBearerToken;
exports.requireAuth = requireAuth;
exports.requireAdmin = requireAdmin;
const crypto_1 = __importDefault(require("crypto"));
const TOKEN_SECRET = process.env.AUTH_SECRET || 'cozastore-jwt-secret-key-2026-dev';
const TOKEN_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours
function hashPassword(password) {
    const salt = crypto_1.default.randomBytes(16).toString('hex');
    const hash = crypto_1.default.scryptSync(password, salt, 64).toString('hex');
    return `${salt}:${hash}`;
}
function verifyPassword(password, storedHash) {
    const parts = storedHash.split(':');
    if (parts.length !== 2)
        return false;
    const [salt, keyHex] = parts;
    if (!salt || !keyHex)
        return false;
    try {
        const derived = crypto_1.default.scryptSync(password, salt, 64);
        const keyBuf = Buffer.from(keyHex, 'hex');
        if (derived.length !== keyBuf.length)
            return false;
        return crypto_1.default.timingSafeEqual(derived, keyBuf);
    }
    catch {
        return false;
    }
}
function toPublicUser(user) {
    return {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
    };
}
function base64UrlEncode(input) {
    return Buffer.from(input)
        .toString('base64')
        .replace(/\+/g, '-')
        .replace(/\//g, '_')
        .replace(/=+$/g, '');
}
function base64UrlDecode(input) {
    const normalized = input.replace(/-/g, '+').replace(/_/g, '/');
    const pad = normalized.length % 4;
    const padded = pad ? normalized + '='.repeat(4 - pad) : normalized;
    return Buffer.from(padded, 'base64').toString('utf8');
}
function sign(data) {
    return base64UrlEncode(crypto_1.default.createHmac('sha256', TOKEN_SECRET).update(data).digest());
}
function createToken(user) {
    const payload = {
        sub: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        exp: Date.now() + TOKEN_TTL_MS,
    };
    const encodedPayload = base64UrlEncode(JSON.stringify(payload));
    const signature = sign(encodedPayload);
    return `${encodedPayload}.${signature}`;
}
function verifyToken(token) {
    const parts = token.split('.');
    if (parts.length !== 2)
        return null;
    const [encodedPayload, signature] = parts;
    if (!encodedPayload || !signature)
        return null;
    const expected = sign(encodedPayload);
    const sigBuf = Buffer.from(signature, 'utf8');
    const expBuf = Buffer.from(expected, 'utf8');
    if (sigBuf.length !== expBuf.length)
        return null;
    if (!crypto_1.default.timingSafeEqual(sigBuf, expBuf))
        return null;
    try {
        const payload = JSON.parse(base64UrlDecode(encodedPayload));
        if (!payload.sub || !payload.email || !payload.role || typeof payload.exp !== 'number') {
            return null;
        }
        if (Date.now() > payload.exp)
            return null;
        return payload;
    }
    catch {
        return null;
    }
}
function extractBearerToken(req) {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer '))
        return null;
    return header.slice(7).trim() || null;
}
function requireAuth(req, res, next) {
    const token = extractBearerToken(req);
    if (!token) {
        res.status(401).json({ message: 'Authentication required. Please log in.' });
        return;
    }
    const payload = verifyToken(token);
    if (!payload) {
        res.status(401).json({ message: 'Session expired or invalid token. Please log in again.' });
        return;
    }
    req.user = {
        id: payload.sub,
        email: payload.email,
        fullName: payload.fullName,
        role: payload.role,
        createdAt: '',
    };
    next();
}
function requireAdmin(req, res, next) {
    if (!req.user) {
        res.status(401).json({ message: 'Authentication required.' });
        return;
    }
    if (req.user.role !== 'admin') {
        res.status(403).json({ message: 'Administrator privileges required.' });
        return;
    }
    next();
}
