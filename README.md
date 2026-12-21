# CHRONOS · Ciudad financiera

UMSS · Sistemas Económicos · Grupo 20 · Unidad 2

## Abrir en la feria

**Un solo equipo.** Abre [dist/index.html](dist/index.html) con Chrome. La ciudad necesita WebGL 2. El archivo incluye las fuentes y los cálculos para trabajar sin conexión.

**Con servidor en Windows.** En PowerShell, dentro de esta carpeta, usa `node server.mjs` y abre [CHRONOS local](http://127.0.0.1:4173/). El paquete de feria incluye la dependencia ws. [Iniciar.ps1](Iniciar.ps1) también busca el Node de Codex si no tienes Node en el PATH. Mantén la consola abierta. Para cerrar el servidor pulsa Ctrl+C. Si el puerto está en uso, comprueba si CHRONOS ya está abierto.

Las comparaciones se guardan por ejercicio, navegador y dirección. Usa la misma dirección durante los ensayos y la exposición. El archivo, localhost y el dominio del homelab tienen almacenamientos independientes.

## La ciudad

CHRONOS abre directamente en vuelo con el último ejercicio de este navegador. En la primera visita se ven once edificios, uno por cada año. Al acercarte verás que las fachadas y los lirios están tejidos con palabras como «capital», «interés» y «plazo». El rosa y el ámbar destacan los años 4 y 11. En los demás ejercicios señalan el primer y el último periodo en las dos esquinas delanteras. Toca una torre para consultar su aporte.

- **Ejercicios** muestra los 13 problemas por página del material. En móvil, toca **Página 26** o **Página 35**. Elige el título para leer el enunciado y retomar la última tasa de ese ejercicio. El botón **Simular** de la lista inicia directamente el vuelo con la tasa del enunciado.
- **Resolver** abre el ejercicio activo. Introduce dólares con hasta dos decimales o el número entero de semestres cuando se pide el plazo. Usa **Comprobar** o **Ver cálculo**. La flecha de regreso conserva tu respuesta. Puedes simular con la tasa indicada en el botón.
- **Escenarios** permite anticipar el resultado con la tasa original, sin interés o con una tasa propia. El ejercicio 11 incluye el punto de equilibrio de los años 4 y 11. Pulsa **Guardar como base** para mantener una referencia mientras pruebas otras tasas. Escribir una tasa solo actualiza la vista previa. Pulsa **Simular** para ver los flujos.
- **Comparar y recuperar** muestra las tasas guardadas y recientes de ese ejercicio. Pulsa **Usar de base** en una tasa y **Usar** en otra. Puedes consultar el desglose por periodo e intercambiar tasas sin repetir la animación. **Simular** regresa a la ciudad.
- **Ajustes** reúne la conexión con el visor, el sonido, la pantalla completa y la guía de controles. El porcentaje de la vista aérea admite entrada directa. El botón de encuadre recupera el punto de partida.
- **Entrar en VR** inicia la sesión inmersiva. Pulsa el agarre lateral para abrir el menú. **Ejercicios** permite cambiar de problema, **Resolver ejercicio** muestra el enunciado y el resultado a petición. En **Escenarios**, selecciona una tasa, ajústala en pasos de 0,1 puntos y pulsa **Simular**. Puedes guardar la tasa propuesta como base y explorar las diferencias. La entrada de respuestas numéricas y el historial completo están disponibles en portátil y móvil. Al terminar la sesión regresas al vuelo en pantalla.

## Qué muestra cada torre

El vestíbulo permanece fijo. El cuerpo cambia de altura y la cubierta, la flor y el letrero lo acompañan. Los pétalos se abren al convertir el importe de ese periodo. Una franja de luz identifica el periodo en movimiento. **Animar torres** repite la explicación con la tasa actual. Cuando está activada la preferencia de movimiento reducido, las torres pasan directamente al resultado.

- **Valor presente.** La altura parte de la cuota del periodo t y termina en su valor de hoy, calculado como cuota ÷ (1 + i)ᵗ. Al 0 % las alturas se conservan.
- **Acumulación.** La cuota crece hasta la fecha final N según cuota × (1 + i)ᴺ⁻ᵗ. El último depósito ya está en esa fecha.
- **Préstamos con liquidación.** Cada torre empieza en el capital de hoy que financia esa cuota y crece hasta el pago del mes. El acumulado suma pagos y el resultado del ejercicio indica el importe de liquidación.

Durante la animación se ilumina una torre por vez. La comparación en pantalla conserva el importe original y su equivalente. El letrero sobre la azotea muestra el valor intermedio. Pulsa **Pausar animación** para comentarlo y vuelve a pulsar para continuar. Por ejemplo, en el año 4 al 15 % anual se pasa de $2.100,00 a $1.200,68. Al terminar vuelven los dos letreros de referencia.

En VR, el mismo letrero reúne el origen y el resultado. El minimapa se sitúa debajo de la muñeca izquierda. Seleccionar una torre abre la ficha y detiene el avance hasta cerrarla. El acumulado suma únicamente los periodos terminados. Las torres usan una misma escala dentro de cada simulación. La escala se ajusta a los importes del escenario. Compara tasas con los importes y la diferencia de **Escenarios**. Los peatones y los destellos de las vías son ambientales.

Las 1.012 manzanas de fondo tienen edificios, incluidas las del perímetro y las dos franjas junto al distrito central. Cerca del ejercicio, los edificios bajos dejan a la vista las torres y sus importes. La cuadrícula y los chaflanes de las aceras toman como referencia [el Eixample de Barcelona](https://www.barcelona.com/neighborhoods/eixample). La transición de alturas hacia la zona despejada se inspira en [Marina Bay, Singapur](https://www.ura.gov.sg/land-planning/long-term-plan/space-for-our-dreams-exhibition/cherish/distinctive-and-endearing/). Se adaptaron las proporciones al espacio de vuelo y a la visibilidad de los importes.

## Controles

- **Portátil.** WASD para volar, Espacio para subir y Shift para bajar. Arrastra para mirar, pulsa una torre para consultar su cálculo y selecciona el suelo para viajar. Usa **Destinos** y **Centrar vista** para recuperar la orientación.
- **Móvil.** Palanca izquierda para volar, arrastre para mirar y flechas para cambiar de altura. Toca una torre para ver su importe.
- **Quest.** La palanca izquierda mueve y la derecha cambia la altura o gira 30°. Apunta con el gatillo para seleccionar una torre o el suelo. Puedes ajustar la tasa manteniendo el gatillo sobre una torre y desplazando el mando verticalmente, salvo al calcular el plazo. El minimapa del mando izquierdo muestra el progreso. Usa **Agarre → Centrar** para volver al inicio o **Agarre → Salir de VR** para continuar en pantalla.

## Guion para la feria

1. En **Ejercicios**, pulsa **Simular** junto a **Ciudad financiera**. Pregunta cuál vale más al 15 % anual, $2.100 dentro de cuatro años o $4.200 dentro de once.
2. Sigue las torres rosa y ámbar. La primera queda en $1.200,68 y la segunda en $902,76. La diferencia es $297,92. Los $29.700 nominales de los once años equivalen a $12.019,13 hoy.
3. En **Escenarios**, guarda el 15 % como base. Prueba **Equilibrio**. Ambos aportes se igualan cuando (1 + i)⁷ = 2. Se usa la tasa exacta aunque se muestre como 10,409 %.
4. Vuelve al 15 % con **Del ejercicio**. Elige **Resolver → Ver cálculo** para consultar la fórmula y la tabla por periodo.

## Quest y portátil

El enlace es opcional. Cada pantalla dibuja la ciudad localmente. Para compartir el control hace falta el mismo servidor de CHRONOS y acceso WebSocket a /sync. El visor necesita un contexto seguro para WebXR. Una IP local servida por HTTP no es suficiente.

### Homelab con dominio HTTPS

Sube la carpeta del proyecto al servidor y ejecuta `docker compose up -d --build` desde ella. El contenedor escucha en el puerto 4173, publicado únicamente en el loopback del host. Usa un subdominio dedicado, HTTPS con certificado confiable y un proxy que admita WebSocket y preserve la cabecera Host. Por ejemplo, si Caddy se ejecuta directamente en el mismo host, sustituye el dominio del ejemplo por el tuyo.

```caddyfile
chronos.example.org {
    reverse_proxy 127.0.0.1:4173
}
```

Si el proxy se ejecuta en otro contenedor, usa una red privada común y apunta al servicio chronos:4173. También puedes ejecutar server.mjs con las variables HOST, PORT, TLS_KEY y TLS_CERT. TLS_KEY y TLS_CERT son rutas a archivos. No incluyas claves privadas en el paquete.

El servidor mantiene las salas en memoria. Usa una única instancia y una red o acceso de confianza. Cada sala admite dos dispositivos. El código se entrega al anfitrión y se invalida cuando este se desconecta. No se envían imágenes, vídeo ni audio. El servidor comparte ejercicio, tasa y referencia. El historial completo queda en cada navegador.

### Prueba mediante USB sin depender del Wi-Fi

Con el servidor local funcionando, un cable de datos, ADB instalado y el modo de desarrollador autorizado en las gafas, puedes usar `adb reverse tcp:4173 tcp:4173`. Abre `http://localhost:4173/` en Quest Browser. El portátil puede entrar en `http://127.0.0.1:4173/`. Comprueba la compatibilidad de WebXR en ese navegador. Para retirar el reenvío ejecuta `adb reverse --remove tcp:4173`. Estas órdenes son para la prueba con las gafas presentes.

### Ensayo con el visor

1. En el portátil abre **Ajustes → Enlazar visor → Crear sala**. En el visor abre el mismo servidor y elige **Ajustes → Enlazar visor → Unirse** con las seis cifras.
2. Prueba la sincronización antes de pulsar **Entrar en VR**.
3. Comprueba las etiquetas, la tasa de equilibrio, los destinos y la salida desde el menú de agarre.
4. Prueba tres turnos seguidos, incluyendo quitarse y volver a ponerse el visor. Valida lectura, estabilidad, movimiento, latencia y rendimiento sostenido. Objetivo de 72 FPS o más en el visor, pendiente de medición.
5. Si se pierde el enlace, cada dispositivo sigue simulando. Vuelve a crear o unirte a una sala cuando regrese la red. Antes de la feria, abre y recarga el sitio HTTPS y prueba también una recarga sin red. El service worker almacena la versión web después de su instalación. El archivo local siempre queda como respaldo en el portátil.

## Alcance académico y verificación

Los 13 casos corresponden a Emir Vargas, *Valor del dinero en el tiempo*, unidad 2, página impresa 26, ejercicios 11 a 16, y página 35, ejercicios 1 a 7. El motor adapta los supuestos de SistEco a flujos vencidos. En los préstamos, el último pago sustituye la cuota de liquidación. En el ejercicio 3 de la página 35 se informa el primer plazo que cubre la meta, con el acumulado anterior. Para la meta de ahorro se limita el control al 8,8 % para conservar depósitos positivos.

La geometría se genera con Three.js. Las letras sobre los pétalos y la mariposa azul se inspiran en el [ramo digital de @halilcolak.dev](https://www.tiktok.com/@halilcolak.dev/video/7720131874131102984). La animación de las fachadas adapta la curva de movimiento del ejemplo turning-dial de [Anatomy](https://github.com/wheresryan22/anatomy). Los importes y las alturas proceden del mismo cálculo. El dibujo isométrico del desglose usa el kit de Anatomy. Consulta las [licencias](dist/LICENSES.txt).

## Comprobación de la simulación

Desde la carpeta fuente, usa Node 22 o superior, `npm ci` y `node build.mjs`. Los recorridos de navegador requieren Chrome.

- `node --test test/math.test.mjs test/towers.test.mjs test/pulse.test.mjs test/transfer.test.mjs test/motion.test.mjs test/blocks.test.mjs` verifica 27 casos de cálculo, geometría, trazado urbano, luces, comparaciones por periodo, movimiento e interrupciones.
- `node test/practice.mjs` y `node test/menus.mjs` verifican respuestas, escenarios, recuperación y tamaños de pantalla.
- `node test/flight.mjs` y `node test/animation.mjs` recorren el vuelo, los controles multitáctiles y la transición de los letreros hasta sus importes finales.
- `node test/browser.mjs` comprueba el enlace entre dos navegadores y la recarga sin conexión.
- `node test/avenue.mjs` y `node test/quest-flow.mjs` usan Quest 3 emulada en IWER para verificar entrada, menús, selección, mandos, animación y salida al vuelo.
- `node test/city.mjs` captura el inicio al 15 %, una vista cenital a 139 m, dos vistas laterales y las pantallas estrecha y táctil. La prueba de manzanas comprueba la ocupación de cada parcela, la separación entre edificios y el espacio libre para las avenidas y el vuelo.
- `node test/cost.mjs` cuenta llamadas de dibujo y triángulos de un fotograma de escritorio. El mapa de sombras se actualiza a intervalos durante el movimiento. En Chrome a 1366 × 768, la ciudad con once torres registró 30 llamadas y 68.570 triángulos en vuelo. Durante la conversión de los flujos se midieron 30 llamadas y 68.632 triángulos. El coste puede variar entre fotogramas.

Pendiente en el equipo físico de la feria verificar la comodidad, la legibilidad y la frecuencia de imagen del visor, el enlace por USB o red, y el despliegue del homelab.
