const prisma = require('../config/prisma');

function findByEmail(email) {
    return prisma.user.findUnique({
        where: { email },
        include: { owner: true },
    });
}

function findById(id) {
    return prisma.user.findUnique({
        where: { id },
        select: {
            id: true,
            email: true,
            role: true,
            createdAt: true,
            owner: true,
        },
    });
}

function createUserWithOwner({ email, passwordHash, fullName, phone, address }) {
    return prisma.$transaction(async (tx) => {
        const user = await tx.user.create({
            data: {
                email,
                passwordHash,
                role: 'USER',
            },
        });

        const owner = await tx.owner.create({
            data: {
                userId: user.id,
                fullName,
                phone,
                address,
            },
        });

        return {
            id: user.id,
            email: user.email,
            role: user.role,
            createdAt: user.createdAt,
            owner,
        };
    });
}

module.exports = { findByEmail, findById, createUserWithOwner };