-- AlterTable
ALTER TABLE "recoleccion_huevos" ADD COLUMN     "usuario_id" INTEGER;

-- AddForeignKey
ALTER TABLE "recoleccion_huevos" ADD CONSTRAINT "recoleccion_huevos_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("usuario_id") ON DELETE SET NULL ON UPDATE CASCADE;
