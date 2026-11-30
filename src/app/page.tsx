import { Menu } from "@/components/menu";

/** Menú abierto sin QR (por ejemplo desde Instagram): la mesa se elige al confirmar el pedido. */
export default function Inicio() {
  return <Menu mesa={null} />;
}
