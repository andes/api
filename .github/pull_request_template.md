<!--

PASOS PARA REGISTRAR UN PULL REQUEST
_____________________________________________

1) Título del PR en conventional commits (obligatorio; lo valida CI):
   <tipo>(<módulo>): <asunto>
   Ejemplos:
     feat(AM): escanear QR de los nuevos DNI
     fix(HUDS): restaurar descarga de CDAs históricos
     chore: actualizar workflow de release
   Tipos: feat, fix, perf, refactor, chore, docs, style, test, build, ci, revert
   Con squash, este título es el mensaje que dispara el release.

2) Completar las secciones de abajo.
3) 1 approve + CI verde. El creador del PR es responsable de mergearlo (Squash and merge).
4) Si el cambio es de arquitectura/proceso, linkear ADR en andes/andes/docs/adr.

-->
### Requerimiento
<!-- URL de la User Story, referencia al issue (#1111) o breve descripcion del requerimiento -->

### Funcionalidad desarrollada
<!-- Describir que se desarrollo -->
1.
2.
3.

### UserStories llegó a completarse
<!-- Marca con una X la casilla correcta-->
- [ ] Si
- [ ] No

### ADR
<!-- Link al ADR si aplica: https://github.com/andes/andes/tree/master/docs/adr -->
- [ ] No aplica
- [ ] Link:

### Requiere actualizaciones en la base de datos
<!-- Marca con una X la casilla correcta-->
<!-- Indique el cambio en caso afirmativo, agradecemos si es en forma de comando en mongo además de una explicación -->
- [ ] Si
- [ ] No

### Aviso a soporte
<!-- Si este cambio entra en el próximo deploy a prod, avisar a soporte el día anterior -->
- [ ] No aplica / no va en el próximo deploy
- [ ] Pendiente de avisar
- [ ] Avisado


### Test

<!--
Descomentá las opciones que correspondan a los tests que quieras ejecutar.
Si dejás todas las opciones comentadas, no se ejecutarán los tests.

Documentación:
https://github.com/andes/andes-test-integracion#readme
-->

```
# 1. STACK (entorno de integración)
# Seleccionar como máximo uno. Por defecto: andes.

# andes
# pacs

# 2. GRUPOS DE TESTS
# Seleccionar uno o varios grupos del stack correspondiente.
# Usar "todos" para ejecutar todos los grupos del stack.

# todos

# Grupos del stack ANDES:
# core
# citas
# rup-internacion
# rup
# apps
# monitoreo
# mobile

# 3. ARCHIVOS O DIRECTORIOS ESPECÍFICOS (opcional)
# Alternativa a la selección de grupos.
# No combinar con grupos ni con "todos".

# cypress/e2e/apps/mobile

# 4. RAMAS DE LOS REPOSITORIOS (opcional)
# Descomentar y reemplazar "master" por la rama deseada.
# El repositorio del PR utiliza automáticamente el commit del PR.

# app: master
# api: master
# mobile: master
# monitoreo: master
# matriculaciones: master
# tests: master
```

<!-- Agregar captura de pantalla, si fuera relevante  -->


<!-- Código relevante
  ```
  (pegar código aquí)
  ```
-->
