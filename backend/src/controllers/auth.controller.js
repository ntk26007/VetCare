const authService = require('../services/auth.service');

async function register(req, res, next) {
    try {
        const data = await authService.register(req.body);
        res.status(201).json(data);
    } catch (err) {
        next(err);
    }
}

async function login(req, res, next) {
    try {
        const data = await authService.login(req.body);
        res.status(200).json(data);
    } catch (err) {
        next(err);
    }
}

async function refresh(req, res, next) {
    try {
        const data = await authService.refresh(req.body.refreshToken);
        res.status(200).json(data);
    } catch (err) {
        next(err);
    }
}

async function logout(req, res, next) {
    try {
        await authService.logout(req.body.refreshToken);
        res.status(204).send();
    } catch (err) {
        next(err);
    }
}

async function me(req, res, next) {
    try {
        const user = await authService.getProfile(req.user.id);
        res.status(200).json({ user });
    } catch (err) {
        next(err);
    }
}

module.exports = { register, login, refresh, logout, me };