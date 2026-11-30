# Portfolio — Aaron Pereira

Portfolio personal con estilo de terminal Linux modernizada, en blanco y negro.

**Stack:** HTML · CSS + Bootstrap 5 · JavaScript (vanilla) · JSON para el contenido.

## Estructura

```
index.html          ventana de terminal (barra, atajos, salida, prompt)
css/style.css       tema terminal (oscuro por defecto, invertible con `theme`)
js/main.js          comandos, historial, autocompletado, idiomas y carga de JSON
data/
  es/ · en/         misma estructura en cada idioma:
    profile.json    nombre, rol, resumen, frases (taglines), contacto
    skills.json     grupos de tecnologías con nivel 0–100
    projects.json   proyectos (nombre, descripción, stack, repo, demo)
    experience.json experiencia y formación
```

Para cambiar contenido solo se editan los JSON (en `es/` y en `en/`); no hace falta tocar el HTML.
Los textos de la interfaz (ayuda, etiquetas, mensajes) están en el objeto `I18N` de `js/main.js`.

## Al publicar

En `index.html` hay que sustituir `SITE_URL` por el dominio real y descomentar `canonical` y `og:url`.
Cambia también `og:image` y `twitter:image` a URL absoluta (`https://tu-dominio/assets/og-image.png`):
LinkedIn, WhatsApp y X no muestran la imagen con rutas relativas.

`assets/` contiene el favicon (`favicon.svg`, `favicon-32.png`), el icono de iOS (`apple-touch-icon.png`)
y la imagen para compartir (`og-image.png`, 1200×630).

## Idiomas

Español e inglés. Se elige según el idioma del navegador y se recuerda la elección.
Se cambia con el botón `ES/EN` de la barra superior o con el comando `lang es` / `lang en`.

## Ejecutar en local

`fetch()` no funciona abriendo `index.html` con doble clic (protocolo `file://`), así que hace falta un servidor:

```powershell
python -m http.server 5500
```

Luego abre http://localhost:5500. (También vale la extensión *Live Server* de VS Code.)

## Comandos

`help`, `whoami` (`about`), `skills`, `projects`, `experience` (`cv`), `contact`, `neofetch`, `lang`, `theme`, `clear`.
Tab autocompleta, ↑/↓ recorre el historial, Ctrl+L limpia.
