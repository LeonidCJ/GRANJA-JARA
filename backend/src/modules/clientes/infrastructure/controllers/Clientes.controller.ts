import { Controller, Get, UseGuards, Res } from '@nestjs/common';
import * as express from 'express';
import { PrismaService } from '../../../../shared/infrastructure/prisma/prisma.service';
import { JwtAuthGuard } from '../../../auth/infrastructure/guards/jwt-auth.guard';
import * as ExcelJS from 'exceljs';

@Controller('clientes')
export class ClientesController {
  constructor(private readonly prisma: PrismaService) {}

  @UseGuards(JwtAuthGuard)
  @Get()
  async findAll() {
    return this.prisma.cliente.findMany({
      include: {
        _count: {
          select: { pedidos: true },
        },
      },
      orderBy: {
        nombres: 'asc',
      },
    });
  }

  @UseGuards(JwtAuthGuard)
  @Get('export')
  async exportExcel(@Res() res: express.Response) {
    const clientes = await this.prisma.cliente.findMany({
      include: {
        _count: {
          select: { pedidos: true },
        },
      },
      orderBy: { nombres: 'asc' },
    });

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Clientes Granja Jara');

    worksheet.columns = [
      { header: 'Nombres', key: 'nombres', width: 25 },
      { header: 'Apellidos', key: 'apellidos', width: 25 },
      { header: 'Email', key: 'email', width: 35 },
      { header: 'Teléfono', key: 'telefono', width: 15 },
      { header: 'Ciudad', key: 'ciudad', width: 20 },
      { header: 'Pedidos Realizados', key: 'pedidos', width: 20 },
    ];

    clientes.forEach(c => {
      worksheet.addRow({
        nombres: c.nombres,
        apellidos: c.apellidos,
        email: c.email,
        telefono: c.telefono,
        ciudad: c.ciudad || '---',
        pedidos: c._count.pedidos,
      });
    });

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    );
    res.setHeader(
      'Content-Disposition',
      'attachment; filename=' + 'Directorio_Clientes_Jara.xlsx',
    );

    await workbook.xlsx.write(res);
    res.end();
  }
}
