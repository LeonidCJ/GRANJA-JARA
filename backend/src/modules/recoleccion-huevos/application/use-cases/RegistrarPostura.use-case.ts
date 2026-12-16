import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../../../shared/infrastructure/prisma/prisma.service';
import { RegistrarPosturaDto, TipoHuevo } from '../dtos/RegistrarPostura.dto';

@Injectable()
export class RegistrarPosturaUseCase {
  constructor(private readonly prisma: PrismaService) {}

  async execute(dto: RegistrarPosturaDto, usuarioId: number) {
    const { loteId, fechaPostura, cantidadRecolectada, tipoHuevo, diasCaducidadFertil } = dto;

    // 1. Verificar que el lote existe
    const lote = await this.prisma.lote.findUnique({
      where: { id: loteId },
    });

    if (!lote) {
      throw new BadRequestException(`El lote con ID ${loteId} no existe.`);
    }

    return await this.prisma.$transaction(async (tx: any) => {
      // 2. Registrar la recolección
      const recoleccion = await tx.recoleccionHuevo.create({
        data: {
          loteId,
          usuarioId, // Auditoría
          fechaPostura: new Date(fechaPostura),
          cantidadRecolectada,
          tipoHuevo,
          diasCaducidadFertil: diasCaducidadFertil || 10,
          stockDisponible: cantidadRecolectada,
          estado: 'FRESCO',
        },
      });

      // 3. Actualizar stock en productos (Tienda)
      // Buscamos el producto correspondiente a la categoría y raza
      // Para simplificar en este MVP, buscaremos por tipo_producto en la categoría
      const categoria = await tx.categoria.findFirst({
        where: {
          tipoProducto: tipoHuevo === TipoHuevo.FERTIL ? 'HUEVO_FERTIL' : 'HUEVO_CONSUMO',
        },
      });

      if (categoria) {
        const producto = await tx.producto.findFirst({
          where: {
            categoriaId: categoria.id,
            razaId: lote.razaId,
          },
        });

        if (producto) {
          await tx.producto.update({
            where: { id: producto.id },
            data: {
              stockTotal: {
                increment: cantidadRecolectada,
              },
            },
          });
        }
      }

      return recoleccion;
    });
  }
}
