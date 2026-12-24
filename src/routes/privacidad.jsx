import { createFileRoute } from "@tanstack/react-router";
import LegalLayout, { Seccion } from "@/components/legal/LegalLayout";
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
          El responsable del tratamiento es Ayman El Mehdaouy El Hardouzi, persona física, con NIF
          03953625V y domicilio en Calle Diego de Almagro n.º 9, 45100 Sonseca (Toledo), España.
          Para cualquier cosa relacionada con tus datos, escribe a aymanmddd@gmail.com.
        </p>
        <p>
          Tratamos tus datos conforme al Reglamento (UE) 2016/679 (RGPD) y a la Ley Orgánica
          3/2018, de Protección de Datos Personales y garantía de los derechos digitales (LOPDGDD).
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
        <p>
          Una huella técnica de tu navegador y tu dirección IP, convertidas en un código que no
          permite identificarte, solo para comprobar si el vídeo gratis de ese dispositivo o esa
          conexión ya se ha usado. La base legal es el interés legítimo en evitar el abuso del plan
          gratuito (artículo 6.1.f del RGPD).
        </p>
      </Seccion>

      <Seccion titulo="Para qué y con qué base legal">
        <p>
          Para darte el servicio que contratas: la base es la ejecución del contrato (artículo 6.1.b
          del RGPD).
        </p>
        <p>
          Para cobrarte y emitir tu recibo: obligación legal y ejecución del contrato (artículo
          6.1.b y 6.1.c del RGPD).
        </p>
        <p>
          Para avisarte de un pago rechazado o de una renovación: interés legítimo en que no pierdas
          el acceso sin saberlo (artículo 6.1.f del RGPD).
        </p>
        <p>
          Para medir cómo se usa el sitio y mejorarlo: interés legítimo, con datos agregados.
        </p>
      </Seccion>

      <Seccion titulo="Cuánto tiempo los guardamos">
        <p>
          Los datos de la cuenta, mientras la cuenta exista. Los recibos, el tiempo que exige la
          ley fiscal. Los eventos de medición, un máximo de 14 meses.
        </p>
      </Seccion>

      <Seccion titulo="Quién los ve">
        <p>
          El proveedor de pago para cobrar, el proveedor de alojamiento (Base44) para servir el
          sitio y el proveedor de envío para mandarte los correos. Todos trabajan por encargo
          nuestro y no pueden usar tus datos para otra cosa.
        </p>
        <p>No vendemos tus datos a nadie. Nunca.</p>
        <p>
          Algunos de esos proveedores pueden tratar datos fuera del Espacio Económico Europeo. En
          ese caso la transferencia se ampara en las garantías del artículo 46 del RGPD, como las
          cláusulas contractuales tipo aprobadas por la Comisión Europea.
        </p>
      </Seccion>

      <Seccion titulo="Tus derechos">
        <p>
          Puedes pedir acceso a tus datos, corregirlos, borrarlos, oponerte a un uso, limitarlo o
          llevártelos a otro sitio. Escríbenos a aymanmddd@gmail.com y respondemos en un mes como
          máximo.
        </p>
        <p>
          Si no te convence nuestra respuesta, puedes reclamar ante la Agencia Española de
          Protección de Datos (AEPD), en la calle Jorge Juan 6, 28001 Madrid, o a través de
          www.aepd.es.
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
        <p>
          Cutly no está pensado para menores de 14 años y no recogemos sus datos a sabiendas. Si
          detectamos una cuenta de un menor de esa edad, la cerramos.
        </p>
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