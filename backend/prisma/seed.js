const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
    console.log('Iniciando carga de datos ficticios para VetCare...');

    // 1. Usuarios de prueba (Admin y User) con bcrypt 
    const adminPassword = await bcrypt.hash('Admin1234!', 10);
    const userPassword = await bcrypt.hash('Cliente1234!', 10);

    const adminUser = await prisma.user.upsert({
        where: { email: 'admin@vetcare.demo' },
        update: {},
        create: {
            email: 'admin@vetcare.demo',
            passwordHash: adminPassword,
            role: 'ADMIN',
        },
    });

    const clientUser = await prisma.user.upsert({
        where: { email: 'cliente@vetcare.demo' },
        update: {},
        create: {
            email: 'cliente@vetcare.demo',
            passwordHash: userPassword,
            role: 'USER',
        },
    });

    // 2. Propietario ficticio asociado al usuario demo
    const owner1 = await prisma.owner.upsert({
        where: { userId: clientUser.id },
        update: {},
        create: {
            userId: clientUser.id,
            fullName: 'Laura Demo Gómez',
            phone: '600000101',
            address: 'Calle Ficticia 12, Avilés',
        },
    });

    // 3. Mascotas ficticias (1:N con Owner)
    const existingPets = await prisma.pet.findMany({ where: { ownerId: owner1.id } });
    let pet1 = existingPets[0];

    if (!pet1) {
        pet1 = await prisma.pet.create({
            data: {
                ownerId: owner1.id,
                name: 'Toby',
                species: 'Perro',
                breed: 'Beagle',
                birthDate: new Date('2022-05-10'),
                weightKg: 11.5,
            },
        });

        await prisma.pet.create({
            data: {
                ownerId: owner1.id,
                name: 'Misu',
                species: 'Gato',
                breed: 'Común Europeo',
                birthDate: new Date('2023-09-01'),
                weightKg: 4.2,
            },
        });
    }

    // 4. Veterinarios ficticios
    const vet1 = await prisma.veterinarian.upsert({
        where: { licenseNumber: 'VET-AST-001' },
        update: {},
        create: {
            fullName: 'Dr. Carlos Ficticio Ruiz',
            licenseNumber: 'VET-AST-001',
            specialty: 'Medicina General',
            phone: '600000201',
        },
    });

    await prisma.veterinarian.upsert({
        where: { licenseNumber: 'VET-AST-002' },
        update: {},
        create: {
            fullName: 'Dra. Elena Prueba Sanz',
            licenseNumber: 'VET-AST-002',
            specialty: 'Cirugía y Traumatología',
            phone: '600000202',
        },
    });

    // 5. Tratamientos
    const vacuna = await prisma.treatment.upsert({
        where: { name: 'Vacuna Antirrábica' },
        update: {},
        create: {
            name: 'Vacuna Antirrábica',
            description: 'Inmunización anual obligatoria contra la rabia.',
            basePrice: 35.0,
            durationMin: 20,
        },
    });

    const revision = await prisma.treatment.upsert({
        where: { name: 'Revisión General Completa' },
        update: {},
        create: {
            name: 'Revisión General Completa',
            description: 'Auscultación, control de peso y exploración clínica.',
            basePrice: 40.0,
            durationMin: 30,
        },
    });

    // 6. Cita de ejemplo + relación M:N con atributos propios
    const existingAppointments = await prisma.appointment.count();
    if (existingAppointments === 0) {
        await prisma.appointment.create({
            data: {
                petId: pet1.id,
                veterinarianId: vet1.id,
                appointmentDate: new Date('2027-01-15T10:30:00Z'),
                reason: 'Revisión anual y vacunación',
                status: 'SCHEDULED',
                clinicalNotes: 'Paciente tranquilo, sin alergias registradas.',
                treatments: {
                    create: [
                        {
                            treatmentId: revision.id,
                            quantity: 1,
                            appliedPrice: 40.0,
                            dosageNotes: 'Exploración estándar completa',
                        },
                        {
                            treatmentId: vacuna.id,
                            quantity: 1,
                            appliedPrice: 35.0,
                            dosageNotes: '1 dosis subcutánea lote DEMO-2027',
                        },
                    ],
                },
            },
        });
    }

    console.log('Seed completado correctamente:', { admin: adminUser.email, client: clientUser.email });
}

main()
    .catch((e) => {
        console.error('Error en seed:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });