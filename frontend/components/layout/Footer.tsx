'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Footer() {
  const pathname = usePathname();

  // No mostrar footer en áreas de GESTIÓN (Campo o Admin)
  if (pathname.startsWith('/campo') || pathname.startsWith('/admin')) return null;

  return (
    <footer className="bg-forest-900 text-white pt-24 pb-12 px-6 sm:px-12 relative overflow-hidden">
      {/* Decorative background circle */}
      <div className="absolute top-0 right-0 w-[30%] h-full bg-forest-800 rounded-l-full -z-0 opacity-20"></div>

      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-16 relative z-10">
        {/* Brand Info */}
        <div className="col-span-1 md:col-span-2 space-y-8">
          <Link href="/" className="flex items-center gap-3">
             <div className="bg-yolk-500 p-2 rounded-xl">
               <span className="text-2xl">🌿</span>
             </div>
             <span className="font-serif text-3xl font-bold tracking-tighter uppercase leading-none">
               Granja Jara
             </span>
          </Link>
          <p className="text-sage-100 font-light max-w-sm leading-relaxed text-lg italic">
            "Comprometidos con la excelencia avícola orgánica, llevando la esencia del campo peruano directamente a su mesa."
          </p>
          <div className="flex gap-4">
             <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center hover:bg-yolk-500 transition-colors cursor-pointer">FB</div>
             <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center hover:bg-yolk-500 transition-colors cursor-pointer">IG</div>
             <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center hover:bg-yolk-500 transition-colors cursor-pointer">WA</div>
          </div>
        </div>

        {/* Navigation */}
        <div className="space-y-8">
          <h4 className="font-serif text-xl text-yolk-500 italic">Mapa del Sitio</h4>
          <ul className="space-y-4 text-sm font-medium uppercase tracking-widest text-sage-200">
            <li><Link href="/" className="hover:text-yolk-500 transition-colors">Inicio</Link></li>
            <li><Link href="/catalogo" className="hover:text-yolk-500 transition-colors">Productos</Link></li>
            <li><Link href="/nosotros" className="hover:text-yolk-500 transition-colors">Nosotros</Link></li>
            <li><Link href="/contacto" className="hover:text-yolk-500 transition-colors">Contacto</Link></li>
          </ul>
        </div>

        {/* Corporate */}
        <div className="space-y-8">
          <h4 className="font-serif text-xl text-yolk-500 italic">Acceso Seguro</h4>
          <ul className="space-y-4 text-sm font-medium uppercase tracking-widest text-sage-200">
            <li><Link href="/login" className="hover:text-yolk-500 transition-colors">Portal Personal</Link></li>
            <li><a href="#" className="hover:text-yolk-500 transition-colors">Certificaciones</a></li>
            <li><a href="#" className="hover:text-yolk-500 transition-colors">Envío y Devoluciones</a></li>
          </ul>
        </div>
      </div>

      <div className="max-w-7xl mx-auto mt-24 pt-8 border-t border-white/10 flex flex-col sm:flex-row justify-between items-center gap-6 relative z-10 text-center sm:text-left">
        <p className="text-sage-400 text-[10px] uppercase tracking-[0.4em] font-bold">
          © 2026 GRANJA JARA · TODOS LOS DERECHOS RESERVADOS
        </p>
        <div className="flex items-center gap-2">
            <span className="text-[10px] uppercase tracking-widest text-sage-500 font-bold">Powered by</span>
            <span className="font-serif text-xs text-white opacity-60">Tecnología Rural</span>
        </div>
      </div>
    </footer>
  );
}
