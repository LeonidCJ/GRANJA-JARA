import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../../../shared/infrastructure/prisma/prisma.service';
import { CrearPedidoDto } from '../dtos/CrearPedido.dto';

@Injectable()
export class ProcesarCheckoutUseCase {
  constructor(private readonly prisma: PrismaService) {}

  async execute(dto: CrearPedidoDto) {
    return await this.prisma.$transaction(async (tx: any) => {
      // 1. Crear o actualizar cliente
      const cliente = await tx.cliente.upsert({
        where: { email: dto.email },
        update: {
          nombres: dto.nombres,
          apellidos: dto.apellidos,
          telefono: dto.telefono,
          direccion: dto.direccionEnvio,
        },
        create: {
          nombres: dto.nombres,
          apellidos: dto.apellidos,
          email: dto.email,
          telefono: dto.telefono,
          direccion: dto.direccionEnvio,
        },
      });

      // 2. Calcular total y preparar detalles
      let totalPedido = 0;
      const detallesData = [];

      for (const item of dto.items) {
        const producto = await tx.producto.findUnique({
          where: { id: item.productoId },
        });

        if (!producto || !producto.activo) {
          throw new BadRequestException(`Producto ${item.productoId} no disponible.`);
        }

        if (producto.stockTotal < item.cantidad) {
          throw new BadRequestException(`Stock insuficiente para ${producto.nombre}.`);
        }

        const subtotal = Number(producto.precio) * item.cantidad;
        totalPedido += subtotal;

        detallesData.push({
          productoId: item.productoId,
          cantidad: item.cantidad,
          precioUnitario: producto.precio,
          subtotal: subtotal,
        });

        // 3. Descontar Stock
        await tx.producto.update({
          where: { id: item.productoId },
          data: {
            stockTotal: { decrement: item.cantidad },
          },
        });
      }

      // 4. Crear el pedido
      const pedido = await tx.pedido.create({
        data: {
          clienteId: cliente.id,
          total: totalPedido,
          metodoPago: dto.metodoPago,
          direccionEnvio: dto.direccionEnvio,
          estadoPedido: 'PENDIENTE_PAGO',
          detalles: {
            create: detallesData,
          },
        },
        include: {
          detalles: true,
        },
      });

      return pedido;
    });
  }
}
