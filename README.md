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

## Idiomas

Español e inglés. Se elige según el idioma del navegador y se recuerda la elección.
Se cambia con el botón `ES/EN` de la barra superior o con el comando `lang es` / `lang en`.


## Comandos

`help`, `whoami` (`about`), `skills`, `projects`, `experience` (`cv`), `contact`, `neofetch`, `lang`, `theme`, `clear`.
Tab autocompleta, ↑/↓ recorre el historial, Ctrl+L limpia.
