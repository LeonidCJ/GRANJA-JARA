import WaveDivider from '@/components/ui/WaveDivider';
import { CornerBotanicalLeaves } from '@/components/ui/FarmDecorations';

interface PageHeaderProps {
  eyebrow?: string;
  icon?: React.ReactNode;
  title: string;
  description: string;
  /** Clase fill del WaveDivider inferior para conectar con la siguiente sección */
  waveFillClass?: string;
  /** Espacio inferior extra cuando la siguiente sección se superpone con margen negativo */
  overlapBottom?: boolean;
  children?: React.ReactNode;
}

export default function PageHeader({
  title,
  description,
  waveFillClass = 'fill-cream-100',
  overlapBottom = false,
  children,
}: PageHeaderProps) {
  const bottomPadding = overlapBottom
    ? 'pb-28 sm:pb-32 lg:pb-36'
    : 'pb-20 sm:pb-24 lg:pb-28';

  return (
    <section
      className={`relative bg-forest-900 pt-28 sm:pt-32 lg:pt-36 ${bottomPadding} px-4 sm:px-6 lg:px-8 text-center overflow-hidden`}
    >
      {/* Sello botánico consistente en encabezados de todas las páginas públicas */}
      <CornerBotanicalLeaves
        side="left"
        tone="dark"
        className="hidden sm:block absolute top-14 -left-4 w-32 lg:w-44 z-[5] opacity-75"
      />
      <CornerBotanicalLeaves
        side="right"
        tone="dark"
        className="hidden sm:block absolute top-14 -right-4 w-32 lg:w-44 z-[5] opacity-75"
      />

      <div className="max-w-3xl mx-auto space-y-4 relative z-10">
        <h1 className="text-3xl sm:text-5xl lg:text-6xl font-serif font-bold text-white text-balance">
          {title}
        </h1>
        <p className="text-sm sm:text-base lg:text-lg text-sage-100/90 text-balance max-w-2xl mx-auto leading-relaxed">
          {description}
        </p>
        {children}
      </div>

      <WaveDivider
        fillClass={waveFillClass}
        className="absolute bottom-0 left-0 right-0 -mb-px z-10"
      />
    </section>
  );
}
