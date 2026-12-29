const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const AppError = require('../errors/AppError');
const userRepository = require('../repositories/user.repository');
const refreshTokenRepository = require('../repositories/refreshToken.repository');
const {
    jwtAccessSecret,
    jwtRefreshSecret,
    jwtAccessExpiresIn,
    jwtRefreshExpiresIn,
} = require('../config/env');

function hashToken(token) {
    return crypto.createHash('sha256').update(token).digest('hex');
}

function signAccessToken(user) {
    return jwt.sign(
        { sub: String(user.id), email: user.email, role: user.role },
        jwtAccessSecret,
        { expiresIn: jwtAccessExpiresIn }
    );
}

async function issueTokens(user) {
    const accessToken = signAccessToken(user);
    const refreshToken = jwt.sign(
        { sub: String(user.id), jti: crypto.randomUUID() },
        jwtRefreshSecret,
        { expiresIn: jwtRefreshExpiresIn }
    );

    const decoded = jwt.decode(refreshToken);
    const expiresAt = new Date(decoded.exp * 1000);

    await refreshTokenRepository.create({
        tokenHash: hashToken(refreshToken),
        userId: user.id,
        expiresAt,
    });

    return { accessToken, refreshToken };
}

function sanitizeUser(user) {
    return {
        id: user.id,
        email: user.email,
        role: user.role,
        owner: user.owner || null,
    };
}

async function register({ email, password, fullName, phone, address }) {
    const normalizedEmail = email.toLowerCase();
    const existing = await userRepository.findByEmail(normalizedEmail);
    if (existing) {
        throw new AppError(
            409,
            'Conflict',
            'Ya existe una cuenta registrada con ese correo electrónico.',
            'https://vetcare.demo/errors/email-exists'
        );
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await userRepository.createUserWithOwner({
        email: normalizedEmail,
        passwordHash,
        fullName,
        phone,
        address,
    });

    const tokens = await issueTokens(user);
    return { user: sanitizeUser(user), ...tokens };
}

async function login({ email, password }) {
    const normalizedEmail = email.toLowerCase();
    const user = await userRepository.findByEmail(normalizedEmail);
    if (!user) {
        throw new AppError(
            401,
            'Unauthorized',
            'Credenciales incorrectas.',
            'https://vetcare.demo/errors/invalid-credentials'
        );
    }

    const validPassword = await bcrypt.compare(password, user.passwordHash);
    if (!validPassword) {
        throw new AppError(
            401,
            'Unauthorized',
            'Credenciales incorrectas.',
            'https://vetcare.demo/errors/invalid-credentials'
        );
    }

    const tokens = await issueTokens(user);
    return { user: sanitizeUser(user), ...tokens };
}

async function refresh(refreshToken) {
    let payload;
    try {
        payload = jwt.verify(refreshToken, jwtRefreshSecret);
    } catch {
        throw new AppError(
            401,
            'Unauthorized',
            'El refresh token es inválido o ha expirado.',
            'https://vetcare.demo/errors/refresh-invalid'
        );
    }

    const tokenHash = hashToken(refreshToken);
    const stored = await refreshTokenRepository.findByHash(tokenHash);
    if (!stored || stored.revoked || stored.expiresAt < new Date()) {
        throw new AppError(
            401,
            'Unauthorized',
            'El refresh token ha sido revocado o ha expirado.',
            'https://vetcare.demo/errors/refresh-revoked'
        );
    }

    if (String(stored.userId) !== String(payload.sub)) {
        throw new AppError(
            401,
            'Unauthorized',
            'El refresh token no coincide con el usuario.',
            'https://vetcare.demo/errors/refresh-mismatch'
        );
    }

    await refreshTokenRepository.revokeByHash(tokenHash);
    const tokens = await issueTokens(stored.user);
    return { user: sanitizeUser(stored.user), ...tokens };
}

async function logout(refreshToken) {
    await refreshTokenRepository.revokeByHash(hashToken(refreshToken));
}

async function getProfile(userId) {
    const user = await userRepository.findById(userId);
    if (!user) {
        throw new AppError(
            404,
            'Not Found',
            'Usuario no encontrado.',
            'https://vetcare.demo/errors/not-found'
        );
    }
    return sanitizeUser(user);
}

module.exports = { register, login, refresh, logout, getProfile };