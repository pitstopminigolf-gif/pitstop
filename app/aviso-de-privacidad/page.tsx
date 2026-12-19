import { AVISO, BRAND } from "@/content/sections";
import { avisoMetadata } from "@/lib/metadata";

export const metadata = avisoMetadata;

// Aviso de privacidad simplificado (LFPDPPP). Los datos que faltan van entre [CORCHETES] en content/sections.ts (AVISO).
export default function AvisoPage() {
  const { title, company, address, email, updated } = AVISO;
  return (
    <div className="section tone-cream">
      <div className="container">
        <div className="prose legal">
          <h1 className="title-display">{title}</h1>
          <p className="muted">Última actualización: {updated}</p>

          <h2>Responsable</h2>
          <p>
            {company} (&ldquo;{BRAND.name} {BRAND.tagline}&rdquo;), con domicilio en {address}, es responsable del uso y la
            protección de tus datos personales, conforme a la Ley Federal de Protección de Datos Personales en Posesión de los
            Particulares.
          </p>

          <h2>Datos que recabamos</h2>
          <p>Cuando llenas un formulario de este sitio recabamos:</p>
          <ul>
            <li>Nombre.</li>
            <li>Teléfono.</li>
            <li>Correo electrónico (opcional).</li>
            <li>Fecha y tipo de evento o visita, hora, número de personas y comentarios.</li>
            <li>
              La página desde la que nos escribes y, si llegaste por un anuncio, los parámetros de esa campaña (utm).
            </li>
          </ul>
          <p>No recabamos datos personales sensibles ni datos financieros a través de este sitio.</p>

          <h2>Para qué los usamos</h2>
          <p>Para atender tu solicitud de reserva o cotización y contactarte por WhatsApp.</p>

          <h2>Derechos ARCO</h2>
          <p>
            Puedes acceder a tus datos, rectificarlos, cancelarlos u oponerte a su uso (derechos ARCO), así como revocar el
            consentimiento que nos diste. Para hacerlo, escríbenos a {email} con tu nombre, un medio para responderte, un
            documento que acredite tu identidad y el derecho que quieres ejercer.
          </p>

          <h2>Contacto</h2>
          <p>
            Para cualquier duda sobre este aviso o sobre tus datos, escríbenos a {email}. Si cambia este aviso, publicaremos la
            nueva versión en esta misma página.
          </p>
        </div>
      </div>
    </div>
  );
}
