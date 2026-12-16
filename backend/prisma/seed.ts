import { PrismaClient, TipoProducto, Role } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
import 'dotenv/config';
import * as bcrypt from 'bcrypt';

async function main() {
  console.log('Iniciando seed...');

  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const adapter = new PrismaPg(pool);
  const prisma = new PrismaClient({ adapter });

  // 0. Crear Usuarios de prueba
  const passwordHash = await bcrypt.hash('admin123', 10);

  await prisma.usuario.upsert({
    where: { email: 'admin@granjajara.com' },
    update: {},
    create: {
      email: 'admin@granjajara.com',
      password: passwordHash,
      role: Role.ADMINISTRADOR,
      nombre: 'Administrador Jara',
    },
  });

  await prisma.usuario.upsert({
    where: { email: 'operario@granjajara.com' },
    update: {},
    create: {
      email: 'operario@granjajara.com',
      password: passwordHash,
      role: Role.OPERARIO,
      nombre: 'Leonid Operario',
    },
  });

  await prisma.usuario.upsert({
    where: { email: 'cliente@ejemplo.com' },
    update: {},
    create: {
      email: 'cliente@ejemplo.com',
      password: passwordHash,
      role: Role.CLIENTE,
      nombre: 'Cliente Comprador',
    },
  });

  // 1. Crear Categorías
  const catFertil = await prisma.categoria.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      nombre: 'Huevos Fértiles',
      tipoProducto: TipoProducto.HUEVO_FERTIL,
      descripcion: 'Huevos aptos para incubación',
    },
  });

  const catConsumo = await prisma.categoria.upsert({
    where: { id: 2 },
    update: {},
    create: {
      id: 2,
      nombre: 'Huevos de Consumo',
      tipoProducto: TipoProducto.HUEVO_CONSUMO,
      descripcion: 'Huevos para venta directa al público',
    },
  });

  const catAves = await prisma.categoria.upsert({
    where: { id: 3 },
    update: {},
    create: {
      id: 3,
      nombre: 'Aves de Raza',
      tipoProducto: TipoProducto.AVE_VIVA,
      descripcion: 'Ejemplares de razas puras y pollitos',
    },
  });

  // 2. Crear Raza
  const razaBrahma = await prisma.raza.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      nombre: 'Brahma',
      descripcion: 'Raza de doble propósito, gigante y dócil',
      caracteristicasPostura: 'Postura media, huevos grandes de color crema',
    },
  });

  // 3. Crear Lote
  const lote = await prisma.lote.upsert({
    where: { codigo: 'LOTE-2026-BR-01' },
    update: {},
    create: {
      codigo: 'LOTE-2026-BR-01',
      razaId: razaBrahma.id,
      fechaNacimiento: new Date('2025-01-01'),
      cantidadInicial: 100,
      cantidadActual: 95,
      estadoSalud: 'Excelente',
    },
  });

  // 4. Crear Productos para la tienda
  await prisma.producto.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      nombre: 'Huevo Fértil Brahma',
      categoriaId: catFertil.id,
      razaId: razaBrahma.id,
      precio: 5.00,
      stockTotal: 120,
      unidadMedida: 'UNIDAD',
      detallesTecnicos: 'Tasa de eclosión est. 85%. Recolección < 3 días.',
    },
  });

  await prisma.producto.upsert({
    where: { id: 2 },
    update: {},
    create: {
      id: 2,
      nombre: 'Huevo de Consumo Brahma',
      categoriaId: catConsumo.id,
      razaId: razaBrahma.id,
      precio: 0.80,
      stockTotal: 300,
      unidadMedida: 'UNIDAD',
      detallesTecnicos: 'Frescura garantizada, recolección diaria.',
    },
  });

  await prisma.producto.upsert({
    where: { id: 3 },
    update: {},
    create: {
      id: 3,
      nombre: 'Pollitos Brahma (1 día)',
      categoriaId: catAves.id,
      razaId: razaBrahma.id,
      precio: 15.00,
      stockTotal: 50,
      unidadMedida: 'UNIDAD',
      edad: '1 día',
      detallesTecnicos: 'Vacunas: Marek aplicada. Requieren calor.',
    },
  });

  await prisma.producto.upsert({
    where: { id: 4 },
    update: {},
    create: {
      id: 4,
      nombre: 'Gallina Brahma Joven',
      categoriaId: catAves.id,
      razaId: razaBrahma.id,
      precio: 85.00,
      stockTotal: 10,
      unidadMedida: 'UNIDAD',
      edad: '16 semanas',
      detallesTecnicos: 'Vacunación completa. Cerca de iniciar postura.',
    },
  });

  await prisma.$disconnect();
  console.log('Seed finalizado con éxito.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
