import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../../../../shared/infrastructure/prisma/prisma.service';

@Injectable()
export class DegradacionHuevosCron {
  private readonly logger = new Logger(DegradacionHuevosCron.name);

  constructor(private readonly prisma: PrismaService) {}

  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async handleDegradacionHuevos(): Promise<void> {
    this.logger.log('Ejecutando tarea programada: Degradación de huevos fértiles...');

    await this.prisma.$transaction(async (tx: any) => {
      // 1. Obtener registros vencidos (> X días desde postura)
      // Usamos dias_caducidad_fertil de cada registro
      const hoy = new Date();

      const recoleccionesVencidas = await tx.recoleccionHuevo.findMany({
        where: {
          tipoHuevo: 'FERTIL',
          estado: 'FRESCO',
          stockDisponible: { gt: 0 },
        },
      });

      const vencidos = recoleccionesVencidas.filter((r: any) => {
        const fechaLimite = new Date(r.fechaPostura);
        fechaLimite.setDate(fechaLimite.getDate() + r.diasCaducidadFertil);
        return fechaLimite <= hoy;
      });

      for (const recoleccion of vencidos) {
        this.logger.log(`Degradando recolección ID ${recoleccion.id} del lote ${recoleccion.loteId}`);

        // 2. Actualizar estado de la recolección
        await tx.recoleccionHuevo.update({
          where: { id: recoleccion.id },
          data: {
            estado: 'DEGRADADO_A_CONSUMO',
            tipoHuevo: 'CONSUMO'
          }
        });

        // 3. Ajustar stock en la tienda
        // Buscamos los productos correspondientes
        const prodFertil = await tx.producto.findFirst({
            where: { categoria: { tipoProducto: 'HUEVO_FERTIL' } }
        });

        const prodConsumo = await tx.producto.findFirst({
            where: { categoria: { tipoProducto: 'HUEVO_CONSUMO' } }
        });

        if (prodFertil) {
          await tx.producto.update({
            where: { id: prodFertil.id },
            data: { stockTotal: { decrement: recoleccion.stockDisponible } }
          });
        }

        if (prodConsumo) {
          await tx.producto.update({
            where: { id: prodConsumo.id },
            data: { stockTotal: { increment: recoleccion.stockDisponible } }
          });
        }
      }
    });

    this.logger.log('Proceso de degradación finalizado.');
  }
}
