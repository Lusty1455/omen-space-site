# Sitio Web Oficial y Sitio de Documentación de OMEN Space

🌐 [English](../README.md) · [简体中文](./README.zh-CN.md) · [Türkçe](./README.tr.md) · **Español** · [Italiano](./README.it.md)

Este repositorio es el **sitio web oficial y sitio de documentación independiente** de [OMEN Space](https://github.com/omenspace/omen-space), publicado en <https://omenspace.github.gv.uy>.

Se mantiene deliberadamente separado del repositorio upstream `omen-space`: los recursos estáticos del sitio, la configuración de SEO y los textos traducidos nunca entran en el repositorio upstream. Cualquier cambio de aplicación, controlador, GUI, CLI o hardware debe enviarse al repositorio upstream.

## Características Principales

- **Paridad completa en 5 idiomas**: chino simplificado, inglés, turco, español e italiano comparten la misma estructura de páginas y navegación.
- **Comprobador de compatibilidad de placas**: filtra en tiempo real las placas verificadas por modelo e identificador, usando el `boards.json` del upstream.
- **Pestañas de instalación multicanal**: alterna entre AUR, paquete Debian y compilación desde el código fuente, con comandos copiables con un clic.
- **Tema adaptado a la hora**: elige automáticamente el modo claro u oscuro según la hora local y se inyecta antes del primer pintado para evitar parpadeos.

## Stack Tecnológico

| Componente | Descripción |
| --- | --- |
| Framework de documentación | VitePress (`cleanUrls: true`, páginas estáticas sin sufijo `.html`) |
| Componentes de interfaz | Componentes Vue 3 de archivo único registrados en `docs/.vitepress/theme/index.ts` |
| Plataforma de despliegue | Cloudflare Workers Static Assets (véase `wrangler.jsonc`) |
| Estrategia de caché | `docs/public/_headers` sirve `/assets/*` e `/images/*` con caché inmutable de un año |

## Desarrollo Local

```bash
npm install      # instalar dependencias
npm run dev      # iniciar el servidor de desarrollo local
npm run build    # compilar la salida de producción en docs/.vitepress/dist
npm run preview  # previsualizar el sitio compilado en local
npm run verify   # ejecutar las 7 comprobaciones automáticas del sitio
npm run sync     # sincronizar los datos de placas y la versión del upstream
```

## Contribución y Mantenimiento

- Contribución (convenciones de directorios, normas de documentación, comprobaciones previas): [CONTRIBUTING.md](../CONTRIBUTING.md)
- Mantenimiento (comandos, despliegue y caché, sincronización con el upstream, flujo de publicación): [MAINTAINING.md](../MAINTAINING.md)
