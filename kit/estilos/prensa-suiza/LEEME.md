# Estilo `neon`

Estilo **Prensa Suiza Cinética** para el kit de tráilers: alta legibilidad en móvil desde el fotograma 0, doble polaridad obsidiana / papel museo, retícula arquitectónica fija, marcas de registro en palabras `*acento*` y visor óptico con retícula de foco para capturas reales (sin barras falsas de Safari).

- **Autor**: Neon (propuesta original sin referencia impuesta para el kit de @adrian_dev).
- **Receta completa**: lee [ESTILO.md](ESTILO.md).
- **Formatos**: `horizontal` (1920×1080) y `vertical` (1080×1920).
- **Fuentes**: reutiliza `Geist` y `Geist Mono` del kit (SIL OFL 1.1).
- **Uso**: añade `"estilo": "prensa-suiza"` en tu `trailer.json`. Opcionalmente puedes incluir `app.subtitulo` (se muestra en el antetítulo del gancho y la barra superior) y `colores.alerta` (color de la palabra destacada en la primera frase del gancho).

```sh
python3 plantilla/trailer.py render estilos/prensa-suiza
```
