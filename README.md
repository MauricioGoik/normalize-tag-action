# Normalize Tag Action

## Inputs
- `raw_value`: texto original a normalizar. Obligatorio.
- `prefix`: prefijo opcional.
- `separator`: separador permitido (`-`, `_`, `.`).
- `max_length`: longitud máxima del resultado.

## Outputs
- `normalized_tag`: tag final normalizado.
- `was_modified`: `true` o `false`.
- `length`: longitud final.
- `summary_json`: resumen JSON del procesamiento.

## Versionado
- Release estable inicial: `v1.0.0`
- Estrategia: seguir SemVer (`v1.0.1`, `v1.1.0`, `v2.0.0`)
- Alias recomendado de compatibilidad: `v1`
