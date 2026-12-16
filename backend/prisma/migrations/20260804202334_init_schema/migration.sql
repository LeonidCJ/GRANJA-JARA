-- CreateEnum
CREATE TYPE "TipoProducto" AS ENUM ('AVE_VIVA', 'HUEVO_FERTIL', 'HUEVO_CONSUMO', 'INSUMO');

-- CreateEnum
CREATE TYPE "TipoHuevo" AS ENUM ('FERTIL', 'CONSUMO');

-- CreateTable
CREATE TABLE "categorias" (
    "categoria_id" SERIAL NOT NULL,
    "nombre" VARCHAR(100) NOT NULL,
    "descripcion" TEXT,
    "tipo_producto" "TipoProducto" NOT NULL,

    CONSTRAINT "categorias_pkey" PRIMARY KEY ("categoria_id")
);

-- CreateTable
CREATE TABLE "razas" (
    "raza_id" SERIAL NOT NULL,
    "nombre_raza" VARCHAR(100) NOT NULL,
    "descripcion" TEXT,
    "caracteristicas_postura" TEXT,

    CONSTRAINT "razas_pkey" PRIMARY KEY ("raza_id")
);

-- CreateTable
CREATE TABLE "lotes" (
    "lote_id" SERIAL NOT NULL,
    "codigo_lote" VARCHAR(50) NOT NULL,
    "raza_id" INTEGER,
    "fecha_nacimiento" DATE NOT NULL,
    "cantidad_inicial" INTEGER NOT NULL,
    "cantidad_actual" INTEGER NOT NULL,
    "estado_salud" VARCHAR(50) NOT NULL DEFAULT 'Excelente',
    "notas_vacunacion" TEXT,

    CONSTRAINT "lotes_pkey" PRIMARY KEY ("lote_id")
);

-- CreateTable
CREATE TABLE "productos" (
    "producto_id" SERIAL NOT NULL,
    "categoria_id" INTEGER,
    "raza_id" INTEGER,
    "nombre" VARCHAR(150) NOT NULL,
    "descripcion" TEXT,
    "precio" DECIMAL(10,2) NOT NULL,
    "stock_total" INTEGER NOT NULL DEFAULT 0,
    "unidad_medida" VARCHAR(20) NOT NULL DEFAULT 'UNIDAD',
    "activo" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "productos_pkey" PRIMARY KEY ("producto_id")
);

-- CreateTable
CREATE TABLE "recoleccion_huevos" (
    "recoleccion_id" SERIAL NOT NULL,
    "lote_id" INTEGER,
    "fecha_postura" DATE NOT NULL,
    "cantidad_recolectada" INTEGER NOT NULL,
    "tipo_huevo" "TipoHuevo" NOT NULL,
    "dias_caducidad_fertil" INTEGER NOT NULL DEFAULT 10,
    "estado" VARCHAR(30) NOT NULL DEFAULT 'FRESCO',
    "stock_disponible" INTEGER NOT NULL,

    CONSTRAINT "recoleccion_huevos_pkey" PRIMARY KEY ("recoleccion_id")
);

-- CreateTable
CREATE TABLE "clientes" (
    "cliente_id" SERIAL NOT NULL,
    "nombres" VARCHAR(100) NOT NULL,
    "apellidos" VARCHAR(100) NOT NULL,
    "email" VARCHAR(150) NOT NULL,
    "telefono" VARCHAR(20) NOT NULL,
    "direccion" TEXT,
    "ciudad" VARCHAR(100),
    "departamento" VARCHAR(100),

    CONSTRAINT "clientes_pkey" PRIMARY KEY ("cliente_id")
);

-- CreateTable
CREATE TABLE "pedidos" (
    "pedido_id" SERIAL NOT NULL,
    "cliente_id" INTEGER,
    "fecha_pedido" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "estado_pedido" VARCHAR(30) NOT NULL DEFAULT 'PENDIENTE_PAGO',
    "tipo_envio" VARCHAR(30),
    "metodo_pago" VARCHAR(50) NOT NULL,
    "total" DECIMAL(10,2) NOT NULL,
    "codigo_rastreo" VARCHAR(100),
    "direccion_envio" TEXT NOT NULL,

    CONSTRAINT "pedidos_pkey" PRIMARY KEY ("pedido_id")
);

-- CreateTable
CREATE TABLE "detalle_pedidos" (
    "detalle_id" SERIAL NOT NULL,
    "pedido_id" INTEGER,
    "producto_id" INTEGER,
    "cantidad" INTEGER NOT NULL,
    "precio_unitario" DECIMAL(10,2) NOT NULL,
    "subtotal" DECIMAL(10,2) NOT NULL,

    CONSTRAINT "detalle_pedidos_pkey" PRIMARY KEY ("detalle_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "lotes_codigo_lote_key" ON "lotes"("codigo_lote");

-- CreateIndex
CREATE UNIQUE INDEX "clientes_email_key" ON "clientes"("email");

-- AddForeignKey
ALTER TABLE "lotes" ADD CONSTRAINT "lotes_raza_id_fkey" FOREIGN KEY ("raza_id") REFERENCES "razas"("raza_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "productos" ADD CONSTRAINT "productos_categoria_id_fkey" FOREIGN KEY ("categoria_id") REFERENCES "categorias"("categoria_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "productos" ADD CONSTRAINT "productos_raza_id_fkey" FOREIGN KEY ("raza_id") REFERENCES "razas"("raza_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recoleccion_huevos" ADD CONSTRAINT "recoleccion_huevos_lote_id_fkey" FOREIGN KEY ("lote_id") REFERENCES "lotes"("lote_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pedidos" ADD CONSTRAINT "pedidos_cliente_id_fkey" FOREIGN KEY ("cliente_id") REFERENCES "clientes"("cliente_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "detalle_pedidos" ADD CONSTRAINT "detalle_pedidos_pedido_id_fkey" FOREIGN KEY ("pedido_id") REFERENCES "pedidos"("pedido_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "detalle_pedidos" ADD CONSTRAINT "detalle_pedidos_producto_id_fkey" FOREIGN KEY ("producto_id") REFERENCES "productos"("producto_id") ON DELETE SET NULL ON UPDATE CASCADE;
