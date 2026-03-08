import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Create admin user
  const senhaHash = await bcrypt.hash('admin123', 10);

  const admin = await prisma.funcionario.upsert({
    where: { email: 'admin@clinica.com' },
    update: {},
    create: {
      nome: 'Dr. Admin',
      cargo: 'VETERINARIO',
      email: 'admin@clinica.com',
      senha: senhaHash,
      telefone: '(11) 99999-0000',
    },
  });

  const recepcionista = await prisma.funcionario.upsert({
    where: { email: 'recepcao@clinica.com' },
    update: {},
    create: {
      nome: 'Ana Recepcao',
      cargo: 'RECEPCIONISTA',
      email: 'recepcao@clinica.com',
      senha: await bcrypt.hash('recepcao123', 10),
      telefone: '(11) 99999-0001',
    },
  });

  // Create sample clients
  const cliente1 = await prisma.cliente.upsert({
    where: { cpf: '123.456.789-00' },
    update: {},
    create: {
      nome: 'João Silva',
      cpf: '123.456.789-00',
      telefone: '(11) 98765-4321',
      email: 'joao@email.com',
      endereco: 'Rua das Flores, 123',
      cidade: 'São Paulo',
    },
  });

  const cliente2 = await prisma.cliente.upsert({
    where: { cpf: '987.654.321-00' },
    update: {},
    create: {
      nome: 'Maria Souza',
      cpf: '987.654.321-00',
      telefone: '(11) 91234-5678',
      email: 'maria@email.com',
      endereco: 'Av. Principal, 456',
      cidade: 'São Paulo',
    },
  });

  // Create sample pets
  await prisma.pet.upsert({
    where: { id: 1 },
    update: {},
    create: {
      nome: 'Rex',
      especie: 'Cão',
      raca: 'Labrador',
      sexo: 'Macho',
      dataNascimento: new Date('2020-03-15'),
      peso: 28.5,
      clienteId: cliente1.id,
    },
  });

  await prisma.pet.upsert({
    where: { id: 2 },
    update: {},
    create: {
      nome: 'Mia',
      especie: 'Gato',
      raca: 'Persa',
      sexo: 'Fêmea',
      dataNascimento: new Date('2021-07-20'),
      peso: 4.2,
      clienteId: cliente2.id,
    },
  });

  console.log('Seed completed!');
  console.log('Admin login: admin@clinica.com / admin123');
  console.log('Recepcionista login: recepcao@clinica.com / recepcao123');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
