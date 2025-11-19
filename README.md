CONSULTA DE TIPO DE CAMBIO - BANCO DE GUATEMALA

DESCRIPCION DEL PROYECTO

Esta aplicacion web permite consultar el tipo de cambio del dolar estadounidense respecto al quetzal guatemalteco utilizando el API SOAP oficial del Banco de Guatemala. Cada consulta se almacena en una base de datos local para mantener un historial de las consultas realizadas.

TECNOLOGIAS UTILIZADAS

Backend:
- Node.js v18 o superior
- Express.js 4.18.2 para el servidor web
- SQLite3 5.1.6 como motor de base de datos
- xml2js 0.6.2 para parsear las respuestas XML del API SOAP
- HTTPS nativo de Node.js para las peticiones al API

Frontend:
- HTML5 para la estructura
- CSS3 para los estilos y diseño responsivo
- JavaScript vanilla para la logica del cliente

REQUISITOS PREVIOS

- Node.js version 18 o superior instalado
- npm (incluido con Node.js)
- Conexion a internet para consumir el API del Banguat

INSTRUCCIONES DE INSTALACION

1. Clonar el repositorio:
git clone https://github.com/Rociogui/RecuperacionDW.git
cd RecuperacionDW

2. Instalar las dependencias:
npm install

3. Iniciar el servidor:
npm start

4. Abrir el navegador y acceder a:
http://localhost:3000

El servidor iniciara en el puerto 3000 y la base de datos SQLite se creara automaticamente en el directorio raiz del proyecto.

EXPLICACION DEL CONSUMO DEL API

El sistema consume el metodo TipoCambioDia del API SOAP del Banco de Guatemala ubicado en:
https://www.banguat.gob.gt/variables/ws/TipoCambio.asmx

Proceso de consumo:

1. Se construye un sobre SOAP (envelope) en formato XML con la peticion al metodo TipoCambioDia

2. Se realiza una peticion HTTPS POST al servidor del Banguat enviando:
   - Content-Type: text/xml
   - SOAPAction: http://www.banguat.gob.gt/variables/ws/TipoCambioDia
   - El sobre SOAP en el cuerpo de la peticion

3. El API responde con un XML que contiene:
   - La fecha de la consulta
   - El tipo de cambio de referencia del USD a GTQ

4. Se parsea la respuesta XML en dos etapas:
   - Primera: extraer el resultado del sobre SOAP
   - Segunda: parsear el contenido interno con los datos del tipo de cambio

5. Se extraen los valores de fecha y tipo de cambio (referencia)

6. Los datos se guardan en la base de datos y se envian al frontend en formato JSON

ESTRUCTURA DE LA BASE DE DATOS

Tabla: consultas_tipo_cambio

Campo                Tipo              Descripcion
id                   INTEGER           Identificador unico autoincrementable (PRIMARY KEY)
fecha_consulta       DATETIME          Fecha y hora en que se realizo la consulta (DEFAULT CURRENT_TIMESTAMP)
fecha_tipo_cambio    DATE              Fecha del tipo de cambio retornada por el API
tipo_cambio          DECIMAL(10,4)     Valor del tipo de cambio USD a GTQ
origen_api           TEXT              Metodo del API utilizado (TipoCambioDia)

Indices: 
- PRIMARY KEY en id

La base de datos se crea automaticamente al iniciar el servidor por primera vez.

ESQUEMA DE ARQUITECTURA

La aplicacion sigue una arquitectura cliente-servidor de tres capas:

Capa de Presentacion (Frontend):
- Interfaz web HTML/CSS/JS
- Se comunica con el backend mediante fetch API
- Muestra el tipo de cambio actual y el historial

Capa de Logica de Negocio (Backend):
- Servidor Express.js
- Maneja las peticiones HTTP del cliente
- Consume el API SOAP del Banguat
- Procesa y parsea las respuestas XML
- Gestiona las operaciones de base de datos

Capa de Datos (Base de Datos):
- SQLite para persistencia local
- Almacena el historial de consultas
- No requiere servidor externo

ENDPOINTS DEL API

GET /api/tipo-cambio
Consulta el tipo de cambio actual del Banguat y lo guarda en la base de datos.

Respuesta exitosa:
{
  "success": true,
  "data": {
    "id": 1,
    "fecha": "2025-11-18",
    "tipoCambio": 7.7500,
    "origenApi": "TipoCambioDia"
  }
}

GET /api/historial
Obtiene las ultimas 10 consultas almacenadas en la base de datos.

Respuesta exitosa:
{
  "success": true,
  "data": [
    {
      "id": 1,
      "fecha_consulta": "2025-11-18 10:30:00",
      "fecha_tipo_cambio": "2025-11-18",
      "tipo_cambio": 7.7500,
      "origen_api": "TipoCambioDia"
    }
  ]
}

MANEJO DE ERRORES

La aplicacion maneja los siguientes escenarios de error:

- Error de conexion con el API del Banguat: Muestra mensaje claro al usuario
- Error de parseo de XML: Se captura y registra en consola
- Error de base de datos: Se notifica al usuario
- Servidor no disponible: El frontend muestra mensaje de error de conexion

PRUEBAS

Para realizar pruebas del sistema:

1. Iniciar el servidor con npm start
2. Abrir http://localhost:3000 en el navegador
3. Hacer clic en el boton Consultar Tipo de Cambio
4. Verificar que se muestra el tipo de cambio actual
5. Realizar al menos 5 consultas para poblar el historial
6. Verificar que el historial se actualiza correctamente
7. Revisar la base de datos tipo_cambio.db para confirmar que los datos se guardaron

ESTRUCTURA DE ARCHIVOS DEL PROYECTO

RecuperacionDW/
├── public/
│   ├── index.html          Interfaz principal de usuario
│   ├── styles.css          Estilos y diseño de la aplicacion
│   └── app.js              Logica del cliente y llamadas al API
├── server.js               Servidor Express y logica de backend
├── package.json            Dependencias y scripts del proyecto
├── .gitignore             Archivos excluidos del repositorio
├── tipo_cambio.db         Base de datos SQLite (generada automaticamente)
├── database_export.sql    Exportacion de la estructura de la base de datos
└── README.md              Esta documentacion

AUTOR

Rocio Lopez

LICENCIA

MIT
