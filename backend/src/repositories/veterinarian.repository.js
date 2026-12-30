const prisma = require('../config/prisma');

function findAll({ skip, take, active }) {
    const where = active === undefined ? {} : { active };

    return prisma.$transaction([
        prisma.veterinarian.findMany({
            where,
            skip,
            take,
            orderBy: { id: 'asc' },
        }),
        prisma.veterinarian.count({ where }),
    ]);
}

function findById(id) {
    return prisma.veterinarian.findUnique({
        where: { id },
    });
}

function findByLicenseNumber(licenseNumber) {
    return prisma.veterinarian.findUnique({
        where: { licenseNumber },
    });
}

function create(data) {
    return prisma.veterinarian.create({ data });
}

function update(id, data) {
    return prisma.veterinarian.update({
        where: { id },
        data,
    });
}

function remove(id) {
    return prisma.veterinarian.delete({
        where: { id },
    });
}

module.exports = {
    findAll,
    findById,
    findByLicenseNumber,
    create,
    update,
    remove,
};