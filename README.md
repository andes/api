![ANDES](https://github.com/andes/andes.github.io/raw/master/images/logo.png)

## API

APIs para ANDES

## Instalación

### Instalar dependencias

```bash
npm install -g nodemon
cd api
npm install
```

### Configuración

Renombrar el archivo `config.private.ts.example` a `config.private.ts`, y completar el mismo con la configuración deseada.

### Iniciar el servidor web

```bash
npm start
```

## Docker

### Build images

```bash
docker build -t andesnqn/api .
```

### Run image in container

```bash
docker run  -p  3002:3002  --rm --name andes_api andesnqn/api 
```

### Run container for development

```bash
docker run -v  ${pwd}:/usr/src/api  -p  3002:3002  --rm --name andes_api andesnqn/api 

#Stop container
docker stop andes_api

#Run command inside the conntainer
docker exec andes_api npm install

```

## Entorno de desarrollo

Levantar los servicios necesarios: 

```bash
npm run docker:up
```

Rellenar las bases de datos con información mínima:

```bash
npm run docker:seed
```

Terminar los servicios:

```bash
npm run docker:down
```

En caso de querer borrar todos los datos: 
```bash
npm run docker:down -- -v
```

## Administración de jobs (Agenda 6 + Agendash 8)

La administración de jobs se sirve en `http://localhost:3002/agenda/` (login con credenciales de ANDES y permisos `jobs:read`/`jobs:write`). La API **no ejecuta jobs**; las ejecuciones corren en una única instancia dedicada del worker:

```bash
npm run tsc
node index.js          # API HTTP + UI /agenda en puerto 3002 (no inicia Agenda worker)
node jobs/agenda-worker.js   # worker dedicado (única instancia ejecutora) + UI /agenda en puerto 3003
npm run jobs:migration       # reporte de migrados/omitidos a agendaJobConfigs
npm run jobs:seed-module     # alta idempotente del módulo en modulos
```

Documentación operativa completa (arquitectura, variables, `agendaJobConfigs`, permisos sin rol nuevo, cómo agregar un job, migración y rollback): [docs/jobs-admin.md](./docs/jobs-admin.md).