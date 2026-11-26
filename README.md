# Sunset Connect

Primera versión de la web de Sunset Connect, una comunidad curada de creadores y emprendedores en Cuenca.

## Tecnologías
- [Next.js](https://nextjs.org/) (App Router)
- [Tailwind CSS v4](https://tailwindcss.com/)
- [Framer Motion](https://www.framer.com/motion/)
- TypeScript

## Desarrollo Local

Instala las dependencias y corre el servidor de desarrollo:
```bash
npm install
npm run dev
```

La web estará disponible en [http://localhost:3000](http://localhost:3000).

## Configuración y Contenido

Todo el contenido "duro" de la página está centralizado en un único archivo de datos para que sea fácil de actualizar sin modificar componentes de UI.

Edita el archivo `src/data/config.ts` para modificar:
- **URL de Luma**: Configura el enlace al evento en `config.lumaUrl`.
- **Redes Sociales y Email**: Configura los enlaces en `config.social`.
- **Miembros (`config.members`)**: Agrega o edita los miembros de la comunidad destacada (incluyendo fotos alojadas o locales en `/public/images`).
- **Historias (`config.stories`)**: Modifica las noticias. La primera que tenga `isFeatured: true` aparecerá destacada.
- **Partners (`config.partners`)**: Agrega los logos de las instituciones auspiciantes.

### Imágenes Locales
Si deseas reemplazar los placeholders de imágenes externas de Unsplash o Wikipedia por archivos locales:
1. Guarda las imágenes optimizadas en `public/images/`.
2. En `src/data/config.ts`, actualiza la ruta, por ejemplo: `image: "/images/miembro-1.jpg"`.

### Logos y Assets Faltantes
El diseño utiliza elementos CSS como placeholders temporales para el logotipo de "Perfiles esenciales" y la animación de "Comunidad en movimiento" en el hero. Cuando tengas los SVGs definitivos:
- Reemplaza las barras animadas en `src/components/sections/Hero.tsx`.
- Reemplaza el logo en el `Header.tsx` y `Footer.tsx`.

## Pitch Night 2027 (`/pitch-night`)

Landing y formulario de aplicación para startups. Fecha, horario, ubicación, sponsors y enlaces se editan en `src/data/pitchNight.ts`.

### Configurar Supabase
1. Crea un proyecto en Supabase y ejecuta `supabase/migrations/20261126000000_pitch_night_applications.sql` en el SQL Editor (o con `supabase db push`). Crea la tabla `pitch_night_applications`, la rúbrica, la vista `pitch_night_review_board` y el bucket privado `pitch-night-applications`.
2. Copia `.env.example` a `.env.local` y completa `SUPABASE_URL` y `SUPABASE_SERVICE_ROLE_KEY`. Configura las mismas variables en Vercel (solo entorno servidor; nunca con prefijo `NEXT_PUBLIC_`).

Sin estas variables la página funciona, pero el envío muestra un mensaje de "no disponible".

### Seguridad
- Los visitantes nunca acceden a Supabase directamente: el servidor valida cada aplicación y la inserta con la service role key.
- RLS está activo sin políticas para `anon`/`authenticated`, así que la API pública no puede leer ni escribir aplicaciones.
- Los archivos se suben con URLs firmadas de un solo uso a un bucket privado. Para abrir un deck, genera una URL firmada desde el dashboard.

### Revisar aplicaciones
En la tabla `pitch_night_applications` el equipo completa `status`, los campos `score_*` (rúbrica de 100 puntos en `pitch_night_rubric`), `internal_notes` y `decision_reason`. `internal_score` se calcula solo. La vista `pitch_night_review_board` ordena lo esencial para la selección.

### Analytics
`src/lib/analytics.ts` envía eventos (`pitch_night_view`, `pitch_night_apply_click`, `pitch_night_form_start`, `pitch_night_form_step`, `pitch_night_form_submit`, `pitch_night_form_error`) a GTM/GA4, Plausible o Vercel Analytics si alguno está instalado. Nunca incluye datos personales ni financieros.
