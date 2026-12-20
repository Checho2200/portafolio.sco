# portafolio.sco

**Sergio Ciudad Ora** · Bachiller en Ingeniería de Sistemas por la Universidad César Vallejo.

Mi portafolio reúne cuatro proyectos y mi experiencia en tecnología en Perú. En cada caso explico el problema, mi aporte y las decisiones técnicas. El mapa interactivo conecta los puestos con las ciudades donde trabajé.

## Proyectos

| Proyecto | Aporte |
| --- | --- |
| Sánchez Tech Store | Evaluación del riesgo de fraude antes de confirmar un pedido con FastAPI y LightGBM. |
| Municipalidad de Santa | Registro de incidencias y asistencia para el diagnóstico inicial en la mesa de ayuda. |
| Red de Salud de Trujillo | Seguimiento de incidencias y generación de órdenes de servicio en PDF. |
| SPAMariel | Formularios en React con validación, notificaciones y acceso autenticado a rutas privadas. |

La demostración de riesgo de fraude usa datos de ejemplo.

## Desarrollo local

El sitio usa Next.js, React, TypeScript y Tailwind CSS. Las transiciones usan Motion y el mapa 3D usa Three.js. La interfaz está disponible en español e inglés, con temas claro y oscuro y soporte para movimiento reducido.

Con Node.js 22 y npm instalados, ejecuta estos comandos desde la raíz del repositorio.

```sh
npm ci
npm run dev
```

Abre [localhost:3000](http://localhost:3000). Para comprobar la versión de producción, ejecuta `npm run lint`, `npm run build` y `npm start`.

## Despliegue

Importa el repositorio en Vercel como proyecto Next.js desde la raíz. El sitio puede funcionar sin variables de entorno. Si usas un dominio propio, configura `NEXT_PUBLIC_SITE_URL` con la URL completa del sitio.

Por defecto, el formulario abre la aplicación de correo del visitante. Para habilitar el envío desde el servidor, configura `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD` y `SMTP_FROM` en el entorno de despliegue.
