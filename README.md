# Habit · Gamifica tu vida

Aplicación web tipo Habitica para uso personal. **Todo se guarda en tu navegador** (`localStorage`): sin cuentas, sin servidor y sin llamadas de red.

## Cómo arrancarla

Necesitas Node.js (probado con Node 26).

```bash
npm install
npm run dev
```

Abre la URL que muestra Vite (por defecto `http://127.0.0.1:5173`).

Para generar la versión estática:

```bash
npm run build
npm run preview
```

El contenido de `dist/` es estático; puedes servirlo con cualquier servidor local (por ejemplo `python3 -m http.server`). El service worker solo se registra en la build de producción, así que para probar la instalación y el modo offline usa `npm run preview` o sirve `dist/`.

## Funcionalidades

- **Hábitos** con contadores positivo/negativo, daño por malos hábitos, críticos y combo.
- **Diarias** con repetición semanal o cada X días, checklist, rachas y daño al amanecer si se falla.
- **Pendientes** con fecha límite, dificultad, etiquetas y recompensa al completarlos.
- **Recompensas** personalizadas que se compran con oro.
- **Orden personalizado**: sube y baja cualquier tarea con las flechas de su tarjeta.
- **Modo descanso**: pausa el daño de las diarias y los ataques del jefe cuando vas a estar fuera; se activa desde Ajustes y se muestra en la barra superior.
- **Personaje** con nivel, XP, vida, mana, oro, gemas, combo, escudo y racha de días perfectos.
- **Avatar personalizable**: elige colores de piel, pelo y ropa; el equipo, la mascota y la montura se reflejan en el sprite.
- **4 clases** (guerrero, mago, pícaro, clérigo) con 4 habilidades cada una.
- **Equipo** con bonos y **tienda** ampliada: 5 rarezas (hasta mítico), equipo legendario y mítico, 9 conjuntos con bonus, 21 especies de mascota, 14 pociones de incubación, 12 comidas y más de 20 consumibles. Se compra con **oro y gemas**, con filtros por rareza, categoría, moneda, clase y «solo lo que puedo comprar».
- **Aventura y jefes**: 10 jefes con vida, ataque diario, recompensas y bestiario; cada tarea, habilidad o sesión de gimnasio inflige daño según el XP obtenido. Al derrotarlos aparece el siguiente y, tras el último, el modo eterno con jefes infinitos.
- **Títulos**: 24 condecoraciones desbloqueables por hazañas (jefes, nivel, colecciones, gimnasio, logros) que se equipan y aparecen junto a tu nombre.
- **Desafío diario**: un objetivo rotativo cada día (acciones, hábitos, diarias, XP, gimnasio o enfoque) con recompensa en oro, XP y gemas, y racha de desafíos consecutivos.
- **Enfoque (Pomodoro)**: temporizador con presets de 15/25/45/60 min, descansos, ronda actual y vinculación opcional a una tarea. Cada bloque completado otorga XP, oro, mana y daño al jefe.
- **Calendario mensual**: actividad por día, diarias programadas y su estado, pendientes con fecha, sesiones de gimnasio y registro de eventos; navegación por meses y detalle diario.
- **Diario de bienestar**: entradas con ánimo (1-5), energía, etiquetas y fecha; gráfica de los últimos 30 días, racha de escritura y bonus de XP por la primera entrada de cada día.
- **Metas a largo plazo**: define objetivos medibles (tareas, XP, gimnasio, enfoque, diario, días perfectos, daño a jefes o niveles), con fecha límite, barra de progreso automática y recompensas reclamables.
- **Buscador y añadido rápido**: filtro por texto/etiquetas en cada lista y barra para crear tareas de cualquier tipo en un clic.
- **Mascotas y monturas**: incubar, alimentar y mostrarlas junto al avatar. La mascota activa otorga **+5 XP por acción** y la montura activa **+5 oro por acción**; incluye especies exclusivas de la tienda de gemas.
- **Gimnasio** completo: esquema corporal frontal/posterior con 12 zonas coloreadas según su fuerza, rutinas personalizadas con ejercicios por músculo, sesiones que se completan con un clic (botón «Completar todo», sin marcar tandas), estadísticas musculares, historial y gráficas; incluye logros propios y permite vincular una rutina a una tarea.
- **Misiones personales** y **98 logros** agrupados por categoría con barras de progreso y notificaciones.
- **Estadísticas**: informe comparativo de 7/30 días (XP, acciones, oro, gimnasio, enfoque, daño a jefes, días activos y perfectos), resumen en vivo, gráficas de XP/vida/oro, mapa de calor, desglose de XP por etiqueta, composición de tareas y registro de eventos.
- **Recordatorios**: notificaciones del navegador a la hora que elijas con las diarias pendientes y el desafío del día (requieren permiso y la app abierta).
- **Atajos de teclado**: `Alt + 1…0` para cambiar de sección, `Alt + N` para añadir una tarea al instante, `Alt + D` para el diario y `Alt + G` para las metas.
- **Instalable (PWA)**: manifiesto, iconos y service worker. Puedes instalarla como app de escritorio o móvil y abrirla sin conexión; el botón de instalación aparece en Ajustes cuando el navegador lo permite.
- **Inmersión**: avatar pixelado, números flotantes, sonidos generados con Web Audio y overlay de subida de nivel.
- **Robustez**: pantalla de error con descarga de respaldo y guía rápida de cinco pasos en Ajustes.
- **Bienvenida y ayuda**: tutorial de cuatro pasos en el primer arranque y ventana de ayuda con todos los atajos (pulsa `?`).
- **Dos temas oscuros**: retro pixel-art y moderno minimalista, con selector en Ajustes. Ambos usan tonos oscuros para evitar fondos blancos.
- **Respaldos**: exportar e importar todo el estado como JSON.

## Datos y privacidad

El estado se guarda automáticamente en `localStorage` bajo la clave `habit-state-v1`. En **Ajustes → Datos y respaldos** puedes descargar un JSON y restaurarlo más adelante; la app recuerda la fecha del último respaldo y te avisa si han pasado más de 30 días. Si borras los datos del navegador, usa ese respaldo para recuperar tu partida.

El reinicio diario se evalúa a la hora configurable en Ajustes (por defecto, medianoche). Las diarias falladas restan vida una sola vez por día.
