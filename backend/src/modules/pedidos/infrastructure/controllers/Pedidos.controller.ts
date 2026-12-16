import { Controller, Post, Body, Get, Patch, Param, ParseIntPipe, UseGuards, Request, Res } from '@nestjs/common';
import * as express from 'express';
import { ProcesarCheckoutUseCase } from '../../application/use-cases/ProcesarCheckout.use-case';
import { CrearPedidoDto } from '../../application/dtos/CrearPedido.dto';
import { PrismaService } from '../../../../shared/infrastructure/prisma/prisma.service';
import { JwtAuthGuard } from '../../../auth/infrastructure/guards/jwt-auth.guard';
import * as ExcelJS from 'exceljs';

@Controller('pedidos')
export class PedidosController {
  constructor(
    private readonly procesarCheckoutUseCase: ProcesarCheckoutUseCase,
    private readonly prisma: PrismaService,
  ) {}

  @Post()
  async crear(@Body() dto: CrearPedidoDto) {
    return this.procesarCheckoutUseCase.execute(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Get('stats')
  async getStats() {
    const orders = await this.prisma.pedido.findMany({
      include: {
        detalles: {
          include: {
            producto: true,
          },
        },
      },
    });

    // Agrupar ventas por día
    const salesByDay = orders.reduce((acc: Record<string, number>, order) => {
      const day = order.fechaPedido.toISOString().split('T')[0];
      acc[day] = (acc[day] || 0) + Number(order.total);
      return acc;
    }, {});

    const chartData = Object.entries(salesByDay)
      .map(([date, total]) => ({ date, total }))
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-7); // Últimos 7 días

    // Top productos
    const productSales: Record<string, number> = {};
    orders.forEach(order => {
      order.detalles.forEach(det => {
        const name = det.producto?.nombre || 'Desconocido';
        productSales[name] = (productSales[name] || 0) + det.cantidad;
      });
    });

    const topProducts = Object.entries(productSales)
      .map(([name, quantity]) => ({ name, quantity }))
      .sort((a: any, b: any) => b.quantity - a.quantity)
      .slice(0, 5);

    return { chartData, topProducts };
  }

  @Get('rastrear/:id')
  async trackOrder(@Param('id', ParseIntPipe) id: number) {
    return this.prisma.pedido.findUnique({
      where: { id },
      include: {
        seguimientos: {
          orderBy: { fecha: 'desc' },
        },
        detalles: {
          include: { producto: true }
        }
      },
    });
  }

  @UseGuards(JwtAuthGuard)
  @Post(':id/seguimiento')
  async addTrackingUpdate(
    @Param('id', ParseIntPipe) id: number,
    @Body() data: { titulo: string; descripcion?: string; ubicacion?: string; icono?: string },
  ) {
    return this.prisma.seguimientoPedido.create({
      data: {
        pedidoId: id,
        titulo: data.titulo,
        descripcion: data.descripcion,
        ubicacion: data.ubicacion,
        icono: data.icono || 'package',
      },
    });
  }

  @UseGuards(JwtAuthGuard)
  @Get('export')
  async exportExcel(@Res() res: express.Response) {
    const orders = await this.prisma.pedido.findMany({
      include: {
        cliente: true,
        detalles: {
          include: {
            producto: true,
          },
        },
      },
      orderBy: { fechaPedido: 'desc' },
    });

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Ventas Granja Jara');

    worksheet.columns = [
      { header: 'ID Pedido', key: 'id', width: 10 },
      { header: 'Fecha', key: 'fecha', width: 20 },
      { header: 'Cliente', key: 'cliente', width: 30 },
      { header: 'Email', key: 'email', width: 30 },
      { header: 'Total (S/)', key: 'total', width: 15 },
      { header: 'Estado', key: 'estado', width: 20 },
      { header: 'Productos', key: 'productos', width: 50 },
    ];

    orders.forEach(order => {
      const productosStr = order.detalles
        .map(d => `${d.producto?.nombre} (x${d.cantidad})`)
        .join(', ');

      worksheet.addRow({
        id: order.id,
        fecha: order.fechaPedido.toLocaleString(),
        cliente: `${order.cliente?.nombres} ${order.cliente?.apellidos}`,
        email: order.cliente?.email,
        total: Number(order.total),
        estado: order.estadoPedido,
        productos: productosStr,
      });
    });

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    );
    res.setHeader(
      'Content-Disposition',
      'attachment; filename=' + 'Ventas_Granja_Jara.xlsx',
    );

    await workbook.xlsx.write(res);
    res.end();
  }

  @UseGuards(JwtAuthGuard)
  @Get('mis-pedidos')
  async findMine(@Request() req: any) {
    return this.prisma.pedido.findMany({
      where: {
        cliente: {
          email: req.user.email,
        },
      },
      include: {
        detalles: {
          include: {
            producto: true,
          },
        },
      },
      orderBy: {
        fechaPedido: 'desc',
      },
    });
  }

  @UseGuards(JwtAuthGuard)
  @Get('pendientes-despacho')
  async findToDispatch() {
    return this.prisma.pedido.findMany({
      where: {
        estadoPedido: 'PAGADO',
      },
      include: {
        cliente: true,
        detalles: {
          include: {
            producto: true,
          },
        },
      },
      orderBy: {
        fechaPedido: 'asc',
      },
    });
  }

  @Get()
  async findAll() {
    return this.prisma.pedido.findMany({
      include: {
        cliente: true,
        detalles: {
          include: {
            producto: true,
          },
        },
      },
      orderBy: {
        fechaPedido: 'desc',
      },
    });
  }

  @Patch(':id/estado')
  async updateEstado(
    @Param('id', ParseIntPipe) id: number,
    @Body('estado') estado: string,
  ) {
    return this.prisma.pedido.update({
      where: { id },
      data: { estadoPedido: estado },
    });
  }
}
