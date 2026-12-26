import { createFileRoute } from "@tanstack/react-router";
import LegalLayout, { Seccion } from "@/components/legal/LegalLayout";
import { metaFor } from "@/lib/site";

export const Route = createFileRoute("/terminos")({
  head: () => ({
    meta: metaFor({
      title: "Condiciones de venta — Cutly",
      description: "Precios, renovación, cancelación, desistimiento y garantía de 30 días.",
      path: "/terminos",
    }),
  }),
  component: Terminos,
});

function Terminos() {
  return (
    <LegalLayout
      title="Condiciones de venta"
      updated="24 de diciembre de 2026"
      intro="Lo que compras, cuánto cuesta, cómo se cancela y qué pasa si no te sirve."
    >
      <Seccion titulo="Quién vende">
        <p>
          El vendedor es Ayman El Mehdaouy El Hardouzi, persona física, con NIF 03953625V y
          domicilio en Calle Diego de Almagro n.º 9, 45100 Sonseca (Toledo), España. Puedes
          escribirnos a aymanmddd@gmail.com.
        </p>
        <p>
          Estas condiciones se aplican a la contratación del servicio Cutly y se ajustan al texto
          refundido de la Ley General para la Defensa de los Consumidores y Usuarios (TRLGDCU) y a
          la Ley 34/2002 (LSSI-CE).
        </p>
      </Seccion>

      <Seccion titulo="El servicio">
        <p>
          Cutly monta vídeos cortos: detecta los silencios y los quita, añade subtítulos en el
          estilo que elijas y pone música de fondo. El resultado se descarga listo para publicar.
        </p>
        <p>
          El montaje se hace en tu navegador. No guardamos tus vídeos ni los usamos para nada más
          que para montarlos.
        </p>
        <p>
          Cada vídeo puede durar hasta 10 minutos y pesar hasta 300 MB. El montaje se hace dentro
          de tu navegador y va a la velocidad del vídeo, así que una pieza de 10 minutos tarda unos
          10 minutos en montarse y la pestaña tiene que estar abierta. Si tu vídeo dura más,
          recorta la parte que quieras y vuelve a subirla.
        </p>
        <p>
          Cutly no es un estudio de edición ni garantiza resultados en redes sociales. Tampoco
          sustituye tu criterio: revisa siempre el vídeo antes de publicarlo.
        </p>
      </Seccion>

      <Seccion titulo="Primer vídeo gratis">
        <p>
          El primer vídeo es gratis para todos los usuarios nuevos: no se paga nada y no hace falta
          tarjeta para montarlo.
        </p>
        <p>
          Es uno por cuenta. A partir del segundo eliges entre el vídeo suelto y los planes mensual
          o anual.
        </p>
      </Seccion>

      <Seccion titulo="Precios">
        <p>Vídeo suelto: 4,99 € por vídeo, sin suscripción.</p>
        <p>Plan mensual: 14,99 € al mes, con hasta 40 vídeos al mes.</p>
        <p>Plan ilimitado: 19,99 € al mes, sin límite de vídeos.</p>
        <p>
          Plan ilimitado anual: 199 € al año, con el mismo plan ilimitado y dos meses gratis
          respecto al pago mes a mes.
        </p>
        <p>
          Todos los precios se muestran con IVA incluido. El precio que se aplica es el que aparece
          en el momento del pago.
        </p>
      </Seccion>

      <Seccion titulo="Uso razonable del plan ilimitado">
        <p>
          El plan ilimitado es para tu propio trabajo: los vídeos que grabas y publicas. No cubre el
          uso automatizado, los bots, el procesado masivo ni la reventa del servicio a terceros.
        </p>
        <p>
          Si detectamos un uso así, te avisamos antes de tomar ninguna medida y te proponemos un
          plan a medida. Solo si continúa después de ese aviso podemos limitar la cuenta o cerrarla,
          devolviéndote la parte que no hayas usado.
        </p>
      </Seccion>

      <Seccion titulo="Pedido y pago">
        <p>
          Eliges el plan y pagas con tarjeta. El cobro se hace en el momento y el acceso se abre
          justo después.
        </p>
        <p>
          La suscripción se renueva automáticamente al final de cada mes, o de cada año en el plan
          anual. Te avisamos antes de cada renovación y puedes pararla cuando quieras.
        </p>
      </Seccion>

      <Seccion titulo="Duración y cancelación">
        <p>
          No hay compromiso de permanencia. Puedes cancelar en cualquier momento desde tu cuenta y
          no se te vuelve a cobrar.
        </p>
        <p>
          Al cancelar, el plan sigue activo hasta el final del periodo que ya has pagado (el mes, o
          el año en el plan anual). Después no se renueva.
        </p>
      </Seccion>

      <Seccion titulo="Desistimiento y garantía de 30 días">
        <p>
          Tienes 14 días naturales desde la compra para desistir, según los artículos 102 y
          siguientes del TRLGDCU. Al contratar aceptas que empecemos de inmediato; como el servicio
          es contenido digital que se ejecuta al momento, al usarlo pierdes ese derecho, tal como
          prevé el artículo 103.m del TRLGDCU. Si no lo has usado, basta con escribirnos dentro de
          esos 14 días y te devolvemos el importe.
        </p>
        <p>
          Además, y por encima de la ley, tienes 30 días de garantía: si en 30 días no te sirve,
          respondes al email de tu recibo y te devolvemos el importe completo. Sin preguntas y sin
          formularios. El dinero vuelve a tu tarjeta en 5 días laborables.
        </p>
      </Seccion>

      <Seccion titulo="Tu contenido">
        <p>
          Eres responsable de los derechos del vídeo que subes: imágenes, música propia si la
          añades, y las personas que aparecen en él. No subas contenido ilícito ni material de
          otros sin permiso.
        </p>
        <p>
          Si detectamos un uso que vulnera derechos de terceros, podemos suspender la cuenta.
        </p>
      </Seccion>

      <Seccion titulo="Disponibilidad y fallos">
        <p>
          Trabajamos para que el servicio funcione siempre, pero puede caerse por mantenimiento o
          por causas ajenas. Si el servicio falla de forma continuada y no podemos arreglarlo,
          devolvemos la parte proporcional del mes.
        </p>
      </Seccion>

      <Seccion titulo="Atención al cliente y reclamaciones">
        <p>
          Para cualquier problema, escríbenos a aymanmddd@gmail.com y te contesta una persona.
          Respondemos en un plazo máximo de un mes.
        </p>
        <p>
          Si no llegamos a un acuerdo, tienes derecho a la hoja de reclamaciones y puedes presentar
          tu reclamación ante los servicios de consumo de tu comunidad autónoma o de tu
          ayuntamiento, sin perjuicio de acudir a los tribunales.
        </p>
      </Seccion>

      <Seccion titulo="Ley aplicable y resolución de conflictos">
        <p>
          Estas condiciones se rigen por la legislación española. Si actúas como consumidor, la ley
          que te protege sigue siendo la de tu país de residencia y puedes reclamar ante los
          juzgados de tu domicilio.
        </p>
      </Seccion>
    </LegalLayout>
  );
}