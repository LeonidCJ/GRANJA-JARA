import { Controller, Get, Patch, Param, Body, ParseIntPipe, UseGuards } from '@nestjs/common';
import { PrismaService } from '../../../../shared/infrastructure/prisma/prisma.service';
import { JwtAuthGuard } from '../../../auth/infrastructure/guards/jwt-auth.guard';

@Controller('lotes')
export class LotesController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async findAll() {
    return this.prisma.lote.findMany({
      include: {
        raza: true,
      },
    });
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id/baja')
  async registrarBaja(
    @Param('id', ParseIntPipe) id: number,
    @Body('cantidad') cantidad: number,
  ) {
    return this.prisma.lote.update({
      where: { id },
      data: {
        cantidadActual: {
          decrement: cantidad,
        },
      },
    });
  }
}
