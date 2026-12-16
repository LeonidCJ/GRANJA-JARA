import { Controller, Get, Post, Patch, Param, Body, ParseIntPipe, UseGuards } from '@nestjs/common';
import { PrismaService } from '../../../../shared/infrastructure/prisma/prisma.service';
import { JwtAuthGuard } from '../../../auth/infrastructure/guards/jwt-auth.guard';

@Controller('productos')
export class ProductosController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async findAll() {
    return this.prisma.producto.findMany({
      where: {
        activo: true,
      },
      include: {
        categoria: true,
        raza: true,
      },
      orderBy: {
        nombre: 'asc',
      },
    });
  }

  @UseGuards(JwtAuthGuard)
  @Get('all')
  async findAllAdmin() {
    return this.prisma.producto.findMany({
      include: {
        categoria: true,
        raza: true,
      },
      orderBy: {
        nombre: 'asc',
      },
    });
  }

  @UseGuards(JwtAuthGuard)
  @Get('meta-data')
  async getMetaData() {
    const [categorias, razas] = await Promise.all([
      this.prisma.categoria.findMany({ orderBy: { nombre: 'asc' } }),
      this.prisma.raza.findMany({ orderBy: { nombre: 'asc' } }),
    ]);
    return { categorias, razas };
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  async create(@Body() data: any) {
    return this.prisma.producto.create({
      data: {
        nombre: data.nombre,
        descripcion: data.descripcion,
        precio: Number(data.precio),
        stockTotal: Number(data.stockTotal),
        unidadMedida: data.unidadMedida,
        categoriaId: Number(data.categoriaId),
        razaId: data.razaId ? Number(data.razaId) : null,
        edad: data.edad,
        detallesTecnicos: data.detallesTecnicos,
        activo: true,
      },
    });
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() data: { precio?: number; stockTotal?: number; activo?: boolean },
  ) {
    return this.prisma.producto.update({
      where: { id },
      data: {
        ...data,
        precio: data.precio !== undefined ? Number(data.precio) : undefined,
      },
    });
  }
}
