# Ciudad en movimiento — no dejes de moverte

Aplicación web responsive para movilidad urbana inteligente con navegación dual entre **Segmento Usuarios** y **Segmento Conductor** al hacer clic en el logo del automóvil.

## Funcionalidades principales
- **Cabecera unificada e interactiva:** Logo del auto a la izquierda (al presionarlo alterna entre **Usuarios** y **Conductor**), título *Ciudad en movimiento*, lema *"no dejes de moverte"*, lectura por voz con regulador de sonido (`0%–100%`) y campana automática de alertas y fallas del sistema.
- **Segmento Usuarios (`index.html`):**
  1. **Horarios:** Calendario interactivo con resumen inferior persistente; desbloquea **Mapas** al seleccionar una fecha.
  2. **Mapas:** Zonas ilustradas con descripción y resumen inferior de ubicación; desbloquea **Transportes** al elegir zona.
  3. **Transportes:** Selección de buses y vehículos, resumen general consolidado y botón cuadrado **Reservar** en la esquina inferior.
- **Segmento Conductor (`pages/conductor.html`):**
  - **Cuadrado grande inferior izquierdo:** Visualización de rutas detalladas, horarios, unidades, paraderos y filtros por estado.
  - **Chatbot inferior derecho:** Asistente interactivo para organizar horarios, priorizar rutas por tráfico y añadir turnos sincronizados en tiempo real con el panel de rutas.

## Tecnologías utilizadas
- HTML5 semántico y accesible (ARIA)
- CSS3 compartido (Variables CSS, Flexbox, Grid, animaciones y media queries)
- JavaScript Vanilla (ES6+) y recursos SVG locales

## Estructura de carpetas
```text
ciudad-en-movimiento/
├── assets/
│   ├── icons/
│   │   └── logo-carro.svg
│   └── images/
│       ├── zona-centro-historico.svg
│       ├── zona-miraflores.svg
│       ├── zona-parque-exposicion.svg
│       └── zona-san-isidro.svg
├── css/
│   └── styles.css
├── docs/
│   └── guia-diseno-tipografia.md
├── js/
│   └── main.js
├── pages/
│   └── conductor.html
├── .gitignore
├── favicon.ico
├── index.html
└── README.md
```

## Instrucciones de ejecución y despliegue
1. **Ejecución local:** Descomprime el ZIP y abre `index.html` en tu navegador. Haz clic en el **logo del auto** arriba a la izquierda para cambiar a `pages/conductor.html` y viceversa.
2. **Despliegue en GitHub Pages:** Sube la carpeta completa a un repositorio público en GitHub, ve a **Settings > Pages**, selecciona la rama `main` y la carpeta raíz (`/root`), y guarda los cambios.
