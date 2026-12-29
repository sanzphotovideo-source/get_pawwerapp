# Diagnóstico PAWWER para pymes de México

## Decisión de campaña

**Vista previa para revisión.** Las dos piezas que Marcos identificó como existentes comparten un diagnóstico y proponen beneficios distintos por giro. La simulación usa perfiles ficticios. No entrega contactos al CRM, no registra cuentas, no cobra, no envía correos o WhatsApp y no transmite eventos a Meta. El resultado se calcula a partir de respuestas. La autorización de revisión no permite publicar ni activar gasto.

La pregunta comercial es qué pieza trae clientes que activan PAWWER y pagan dentro del presupuesto. Una captura barata sirve de poco si los registros no corresponden a los negocios que queremos atender.

### Alcance de la auditoría

- Se revisó `sanzphotovideo-source/get_pawwerapp` en `5b709394f8d19d661cc739ea64abf35e81c48ecf`. El repositorio base no contiene un inventario de campañas, IDs de anuncios ni borradores que identifiquen Carnitas o Funeraria. Los nombres siguientes son propuestas. No se ha confirmado desde este repositorio si hay anuncios activos, pausados o en borrador.
- El `app.js` de esa versión copiaba las cinco UTM y admitía `gclid`, `gbraid`, `wbraid`, `fbclid` y `msclkid`. Conservaba el primer valor disponible por clave, con el riesgo de combinar visitas distintas. El botón con `?plan=starter` disparaba `InitiateCheckout` al pulsarlo y anunciaba tres días de prueba. Ese clic no demuestra un registro ni una prueba habilitada.
- Antes del lanzamiento, consultar en modo lectura el negocio PAWWER, el CRM y Ads Manager. Cruzar IDs de cuenta, campaña, conjunto, anuncio y creativo con nombre, estado, presupuesto, calendario, gasto, URL final, parámetros de URL y evento de optimización. Conservar el registro de origen y sus UTM si ya funciona. Cuando una convención difiera, anotar su equivalencia en el reporte y resolver discrepancias antes de editar. Revisar que la URL base y el campo de parámetros de Meta no dupliquen claves. No clonar anuncios para corregir etiquetas.
- Si aparece una pieza ya publicada o programada en otra campaña, confirmar que el gasto esté reconciliado dentro del mismo tope. Si hay una cuenta incorrecta, un duplicado o un borrador distinto del aprobado, detener el montaje y reportarlo.

## Ficha de montaje propuesta

| Campo | Carnitas | Funeraria |
| --- | --- | --- |
| Campaña / `utm_campaign` | `PERF-PYME-MEX` | `PERF-PYME-MEX` |
| Conjunto / `utm_term` | `MX-25-54-AMPLIO` | `MX-25-54-AMPLIO` |
| Anuncio / `utm_content` | `CARNITAS-01` | `FUNERARIA-01` |
| Origen y medio | `meta` / `paidsocial` | `meta` / `paidsocial` |
| `giro` inicial editable | `restaurante` | `funeraria` |
| Destinatario | Dueños y responsables de restaurantes | Dueños y responsables de operaciones de funerarias |
| Asignación mensual | $500 MXN | $500 MXN |
| Acción | Haz el diagnóstico gratis | Haz el diagnóstico gratis |

**Destinos propuestos para producción tras aprobación.** Para revisar, sustituir solo el dominio por el de la vista previa. La ruta de campaña entra en español y mantiene los parámetros aunque el visitante corrija su giro.

**Carnitas**

```text
https://getpawwer.app/quiz?utm_source=meta&utm_medium=paidsocial&utm_campaign=PERF-PYME-MEX&utm_term=MX-25-54-AMPLIO&utm_content=CARNITAS-01&giro=restaurante
```

**Funeraria**

```text
https://getpawwer.app/quiz?utm_source=meta&utm_medium=paidsocial&utm_campaign=PERF-PYME-MEX&utm_term=MX-25-54-AMPLIO&utm_content=FUNERARIA-01&giro=funeraria
```

**Tope de pauta de $1,000 MXN al mes entre ambas piezas.** No presupuestar $50 diarios. El gasto ya ejecutado del mes reduce el saldo disponible. Con dos anuncios en el mismo conjunto, la distribución puede ser desigual. Si se exigen $500 exactos como límite por pieza, comprobar si la estructura existente permite topes independientes. Si ya hay conjuntos separados, conservar sus nombres, IDs y etiquetas reales y validar los topes para las fechas del mes. En un conjunto compartido, registrar gasto por anuncio y pedir una decisión antes de activar si no hay un límite fiable. No asumir que una revisión manual garantiza un tope exacto. No dividir ni crear conjuntos, activar reglas, mover saldos o abrir mercados sin autorización.

## HUELLA aplicado a los dos anuncios

| Decisión | Carnitas | Funeraria |
| --- | --- | --- |
| Afinidad | El responsable atiende pedidos mientras llegan consultas por mensaje. | Dirección y coordinación de turnos necesitan continuidad entre asesores. |
| Alineación | Mostrar el trabajo del restaurante y una consulta pendiente. Abrir el diagnóstico con el giro sugerido. | Mostrar el trabajo de oficina y una entrega de turno. Hablar siempre a la empresa. |
| Promesa | Detectar si faltan respuesta, responsable o seguimiento y elegir una acción para esta semana. | Identificar cómo asignar consultas y conservar el contexto de cada turno. |
| Evidencia | Enseñar en PAWWER el recorrido real de una consulta de ejemplo hasta su seguimiento. | Enseñar la asignación y el siguiente paso en una demostración con datos ficticios. |
| Medición | Comparar diagnóstico terminado, registro y primer pago por pieza. | Medir lo mismo y revisar qué proporción corresponde al giro empresarial buscado. |

Usar una demostración autorizada y rotular **Ejemplo ilustrativo** si hay datos ficticios. Si no hay una captura real autorizada, mostrar el propio diagnóstico. Evitar pantallas inventadas, comparaciones de velocidad sin medición, logos ajenos, testimonios sin permiso y promesas de ventas. En Funeraria excluir escenas de duelo, referencias a pérdidas personales y datos de familias. No pedir ni inferir información sensible para segmentar.

### Texto de los anuncios para revisión

**Carnitas**

- Primeros tres segundos, rótulo «¿Quién responde mientras atiendes?». Abrir con la cocina en plena actividad.
- Voz y texto principal «Mientras estás atendiendo tu negocio, ¿quién atiende los mensajes de tus clientes? Descubre dónde se quedan pendientes las consultas de pedidos y reservas. PAWWER te propone un plan de 30 días según tus respuestas».
- Título «Organiza las consultas de tu restaurante».
- CTA «Haz el diagnóstico gratis».

**Funeraria**

- Primeros tres segundos, rótulo «Para dueños de funerarias». Abrir con el relevo de un equipo en oficina.
- Voz y texto principal «Cuando alguien pide información urgente, cada minuto importa. ¿Tu equipo puede responder a tiempo? Revisa cómo se asignan las consultas entre turnos y qué queda pendiente. Recibe un plan de 30 días para organizar la atención en tu funeraria».
- Título «Coordina la atención entre turnos».
- CTA «Haz el diagnóstico gratis».

La gratuidad corresponde al diagnóstico. No prometer una duración del cuestionario, acceso gratuito al software, días de prueba, descuentos o precios distintos de los verificados para el plan y la cuenta. Si Meta no admite el texto exacto en el botón, mantenerlo en la pieza y seleccionar un botón disponible coherente con el destino, previa revisión.

### Banco de aperturas para futuras rotaciones

Solo guiones. Probar una variable a la vez, conservar una referencia comparable y mantener el mismo presupuesto. No se produjeron piezas adicionales.

| Giro | Ángulo | Apertura A | Apertura B |
| --- | --- | --- | --- |
| Carnitas | Consulta a las 10 p. m. | «Son las diez. Preguntan por un pedido para mañana. ¿Quién lo anota?» | «La cocina cerró. Acaba de llegar una consulta para un evento». |
| Carnitas | Respuesta | «¿Quién responde las reservas durante la hora pico?» | «Suena el WhatsApp mientras sirves. ¿A quién le toca?» |
| Carnitas | Contenido | «Publicaste el menú. ¿Quién sigue las preguntas?» | «Un video de tus tacos despierta interés. ¿Cómo organizas los pedidos?» |
| Carnitas | Comparación | «Busca la reserva en tres chats. Ahora prueba con una lista de pendientes». | «¿Recordar cada pedido o asignarle un responsable?» |
| Carnitas | Demostración | «Mira cómo dejar agendada una consulta para mañana». | «Así puedes revisar qué reservas esperan respuesta». |
| Funeraria | Consulta a las 10 p. m. | «Dirección de funerarias, ¿quién recibe las consultas de las diez?» | «Termina el turno. ¿Qué pendientes recibe el siguiente asesor?» |
| Funeraria | Respuesta | «¿Tu guardia sabe qué consultas le corresponden?» | «¿Quién confirma que el equipo ya respondió?» |
| Funeraria | Contenido | «Publicaste tus servicios. ¿Quién atiende las solicitudes de información?» | «Después de publicar los horarios, ¿cómo organizas las consultas?» |
| Funeraria | Comparación | «Relevo por mensajes sueltos o con un historial compartido. ¿Cómo trabaja tu equipo?» | «¿Cada turno empieza de cero o retoma el siguiente paso?» |
| Funeraria | Demostración | «Mira cómo dejar una consulta asignada al siguiente turno». | «Así puede revisar dirección qué seguimientos están pendientes». |

## Audiencias y operación

1. **México**. Comenzar con español y 25–54 años como referencia. Revisar qué opciones se muestran como controles y cuáles como sugerencias que Advantage+ puede ampliar. Documentar la entrega observada por edad y ubicación. Usar ubicaciones Advantage+ y comprobar legibilidad, subtítulos y zonas de recorte en cada formato existente.
2. **Prospección**. Si existe una semilla autorizada, suficiente y de calidad, evaluar una audiencia similar del 1 % de México con registros calificados o clientes según el objetivo. Sin esa base, empezar amplio y hacer que el texto, la creatividad y la pregunta del giro identifiquen al negocio. No segmentar por situaciones personales. Excluir clientes actuales y leads o registros de los últimos 180 días cuando las audiencias sean válidas, estén autorizadas y la plataforma permita esa ventana.
3. **Retargeting**. Cuando haya volumen suficiente, evaluar visitantes con consentimiento, personas que iniciaron el diagnóstico sin registrarse y espectadores de al menos el 50 % del video en una ventana de hasta 180 días si está disponible. Separar las intenciones sin contar dos veces a la misma persona. Excluir registros, clientes, bajas y contactos ya atendidos según la etapa. Sin presupuesto adicional autorizado, presentar una propuesta de reasignación antes de montar nada.
4. **Fase posterior**. Colombia, Perú, Chile, Ecuador y Argentina requieren aprobación, presupuesto propio y revisión local de idioma, moneda, oferta y elegibilidad. No extrapolar el rendimiento de México.

## Del diagnóstico al plan

El inicio pregunta «¿Cuántos clientes pierdes por no contestar a tiempo?». Sin historial de consultas y cierres no se puede determinar una cantidad. La devolución explica la principal brecha observada y las respuestas que la sustentan. Interpretar la puntuación como una guía operativa, sin convertirla en probabilidad de venta ni en dinero perdido.

Ejemplos ilustrativos de cómo llevar el plan HUELLA a la práctica según la brecha. Validar las funciones incluidas antes de recomendar herramientas.

| Periodo | Restaurante que tarda horas | Funeraria con varios turnos |
| --- | --- | --- |
| Días 1–7 | Registrar las preguntas habituales y quién recibe cada canal. | Identificar horarios sin asignación y definir quién recibe cada turno. |
| Días 8–14 | Preparar respuestas aprobadas para horarios y reservas. Definir cuándo interviene el equipo. | Acordar qué puede responder Autopilot, qué requiere revisión y cuándo escalar a una persona. |
| Días 15–21 | Coordinar publicaciones de menú con el responsable de consultas. | Revisar el historial, la asignación y el siguiente paso al entregar cada turno. |
| Días 22–30 | Comparar pendientes, tiempos de respuesta y reservas con la primera semana. | Revisar consultas sin dueño y tiempo de primer contacto por turno frente a la semana inicial. |

Usar la necesidad de equipo para orientar la elección. El catálogo revisado para esta propuesta contempla Esencial (`starter`, hasta 3 integrantes), Escala (`pro`, hasta 25) y Empresarial (`enterprise`, hasta 50). Cuando un rango del diagnóstico cruza un límite, pedir el tamaño exacto o expresar el supuesto antes de aconsejar un plan. Para equipos mayores solicitar cotización. Reservar `growth` para el convenio Summit. Confirmar precio, moneda, renovación, impuestos, cancelación y elegibilidad en el checkout oficial. Las condiciones de prueba dependen de la cuenta. El diagnóstico no concede beneficios ni modifica códigos beta o convenios.

## Borradores de seguimiento

**No enviar en la vista previa.** Entregar el resultado en pantalla aunque se rechace marketing. Para activar estas piezas, exigir consentimiento explícito, vigente y trazable para el canal de envío. Un teléfono, el acceso al diagnóstico o el permiso de cookies no autorizan mensajes comerciales. Registrar fecha, fuente, versión de aviso y alcance de cada permiso. Revisar bajas, activación, compra y contacto humano antes de cada envío. Cancelar los pendientes al retirar el permiso, activar PAWWER o pagar. Pausar ante respuesta o intervención del equipo. Un contacto recibe como máximo una pieza por hito, por el canal elegido. Para WhatsApp confirmar elegibilidad y plantilla aprobada cuando corresponda.

Usar el primer párrafo como correo y la versión breve si el canal elegido es WhatsApp. Incluir en cada correo el enlace funcional «Dejar de recibir mensajes» y en WhatsApp «Responde BAJA para dejar de recibir mensajes». Si el canal o el mecanismo de baja no están verificados, no enviar. Resolver el enlace en el servidor con identificación opaca y vencimiento. No incluir datos de contacto ni respuestas en la URL.

### Día 0 · Tu primer paso con PAWWER

**Correo.** Gracias por revisar cómo atiendes las consultas de tu negocio. Te propongo empezar por algo concreto. [Acción del giro] Puedes volver a tu plan de 30 días desde [enlace seguro al resultado].

**WhatsApp.** Hola, somos PAWWER. [Acción del giro] ¿Te gustaría revisar el primer paso de tu diagnóstico?

- Restaurante. «Antes de la hora pico, elige a la persona que responderá las preguntas sobre pedidos y reservas».
- Funeraria. «Al cerrar cada turno, deja por escrito quién recibe cada consulta pendiente y qué debe hacer después».

### Día 2 · Una revisión que puedes hacer hoy

**Correo.** Elige tres consultas recientes y comprueba si cada una tiene una respuesta, una persona responsable y un siguiente paso. [Pregunta del giro] Si algo falta, úsalo como guía para la próxima reunión de equipo.

**WhatsApp.** ¿Cómo va el primer paso? [Pregunta del giro] Podemos mostrarte cómo revisarlo en PAWWER.

- Restaurante. «¿Quedó alguna pregunta del menú sin contestar durante el servicio?»
- Funeraria. «¿Puede el siguiente turno retomar una consulta con el contexto necesario?»

### Día 5 · ¿Qué necesita tu equipo para dar seguimiento?

**Correo.** [Ejemplo del giro] Si te interesa organizar ese proceso en PAWWER, revisa el número de integrantes y los canales incluidos antes de elegir. [Enlace al plan con condiciones vigentes]

**WhatsApp.** [Ejemplo del giro] ¿Quieres que te ayudemos a comparar los planes de PAWWER para tu equipo?

- Restaurante. «Una reserva pendiente puede quedar asignada a quien abre mañana».
- Funeraria. «Un relevo claro permite que el siguiente asesor conozca los pendientes de su turno».

## Contrato de medición para una integración posterior

**Estado**. El identificador de conjunto de datos indicado en el brief es `1915346279872727`. Confirmar propiedad, permisos y conexión de cada evento antes de habilitarlo. No se comprobó un emisor activo de conversiones del CRM a Meta. El README anterior no demuestra entrega. Este cuadro define responsabilidades futuras y no acredita eventos reales. La vista previa debe emitir cero conversiones externas, incluso al aceptar cookies.

| Etapa | Señal y responsable | Regla para contar una vez |
| --- | --- | --- |
| Visita | Landing, `PageView` si hay consentimiento de publicidad | Una vista por navegación real. Para el embudo, una sesión única. |
| Bienvenida visible | Landing, `ViewContent` consentido | Primera exposición al diagnóstico de esa sesión. |
| Inicio | Medición propia, `quiz_start` | Primera acción de inicio de un intento. Volver no lo reinicia. |
| Finalización | Medición propia, `quiz_complete` | Cuestionario válido y resultado calculado por intento. Una edición actualiza el intento. |
| Captura | Backend de captación, `Lead` | Solo después de validar y guardar el diagnóstico con datos de contacto. Excluir bots, reintentos y simulaciones. El permiso comercial se mide aparte. |
| Lead calificado | Reporte propio del CRM | Contacto válido, responsable de un negocio con necesidad identificada, sin duplicación. Separar a quienes aceptaron seguimiento. |
| Intención de checkout | Un único emisor acordado en el acceso al checkout, `InitiateCheckout` | Selección expresa del plan y comienzo real del flujo. No contar la apertura del diagnóstico ni pulsaciones de navegación. |
| Registro | CRM, `CompleteRegistration` | Alta nueva confirmada por el servidor. Excluir acceso de usuarios existentes. |
| Prueba | CRM, `StartTrial` | El servidor confirmó el beneficio efectivo y su vigencia. Una solicitud o un código sin activar no cuentan. |
| Primer pago | Webhook de cobro validado por el servidor, `Purchase` o `Subscribe` según el emisor existente | Conciliar pago aprobado, suscripción y moneda. Un cliente nuevo una sola vez. Separar renovaciones, rechazos y devoluciones. No sumar ambas señales. |

**Atribución y protección**

- Distinguir permisos de medición publicitaria y de marketing. Sin permiso publicitario no cargar Pixel, enviar conversiones publicitarias por servidor ni formar audiencias de remarketing. Respetar retiro y reglas de conservación. No ocultar el diagnóstico ni retrasar el flujo por falta de consentimiento.
- Registrar campaña, conjunto, anuncio, giro de entrada y giro elegido como campos distintos. Mantener el contexto original sin mezclar parámetros de dos visitas. Validar los valores permitidos y descartar contenido personal, parámetros desconocidos y URLs de redirección proporcionadas por terceros. No pasar correo, teléfono, respuestas, identificadores de contacto ni referidos en claro a URLs o a Meta. No transmitir cookies publicitarias en enlaces.
- Para la conexión real, guardar el contexto de forma aislada en el servidor. Transferir a checkout solo el plan permitido, parámetros públicos validados y una referencia opaca, de uso acotado y con caducidad, validada por el servidor. Verificar tenant PAWWER, origen, límites de frecuencia, controles antibot e idempotencia. El servidor determina permisos, vigencia, precio y plan disponible. Mantener la navegación previa y gestionar referencias vencidas sin desviar al usuario a otra cuenta.
- Inventariar primero los eventos del CRM para evitar un segundo emisor. Si el mismo evento autorizado se registra en navegador y servidor, compartir el mismo nombre e identificador opaco (`eventID` del navegador y `event_id` del servidor). Mantener la clave al reintentar y hacer única cada transición en origen. No deduplicar por dirección de correo o teléfono. Atribuir pagos por conciliación del webhook firmado, no por la página de éxito.
- Antes de abrir tráfico real probar en entorno aislado una ruta con permiso y otra sin él, rechazo, baja, navegación atrás, reintento, expiración, pago rechazado y webhook repetido. No usar el conjunto de datos de producción ni un entorno que comparta cuentas o base de datos reales.

## Reporte de operación y criterios de decisión

Agrupar por cohorte de entrada, campaña, conjunto, anuncio, giro inicial y final, país, dispositivo y semana. Usar la misma zona horaria, ventana de atribución y moneda de la cuenta. Mostrar gasto en MXN y separar cualquier ingreso en otra moneda hasta documentar la fuente y fecha de conversión. Conciliar Ads Manager, medición consentida, CRM y cobros. Informar diferencias de cobertura y latencia. No sumar el total atribuido por Meta al total del CRM.

| Lectura | Cálculo | Acción si cae |
| --- | --- | --- |
| Atracción | Clics salientes / impresiones y visitas únicas / clics salientes | Revisar apertura, destino, carga móvil y consentimiento. |
| Inicio | Intentos iniciados / visitas únicas | Revisar coincidencia entre la promesa y el giro sugerido. |
| Finalización | Intentos terminados / iniciados y abandono por paso | Revisar preguntas, errores, retroceso y tiempo por dispositivo. |
| Captura | Contactos únicos guardados / diagnósticos terminados | Revisar validación y entrega. Desglosar permisos por canal. |
| Calidad | Leads calificados / contactos únicos guardados | Revisar público y el mensaje B2B antes de invertir más. |
| Registro y prueba | Altas confirmadas / leads únicos y pruebas activadas / altas elegibles | Separar cuentas existentes, no elegibles y altas con pago directo. |
| Checkout y pago | Checkouts iniciados / resultados y clientes de primer pago / checkouts iniciados | Revisar plan, moneda, elegibilidad y errores del flujo de pago. |
| Eficiencia | Gasto / leads calificados, gasto / altas confirmadas y gasto / clientes de primer pago | Comparar CPL calificado, CPA de registro y CPA de pago. Priorizar calidad y cliente pagado. |

Contar entidades únicas dentro de cada cohorte. Una ruta puede llegar al pago sin prueba. Si el denominador es cero, mostrar «sin base». Si falta instrumentación, marcar «sin medir». Presentar recuentos y fechas de corte junto a cada tasa. No declarar ganador con una muestra insuficiente.

1. **Objetivo**. Con un volumen verificable, valorar ventas o registros y optimizar al evento verificable más próximo al pago que tenga señal suficiente. Sin ese historial, proponer una fase de captación que mida `Lead` guardado y calidad en CRM. Optimizar a lead calificado solo cuando esa señal esté integrada y comprobada. No lanzar con eventos simulados. El presupuesto no garantiza salir del aprendizaje.
2. **Antes de invertir**. Aprobar un CPL objetivo coherente con el margen y la conversión real de lead calificado a pago. Como referencia, multiplicar el CPA máximo de pago autorizado por la tasa histórica de lead calificado a pago. Si faltan esos datos, no inventar un umbral. Verificar que el presupuesto alcance para una prueba útil.
3. **Primeras 48–72 horas**. Mantener la configuración estable salvo fallos de medición, privacidad, destino o límites de gasto. Revisar el gasto por pieza desde el primer día. Al gastar tres veces el CPL objetivo sin una conversión calificada, comprobar latencia y entrega, recomendar detener la pieza y solicitar autorización. El tope de gasto prevalece si se alcanza antes.
4. **Escala**. Evaluar incrementos de hasta 20 % únicamente con evidencia de calidad, CPA de registro y pago sostenibles y autorización expresa. Si el incremento supera cualquier tope, obtener primero un presupuesto nuevo. No ejecutar cambios automáticos.
