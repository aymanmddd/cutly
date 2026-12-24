import { createFileRoute } from "@tanstack/react-router";
import LegalLayout, { Seccion } from "@/components/legal/LegalLayout";
import { metaFor } from "@/lib/site";

export const Route = createFileRoute("/aviso-legal")({
  head: () => ({
    meta: metaFor({
      title: "Aviso legal — Cutly",
      description: "Quién está detrás de Cutly, cómo contactar y qué reglas se aplican al sitio.",
      path: "/aviso-legal",
    }),
  }),
  component: AvisoLegal,
});

function AvisoLegal() {
  return (
    <LegalLayout
      title="Aviso legal"
      updated="24 de diciembre de 2026"
      intro="Quién está detrás de Cutly, cómo escribirnos y con qué reglas se usa este sitio."
    >
      <Seccion titulo="Titular del sitio">
        <p>
          En cumplimiento del artículo 10 de la Ley 34/2002, de servicios de la sociedad de la
          información y de comercio electrónico (LSSI-CE), estos son los datos del titular:
        </p>
        <p>
          Titular: Ayman El Mehdaouy El Hardouzi, persona física, con NIF 03953625V y domicilio en
          Calle Diego de Almagro n.º 9, 45100 Sonseca (Toledo), España.
        </p>
        <p>
          Contacto: aymanmddd@gmail.com. Teléfono: 641 316 203.
        </p>
        <p>
          Al tratarse de una persona física que actúa en nombre propio, no hay razón social, forma
          societaria, capital social ni inscripción en el Registro Mercantil.
        </p>
      </Seccion>

      <Seccion titulo="Alojamiento">
        <p>
          El sitio se aloja en Base44, proveedor de alojamiento y de infraestructura de la
          aplicación.
        </p>
      </Seccion>

      <Seccion titulo="Uso del sitio">
        <p>
          Puedes usar este sitio para informarte sobre Cutly y contratar el servicio. No está
          permitido usarlo para actividades ilícitas, para intentar acceder a cuentas ajenas ni para
          copiar o revender el servicio.
        </p>
        <p>
          Los datos que introduces para probar el producto son tuyos. El vídeo que subes se procesa
          en tu propio navegador y no se envía a nuestros servidores.
        </p>
      </Seccion>

      <Seccion titulo="Propiedad intelectual">
        <p>
          Los textos, el diseño, el código y las marcas de Cutly pertenecen a su titular. No puedes
          reproducirlos sin permiso.
        </p>
        <p>
          El vídeo que subes sigue siendo tuyo. No reclamamos ningún derecho sobre él.
        </p>
      </Seccion>

      <Seccion titulo="Responsabilidad">
        <p>
          Cuidamos el contenido del sitio, pero no podemos garantizar que esté siempre libre de
          errores ni que el servicio esté disponible sin interrupciones. Lo que sí hacemos es
          arreglarlo en cuanto lo sabemos.
        </p>
        <p>
          Los enlaces a otros sitios no son nuestros y no respondemos de lo que publiquen.
        </p>
      </Seccion>

      <Seccion titulo="Ley aplicable y jurisdicción">
        <p>
          Este aviso se rige por la legislación española. Si hay un desacuerdo, intentamos
          resolverlo hablando antes de ir a ningún sitio: escríbenos a aymanmddd@gmail.com.
        </p>
        <p>
          Si no lo conseguimos, y cuando quien reclama actúa como consumidor, puede acudir a los
          juzgados y tribunales de su domicilio, conforme al artículo 90.2 del texto refundido de la
          Ley General para la Defensa de los Consumidores y Usuarios (TRLGDCU). En los demás casos
          son competentes los juzgados de Toledo.
        </p>
      </Seccion>
    </LegalLayout>
  );
}