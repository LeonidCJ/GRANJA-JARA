interface RevealProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}

/** Contenedor limpio sin apariciones demoradas al hacer scroll */
export default function Reveal({ children, className = '' }: RevealProps) {
  return <div className={className}>{children}</div>;
}
