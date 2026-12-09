# AstroZone 🌙

AstroZone es una aplicación web full-stack que calcula los signos solar, lunar y ascendente a partir de los datos de nacimiento del usuario.

El proyecto combina una interfaz desarrollada con React y TypeScript, una API construida con Python y FastAPI, y Swiss Ephemeris para realizar los cálculos astronómicos. También integra un servicio de geolocalización para identificar el lugar de nacimiento y contempla su zona horaria para convertir correctamente la hora local a UTC.

🔗 Probar AstroZone · Ver código fuente

## Estado del proyecto: 
Proyecto en desarrollo. La aplicación permite ingresar datos de nacimiento, seleccionar una ubicación, obtener los signos solar, lunar y ascendente, y generar una lectura personalizada con DeepSeek. Se guardan en MongoDB el nombre, país y género asociados a un identificador anónimo del navegador.

## Funcionalidades implementadas

**Formulario de nacimiento** - permite ingresar nombre, fecha y hora de nacimiento, país, ciudad y género.
**Búsqueda de ubicación** - consulta Nominatim, de OpenStreetMap, para encontrar posibles coincidencias según el país y la ciudad ingresados.
**Selección del lugar** - Permite elegir una de las ubicaciones encontradas y obtener sus coordenadas geográficas.
**Cálculo del signo solar** - Obtiene el signo a partir de la posición astronómica del Sol.
**Cálculo del signo lunar** - Obtiene el signo a partir de la posición astronómica de la Luna.
**Cálculo del ascendente** - Utiliza las coordenadas geográficas y el sistema de casas Placidus.
**Gestión de zonas horarias** - Identifica la zona horaria correspondiente a las coordenadas del lugar de nacimiento y convierte la hora local a UTC antes de realizar los cálculos.
**Visualización de resultados** - Presenta los signos calculados, el lugar de nacimiento, las coordenadas y los elementos asociados a cada signo.
**API REST** - Conecta el frontend con el backend para procesar los datos y devolver los resultados.


## Stack Tecnológico

### Frontend
- **React** construcción de la interfaz de usuario.
- **TypeScript** - tipado estático y organización del código.
- **Vite** - servidor de desarrollo y herramienta de construcción.
- **ESLint** - Análisis estático y revisión de código.

### Backend
- **Python** - lenguaje utilizado para implementar la lógica de cálculo.
- **FastAPI** - desarrollo de la API REST.
- **Pydantic** - definición y validación de los modelos de datos.
- **Uvicorn** - servidor ASGI para ejecutar la aplicación.
- **pyswisseph** - integración de Swiss Ephemeris para los cálculos astronómicos.
- **timezonefinder** - identificación de la zona horaria a partir de las coordenadas geográficas.
- **zoneinfo** - conversión entre la hora local y UTC utilizando las reglas de las zonas horarias.
- **PyMongo Async** - conexión asíncrona a MongoDB desde FastAPI.

### Geolocalización
- **Nominatim** servicio de búsqueda de lugares.
- OpenStreetMap** fuente de datos geográficos utilizada por Nominatim.

### Infraestructura y despliegue
- Docker: creación de imágenes de frontend y backend.
- Docker Compose: coordinación de los contenedores.
- MongoDB: persistencia de los resultados astrológicos y sus interpretaciones.
- Nginx: servidor web del frontend y configuración de enrutamiento en el entorno de despliegue. 
- DigitalOcean: alojamiento de la aplicación.
- GitHub Actions: automatización del proceso de integración y despliegue.
- Docker Hub: almacenamiento de las imágenes de contenedor.


## Arquitectura de la aplicación

###Flujo de cálculo

- El usuario completa el formulario y busca su lugar de nacimiento.
- El frontend consulta Nominatim y permite seleccionar una ubicación.
- Se obtienen las coordenadas geográficas del lugar seleccionado.
- El frontend envía los datos al endpoint POST /api/chart.
- El backend identifica la zona horaria a partir de las coordenadas y convierte la fecha y hora local a UTC.
- Swiss Ephemeris calcula las posiciones necesarias para determinar los signos solar y lunar, además del ascendente mediante el sistema de casas Placidus.
- La API devuelve los resultados y el frontend los presenta al usuario.


## Estructura del Proyecto

```
AstroZone/
├── .github/
│   └── workflows/
│       └── deploy.yml
├── backend/
│   ├── app/
│   │   ├── routes/
│   │   ├── schemas/
│   │   ├── services/
│   │   └── main.py
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── services/
│   │   ├── types/
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── package.json
│   └── package-lock.json
├── docker-compose.yml
└── README.md
```


## Instalación y ejecución local

### Requisitos previos

Git.
Node.js 24 y npm.
Python 3.13.

Estas versiones corresponden a los entornos definidos en los Dockerfiles del proyecto.

1. Clonar el repositorio

git clone https://github.com/Lorena-V/AstroZone.git
cd AstroZone

2. Configurar credenciales y levantar MongoDB

Desde la raíz del repositorio:

```bash
cp .env.example .env
```

Edita `.env` y reemplaza `MONGO_ROOT_PASSWORD` y `MONGO_APP_PASSWORD` por
contraseñas largas y únicas. No subas ese archivo a Git. Inicia MongoDB con el
override local, que publica el puerto solo en loopback:

```bash
docker compose -f docker-compose.db.yml -f docker-compose.db.local.yml up -d
```

MongoDB conserva los datos en el volumen Docker `astrozone_mongo_data`. El
puerto local predeterminado es `127.0.0.1:27018`; si está ocupado, configura
`MONGO_LOCAL_PORT` en `.env`.

3. Configurar y ejecutar el backend

Desde la raíz del repositorio:

```bash
cd backend

python3.13 -m venv .venv
source .venv/bin/activate

pip install --upgrade pip
pip install -r requirements.txt

# Carga las credenciales desde la raíz del proyecto
set -a
source ../.env
set +a
export MONGO_HOST=localhost
export MONGO_PORT=27018
export MONGO_USERNAME="$MONGO_APP_USERNAME"
export MONGO_PASSWORD="$MONGO_APP_PASSWORD"

python -m uvicorn app.main:app --reload
```

El backend comprueba la conexión a MongoDB al iniciar y crea el índice de
fecha automáticamente. En Windows, activa el entorno virtual con:

.venv\Scripts\activate

El backend estará disponible en:

API: http://localhost:8000

Documentación interactiva: http://localhost:8000/docs

Mantén este proceso ejecutándose.

4. Configurar y ejecutar el frontend

Abre una segunda terminal y, desde la raíz del repositorio, ejecuta:

cd AstroZone/frontend

npm ci
npm run dev

El frontend estará disponible en:

http://localhost:5173

La configuración actual utiliza http://localhost:8000 como dirección predeterminada del backend en el entorno local.

Si ejecutas el backend desde Docker Compose, la API local queda en
`http://localhost:8001`; configura `frontend/.env.local` con
`VITE_API_URL=http://localhost:8001` y reinicia Vite para que el frontend la
utilice.

Si necesitas configurar una dirección diferente, puedes crear un archivo frontend/.env.local con el siguiente contenido:

VITE_API_URL=http://localhost:8000

Reinicia el servidor de Vite después de modificar las variables de entorno.

### Interpretación con IA y persistencia

Después de calcular la carta, AstroZone solicita automáticamente una
interpretación amigable a DeepSeek para las secciones “Sobre mí”, “Misión” y
“Maná”. La clave `DEEPSEEK_API_KEY` se configura
únicamente en el backend y nunca debe incluirse en el frontend ni subirse al
repositorio. En Docker Compose se puede definir en el entorno del servidor (y
opcionalmente ajustar `DEEPSEEK_MODEL`, cuyo valor predeterminado es
`deepseek-chat`). Sin una clave configurada, el cálculo de la carta sigue
funcionando, pero el endpoint de interpretación responde que el servicio no
está configurado.

El endpoint `POST /api/chart` guarda en la colección `charts` únicamente el
identificador anónimo del navegador, nombre, país y género. Las cartas y las
interpretaciones se devuelven al navegador, pero no se guardan en MongoDB.
Tampoco se guardan fecha/hora de nacimiento, ciudad ni coordenadas. La API
todavía no ofrece una vista para consultar perfiles guardados.

## ☁️ Despliegue y automatización

AstroZone está desplegado en un servidor de DigitalOcean mediante contenedores Docker.
El proceso de despliegue está automatizado con GitHub Actions y se ejecuta cuando se realiza un push a la rama main.

###Flujo de despliegue

1- GitHub Actions obtiene el código del repositorio.

2- Construye las imágenes Docker del frontend y del backend.

3- Publica las imágenes en Docker Hub.

4- Se conecta al servidor de DigitalOcean mediante SSH.

5- Ejecuta docker compose pull para obtener las imágenes actualizadas.

6- Levanta primero la base de datos y luego la aplicación:

```bash
docker compose -f docker-compose.db.yml pull
docker compose -f docker-compose.db.yml up -d
docker compose pull
docker compose up -d
```

En producción, `docker-compose.db.yml` no publica puertos de MongoDB; el backend
se conecta por la red privada `astrozone-db-internal`. Configura
`MONGO_ROOT_PASSWORD` y `MONGO_APP_PASSWORD` como variables seguras en el `.env`
del servidor antes del primer despliegue. Conserva el volumen
`astrozone_mongo_data` entre actualizaciones; no uses `docker compose down -v`.
El frontend se sirve mediante Nginx en la red externa `proxy`.



## 🔐 Datos y consideraciones

- Nombre, país y género se guardan en MongoDB mediante el volumen persistente `astrozone_mongo_data`, asociados a un UUID anónimo del navegador.
- Configura `MONGO_ROOT_PASSWORD` y `MONGO_APP_PASSWORD` como secretos en el servidor; el usuario de la aplicación solo tiene acceso de lectura/escritura a la base `astrozone`.
- CORS está abierto a cualquier origen y no admite credenciales de navegador. CORS no sustituye autenticación ni protege la API contra llamadas directas.
- MongoDB almacena únicamente `userId`, nombre, país y género; no guarda cartas ni interpretaciones, fecha/hora de nacimiento, ciudad o coordenadas. El nombre y el lugar todavía se envían a DeepSeek para generar la lectura.
- La búsqueda de ubicaciones envía el país y la ciudad ingresados al servicio Nominatim.
- Los cálculos dependen de que la fecha, la hora y el lugar de nacimiento sean correctos.
- Los resultados son de carácter astrológico y recreativo; no constituyen asesoramiento científico ni profesional.


AstroZone es un proyecto personal en desarrollo, creado para poner en práctica conocimientos de desarrollo web full-stack, integración de servicios, cálculos astronómicos y despliegue de aplicaciones.
