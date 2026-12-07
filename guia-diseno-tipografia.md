# Guía de Diseño Visual, Tipografía y Regla 60-30-10

## 1. Arquitectura de Navegación por Segmento
- **Cambio de Segmento mediante Logo del Auto:** Al presionar el logo del automóvil ubicado en la esquina superior izquierda, el sistema alterna entre el **Segmento Usuarios** (`index.html`) y el **Segmento Conductor** (`pages/conductor.html`), conservando en ambos la identidad visual (*logo del auto*, título *"Ciudad en movimiento"* y lema *"no dejes de moverte"*).
- **Segmento Usuarios (`index.html`):** Flujo secuencial en línea con desbloqueo progresivo (`Horarios` → `Mapas` → `Transportes` → `Reservar`).
- **Segmento Conductor (`pages/conductor.html`):** Vista operativa dividida en un cuadrado grande inferior izquierdo con **Rutas detalladas del conductor** y un **Chatbot Asistente de Rutas y Horarios** en la esquina inferior derecha que reorganiza dinámicamente los turnos y recorridos.

## 2. Sistema Tipográfico
- **Familia Display (Títulos, marca y apartados):** `"Plus Jakarta Sans", "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`
- **Familia Body (Textos descriptivos, calendario, rutas y chat):** `"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif`
- **Familia Monospace (Códigos de ruta, porcentajes de sonido y tarifas):** `ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`

| Rol | Variable CSS | Tamaño | Peso | Uso en la interfaz |
| :--- | :--- | :--- | :--- | :--- |
| Título principal | `--text-2xl` | `1.65rem` (26.4px) | `800` (ExtraBold) | Nombre "Ciudad en movimiento" |
| Subtítulo sección | `--text-xl` | `1.35rem` (21.6px) | `800` (ExtraBold) | Encabezados de Horarios, Mapas, Transportes y Rutas detalladas |
| Destacados / Valores | `--text-lg` | `1.125rem` (18px) | `700-800` | Fecha seleccionada, Mapa seleccionado, botón Reservar |
| Cuerpo y pestañas | `--text-base` | `1rem` (16px) | `400-700` | Días del calendario, apartados en fila, títulos de ruta |
| Etiquetas / Lema | `--text-sm` | `0.875rem` (14px) | `500-600` | Lema "no dejes de moverte", direcciones, mensajes de chat |
| Microetiquetas | `--text-xs` | `0.75rem` (12px) | `600-800` | Códigos de ruta (`R-01`), estados, leyenda, badges |

## 3. Regla Cromática 60-30-10
- **60% Blanco (`#FFFFFF` y `#F7F9FC`):** Lienzo principal, contenedores de tarjetas, cuadrado de rutas detalladas y fondo de calendario.
- **30% Negro (`#111318`):** Contornos enmarcados de los tres apartados, tipografía principal, cabecera estructural, encabezado del chatbot y pie de página.
- **10% Azul (`#0057FF`):** Día seleccionado en calendario, pestaña activa, regulador de sonido, badge de alertas, botón **Reservar** y mensajes/acciones del asistente chatbot.
