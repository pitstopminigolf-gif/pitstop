import Link from "next/link";
import { AVISO, BRAND, pageById } from "@/content/sections";
import { sectionMetadata } from "@/lib/metadata";
import { CtaBand, PageHero, Section } from "@/components/site/blocks";

export const metadata = sectionMetadata("aviso-de-privacidad");

// Estructura estándar de aviso de privacidad integral (LFPDPPP).
// Los datos de la empresa van entre [corchetes] en content/sections.ts (AVISO). Debe revisarlo un abogado.
export default function AvisoPage() {
  const { company, address, email, updated } = AVISO;
  const { eyebrow, title, intro } = pageById("aviso-de-privacidad");
  return (
    <>
      <PageHero eyebrow={eyebrow} title={title} intro={intro} tone="black" short />
      <Section tone="cream">
        <div className="prose legal">
          <p>Última actualización: {updated}</p>

          <h2>1. Responsable</h2>
          <p>
            {company} (en adelante, &ldquo;{BRAND.name} {BRAND.tagline}&rdquo;), con domicilio en {address}, es responsable del
            tratamiento de tus datos personales, conforme a la Ley Federal de Protección de Datos Personales en Posesión de los
            Particulares (LFPDPPP) y demás normativa aplicable.
          </p>

          <h2>2. Datos personales que recabamos</h2>
          <p>Cuando llenas un formulario de este sitio recabamos:</p>
          <ul>
            <li>Nombre.</li>
            <li>Teléfono celular.</li>
            <li>Correo electrónico (opcional).</li>
            <li>Datos de tu visita: tipo de visita, fecha, hora, número de personas y comentarios.</li>
            <li>
              Datos de navegación: página desde la que nos escribes y, si llegaste por un anuncio o enlace de campaña, los
              parámetros de esa campaña (utm).
            </li>
          </ul>
          <p>No recabamos datos personales sensibles ni datos financieros a través de este sitio.</p>

          <h2>3. Finalidades del tratamiento</h2>
          <p>Usamos tus datos para estas finalidades, necesarias para atenderte (finalidades primarias):</p>
          <ul>
            <li>Recibir, revisar y confirmar tu solicitud de reserva o de información.</li>
            <li>Contactarte por WhatsApp, teléfono o correo sobre tu solicitud.</li>
            <li>Organizar tu visita o evento (cumpleaños, empresa o torneo).</li>
          </ul>
          <p>Y, si no te opones, para estas finalidades secundarias:</p>
          <ul>
            <li>Enviarte promociones, novedades y eventos de {BRAND.name}.</li>
            <li>Pedirte tu opinión sobre tu visita.</li>
            <li>Medir el desempeño de nuestros anuncios y de este sitio.</li>
          </ul>
          <p>
            Si no quieres que usemos tus datos para las finalidades secundarias, escríbenos a {email}. Negarte no afecta la
            atención de tu solicitud.
          </p>

          <h2>4. Transferencias y encargados</h2>
          <p>
            No vendemos ni transferimos tus datos a terceros para sus propios fines. Para operar el sitio y atenderte usamos
            proveedores que tratan los datos por cuenta nuestra (por ejemplo, hospedaje del sitio, mensajería de WhatsApp y envío
            de correos: [lista de proveedores]). Solo compartiremos tus datos sin tu consentimiento en los casos que permite la
            ley, como el requerimiento de una autoridad competente.
          </p>

          <h2>5. Derechos ARCO y revocación del consentimiento</h2>
          <p>
            Tienes derecho a <strong>acceder</strong> a tus datos, <strong>rectificarlos</strong> si son inexactos,{" "}
            <strong>cancelarlos</strong> cuando consideres que no se requieren para las finalidades señaladas, y{" "}
            <strong>oponerte</strong> a su uso para fines específicos (derechos ARCO). También puedes revocar el consentimiento
            que nos diste.
          </p>
          <p>Para ejercerlos, envía una solicitud a {email} con:</p>
          <ul>
            <li>Tu nombre y un medio para responderte.</li>
            <li>Un documento que acredite tu identidad (o la de tu representante legal).</li>
            <li>La descripción clara del derecho que quieres ejercer y de los datos involucrados.</li>
          </ul>
          <p>
            Te responderemos en un plazo máximo de [20] días hábiles y, si procede, haremos efectiva tu solicitud dentro de los
            [15] días hábiles siguientes.
          </p>

          <h2>6. Cómo limitar el uso de tus datos</h2>
          <p>
            Puedes pedirnos en cualquier momento que dejemos de enviarte promociones escribiendo a {email}, o respondiendo
            &ldquo;BAJA&rdquo; a cualquier mensaje que te enviemos.
          </p>

          <h2>7. Cookies y tecnologías de rastreo</h2>
          <p>
            Este sitio puede usar cookies y herramientas de medición (como Google Analytics o el píxel de Meta) para conocer
            cómo se usa el sitio y medir nuestros anuncios. [Confirmar cuáles se activan.] Puedes desactivarlas desde la
            configuración de tu navegador.
          </p>

          <h2>8. Contacto</h2>
          <p>
            Para cualquier duda sobre este aviso o sobre el tratamiento de tus datos, escríbenos a {email} o acude a {address}.
          </p>

          <h2>9. Cambios a este aviso</h2>
          <p>
            Podemos actualizar este aviso por cambios en la ley, en nuestros servicios o en nuestras prácticas. Publicaremos
            cualquier cambio en esta misma página (<Link href="/aviso-de-privacidad">pitstopminigolf.com/aviso-de-privacidad</Link>)
            con su fecha de actualización.
          </p>
        </div>
      </Section>
      <CtaBand />
    </>
  );
}
