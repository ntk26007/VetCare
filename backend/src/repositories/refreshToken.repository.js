const prisma = require('../config/prisma');

function create({ tokenHash, userId, expiresAt }) {
    return prisma.refreshToken.create({
        data: { tokenHash, userId, expiresAt },
    });
}

function findByHash(tokenHash) {
    return prisma.refreshToken.findUnique({
        where: { tokenHash },
        include: {
            user: {
                select: { id: true, email: true, role: true, owner: true },
            },
        },
    });
}

function revokeByHash(tokenHash) {
    return prisma.refreshToken.updateMany({
        where: { tokenHash, revoked: false },
        data: { revoked: true },
    });
}

module.exports = { create, findByHash, revokeByHash };