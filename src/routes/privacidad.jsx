import { createFileRoute } from "@tanstack/react-router";
import LegalLayout, { Seccion } from "@/components/legal/LegalLayout";
import Faltante from "@/components/legal/Faltante";
import { metaFor } from "@/lib/site";

export const Route = createFileRoute("/privacidad")({
  head: () => ({
    meta: metaFor({
      title: "Privacidad — Cutly",
      description: "Qué datos usamos, para qué, cuánto tiempo y cómo pedir que los borremos.",
      path: "/privacidad",
    }),
  }),
  component: Privacidad,
});

function Privacidad() {
  return (
    <LegalLayout
      title="Privacidad"
      updated="24 de diciembre de 2026"
      intro="Qué datos tocamos, para qué sirven y cómo pedir que los borremos. En corto y en claro."
    >
      <Seccion titulo="Quién trata tus datos">
        <p>
          El responsable es <Faltante>razón social</Faltante>, con domicilio en{" "}
          <Faltante>dirección completa</Faltante>. Para cualquier cosa relacionada con tus datos,
          escribe a <Faltante>email de privacidad</Faltante>.
        </p>
      </Seccion>

      <Seccion titulo="Qué datos usamos">
        <p>
          Tu cuenta: el email con el que entras y, si lo pones, tu nombre.
        </p>
        <p>
          Tu suscripción: el plan que tienes, si está activa y las fechas de cobro.
        </p>
        <p>
          Tus pagos: los gestiona el proveedor de pago. Nosotros no guardamos el número de tu
          tarjeta ni el código de seguridad.
        </p>
        <p>
          Tus vídeos: se montan en tu propio navegador y no se envían a nuestros servidores. No los
          almacenamos ni los usamos para entrenar nada.
        </p>
        <p>
          La medición del sitio: contamos visitas y pasos del proceso (por ejemplo, cuántas personas
          terminan el cuestionario) sin identificarte.
        </p>
      </Seccion>

      <Seccion titulo="Para qué y con qué base legal">
        <p>
          Para darte el servicio que contratas: la base es el contrato.
        </p>
        <p>
          Para cobrarte y emitir tu recibo: obligación legal y contrato.
        </p>
        <p>
          Para avisarte de un pago rechazado o de una renovación: interés legítimo en que no pierdas
          el acceso sin saberlo.
        </p>
        <p>
          Para medir cómo se usa el sitio y mejorarlo: interés legítimo, con datos agregados.
        </p>
      </Seccion>

      <Seccion titulo="Cuánto tiempo los guardamos">
        <p>
          Los datos de la cuenta, mientras la cuenta exista. Los recibos, el tiempo que exige la ley
          fiscal. Los eventos de medición, un máximo de 14 meses.
        </p>
      </Seccion>

      <Seccion titulo="Quién los ve">
        <p>
          El proveedor de pago para cobrar, el proveedor de alojamiento para servir el sitio y el
          proveedor de envío para mandarte los correos. Todos trabajan por encargo nuestro y no
          pueden usar tus datos para otra cosa.
        </p>
        <p>No vendemos tus datos a nadie. Nunca.</p>
        <p>
          Algunos de esos proveedores pueden tratar datos fuera de la Unión Europea, con las
          garantías que exige la ley. Detalle: <Faltante>país y garantía aplicada</Faltante>.
        </p>
      </Seccion>

      <Seccion titulo="Tus derechos">
        <p>
          Puedes pedir acceso a tus datos, corregirlos, borrarlos, oponerte a un uso, limitarlo o
          llevártelos a otro sitio. Escríbenos a <Faltante>email de privacidad</Faltante> y
          respondemos en un mes como máximo.
        </p>
        <p>
          Si no te convence nuestra respuesta, puedes reclamar ante la autoridad de protección de
          datos que te corresponda: en Francia, la CNIL.
        </p>
      </Seccion>

      <Seccion titulo="Cookies y medición">
        <p>
          No usamos cookies publicitarias ni píxeles de terceros. No te perfilamos para venderte
          cosas en otros sitios.
        </p>
        <p>
          La medición de audiencia es propia y cuenta pasos del proceso, no personas. Lo único que
          se guarda en tu navegador es lo necesario para que el cuestionario y el montaje funcionen
          mientras estás en la página.
        </p>
      </Seccion>

      <Seccion titulo="Menores">
        <p>Cutly no está pensado para menores de 15 años y no recogemos sus datos a sabiendas.</p>
      </Seccion>

      <Seccion titulo="Cambios">
        <p>
          Si cambiamos esta política, actualizamos la fecha de arriba. Si el cambio es importante,
          te lo contamos por email antes de aplicarlo.
        </p>
      </Seccion>
    </LegalLayout>
  );
}