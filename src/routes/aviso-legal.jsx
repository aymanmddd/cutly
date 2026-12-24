import { createFileRoute } from "@tanstack/react-router";
import LegalLayout, { Seccion } from "@/components/legal/LegalLayout";
import Faltante from "@/components/legal/Faltante";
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
          Cutly lo opera <Faltante>razón social</Faltante>, <Faltante>forma jurídica</Faltante>, con
          domicilio en <Faltante>dirección completa</Faltante>.
        </p>
        <p>
          Identificación fiscal: <Faltante>SIRET o NIF</Faltante>. Inscripción:{" "}
          <Faltante>registro y ciudad</Faltante>. Capital social: <Faltante>importe</Faltante>.
        </p>
        <p>
          Contacto: <Faltante>email de contacto</Faltante>. Teléfono: <Faltante>teléfono</Faltante>.
        </p>
        <p>
          Responsable de la publicación: <Faltante>nombre y apellidos</Faltante>.
        </p>
      </Seccion>

      <Seccion titulo="Alojamiento">
        <p>
          El sitio se aloja en <Faltante>proveedor de alojamiento</Faltante>, con domicilio en{" "}
          <Faltante>domicilio del proveedor</Faltante>.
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
          Los textos, el diseño, el código y las marcas de Cutly nos pertenecen. No puedes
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

      <Seccion titulo="Ley aplicable">
        <p>
          Este aviso se rige por el derecho francés. Si hay un desacuerdo, intentamos resolverlo
          hablando antes de ir a ningún sitio: escríbenos a <Faltante>email de contacto</Faltante>.
        </p>
        <p>
          Si no lo conseguimos, la disputa corresponde a los tribunales de{" "}
          <Faltante>ciudad</Faltante>.
        </p>
      </Seccion>
    </LegalLayout>
  );
}