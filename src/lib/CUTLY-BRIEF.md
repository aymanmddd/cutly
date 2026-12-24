# Cutly — Brief del proyecto

> Léelo entero antes de tocar una línea de código. Todo lo que hay aquí está decidido o pendiente de decidir, y nada se añade sin preguntar.

## 1. Qué es Cutly

Un sitio de montaje de vídeo: subes tu vídeo en bruto y sale cortado, subtitulado y con música.

- **Problema:** montar un vídeo son horas. Cortar silencios, escribir subtítulos, poner música. La mayoría de creadores publica menos de lo que querría solo por eso, y pagar a un montador es caro para una pieza al día.
- **Público:** creadores de TikTok, Instagram y YouTube, coaches y marcas pequeñas que publican cada semana.
- **Promesa (la de los anuncios, palabra por palabra):** «Sube tu vídeo en bruto. Sale cortado, subtitulado y con música.»
- **Cómo se vende:** vídeos cortos generados automáticamente. Quien llega viene de un vídeo de 15 segundos, en el móvil, y tiene que poder actuar con el pulgar.

## 2. Idioma

- El sitio entero en **español**: titulares, botones, errores, emails, micro-copy. Ninguna frase en francés.
- Las instrucciones del dueño están escritas en francés.
- `<html lang="es">`.

## 3. Alcance del MVP (cerrado)

**Dentro:**
1. Subir el vídeo desde el móvil o el ordenador.
2. Cortar silencios y tomas fallidas automáticamente.
3. Subtítulos automáticos, en el estilo elegido.
4. Música de fondo a elegir y descarga del vídeo listo.

**Fuera:** todo lo demás. Si algo parece imprescindible, preguntar antes de añadirlo. Objetivo: producto vendible en dos semanas.

## 4. Stack y reglas técnicas

- Base44 escribe, aloja y publica. Nada de instalar cosas, terminal ni elegir framework.
- Base de datos, cuentas y archivos de Base44.
- Pagos con Stripe desde el chat, primero en modo test, con una compra de prueba de punta a punta antes de pasar a producción. El producto es software, no comunidad: Stripe, no Whop.
- Publicar con el botón **Publish** desde la primera etapa visible.
- Validación en servidor. Ningún secreto en el cliente.

## 5. Dirección visual (ya construida)

- **Paleta:** papel `#F7F2EA`, tinta `#141210`, brasa `#DF4B26`. Dos colores y neutros, nada más.
- **Tipografía:** Instrument Serif (titulares, itálica para la promesa) + Manrope (texto, 800 en etiquetas).
- **Tokens** en `src/index.css`: `--paper`, `--ink`, `--ink-soft`, `--flame`. Clases: `bg-paper`, `text-ink`, `text-ink-soft`, `bg-flame`, `text-flame`.
- Prohibido: degradados violetas, glassmorphism, emojis por todas partes, Inter en 400.
- **Móvil primero.** Sin scroll horizontal, texto legible sin zoom, botones al alcance del pulgar.
- **Menos de 2 segundos en 4G:** sin imágenes pesadas, sin librerías de más.
- **Tono:** directo y cercano, habla del tiempo perdido, no de «soluciones». Una acción evidente por pantalla.

## 6. Cómo trabajar con el dueño

- No es desarrollador: **una sola acción a la vez**, en lenguaje llano, y esperar su confirmación de que funciona antes de seguir.
- Verificar en la vista previa antes de decir que algo está listo.
- Sus mensajes se cobran: agrupar todo lo que va junto en un mismo turno.
- Objetivo: 9.600 €/mes. Su frase de meta: «Fisicamente en el mismo sitio, financieramente cómodo y con ciertos lujos».
- Primera venta hoy. Sin cuenta de usuario si se puede evitar. El acceso se entrega por email después del pago.
- 1 hora al día de trabajo. Mejor ratio simplicidad/solidez que arquitectura.

## 7. Pantallas

**Hecho:**
- `/` — página de entrada: promesa, dolor cifrado, tres beneficios, un solo CTA «Empezar gratis» que abre el selector de vídeo del dispositivo y muestra su duración.

**Por hacer:**
1. Cuestionario (3 preguntas, una por pantalla, barra de progreso, sin email ni cuenta).
2. Subida del vídeo.
3. Montaje (silencios cortados).
4. Estilo de subtítulos.
5. Música.
6. Vista previa y descarga.
7. Pago y entrega del acceso por email.

## 8. Decisiones tomadas

- El cuestionario **no pide email y no crea cuenta**: pedir un email a quien aún no ha recibido nada hace perder a la mitad de los visitantes.
- Las respuestas del cuestionario se quedan en el navegador y solo sirven para personalizar el récap y la pantalla siguiente. Nada en base de datos, nada que declarar en RGPD.

## 9. Preguntas abiertas (sin decidir)

- **Precio:** el brief dice 12 €/mes en un sitio y 79 €/mes en otro. A 79 € hacen falta 122 clientes para 9.600 €/mes. Recomendación pendiente: 39 € de entrada y 79 € como plan pro. Se decide en la pantalla de tarifas.
- **¿Récap final del cuestionario?** Recomendado sí.
- **¿Tercera pregunta financiera o emocional?** Recomendado la financiera.

## 10. Cuestionario propuesto (esperando su OK)

1. «¿Cuántos vídeos grabas en una semana normal?» — `1 a 2` · `3 a 5` · `6 a 10` · `Más de 10` · `Casi ninguno, pero quiero empezar`
2. «¿Cuánto tardas en montar uno? Cortes, subtítulos, música.» — `Menos de 15 minutos` · `Entre 15 y 40 minutos` · `Entre 40 minutos y 2 horas` · `Más de 2 horas`
3. «¿Cuánto pagas ahora por montar tus vídeos?» — `Nada, lo hago yo` · `Menos de 50 € al mes` · `Entre 50 y 200 € al mes` · `Más de 200 € al mes`

Variante emocional para la 3, si la prefiere: «¿Qué pasa con los vídeos que grabas y no publicas?» — `Se quedan en la galería` · `Los publico sin editar` · `Contrato a alguien y espero días` · `Publico todo`.
