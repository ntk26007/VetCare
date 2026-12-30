const prisma = require('../config/prisma');

function findAll({ skip, take, search }) {
    const where = search
        ? { name: { contains: search, mode: 'insensitive' } }
        : {};

    return prisma.$transaction([
        prisma.treatment.findMany({
            where,
            skip,
            take,
            orderBy: { id: 'asc' },
        }),
        prisma.treatment.count({ where }),
    ]);
}

function findById(id) {
    return prisma.treatment.findUnique({
        where: { id },
    });
}

function findByName(name) {
    return prisma.treatment.findUnique({
        where: { name },
    });
}

function create(data) {
    return prisma.treatment.create({ data });
}

function update(id, data) {
    return prisma.treatment.update({
        where: { id },
        data,
    });
}

function remove(id) {
    return prisma.treatment.delete({
        where: { id },
    });
}

module.exports = {
    findAll,
    findById,
    findByName,
    create,
    update,
    remove,
};