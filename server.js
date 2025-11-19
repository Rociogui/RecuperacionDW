const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const https = require('https');
const xml2js = require('xml2js');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Inicializar base de datos
const db = new sqlite3.Database('./tipo_cambio.db', (err) => {
  if (err) {
    console.error('Error al conectar con la base de datos:', err);
  } else {
    console.log('Conectado a la base de datos SQLite');
    inicializarBaseDeDatos();
  }
});

// Crear tabla si no existe
function inicializarBaseDeDatos() {
  const sql = `
    CREATE TABLE IF NOT EXISTS consultas_tipo_cambio (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      fecha_consulta DATETIME DEFAULT CURRENT_TIMESTAMP,
      fecha_tipo_cambio DATE,
      tipo_cambio DECIMAL(10, 4),
      origen_api TEXT
    )
  `;
  
  db.run(sql, (err) => {
    if (err) {
      console.error('Error al crear la tabla:', err);
    } else {
      console.log('Tabla consultas_tipo_cambio lista');
    }
  });
}

// Función para consumir el API SOAP del Banguat
function consultarTipoCambio() {
  return new Promise((resolve, reject) => {
    const soapRequest = `<?xml version="1.0" encoding="utf-8"?>
<soap:Envelope xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" 
               xmlns:xsd="http://www.w3.org/2001/XMLSchema" 
               xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/">
  <soap:Body>
    <TipoCambioDia xmlns="http://www.banguat.gob.gt/variables/ws/" />
  </soap:Body>
</soap:Envelope>`;

    const options = {
      hostname: 'www.banguat.gob.gt',
      port: 443,
      path: '/variables/ws/TipoCambio.asmx',
      method: 'POST',
      headers: {
        'Content-Type': 'text/xml; charset=utf-8',
        'Content-Length': Buffer.byteLength(soapRequest),
        'SOAPAction': 'http://www.banguat.gob.gt/variables/ws/TipoCambioDia'
      }
    };

    const req = https.request(options, (res) => {
      let data = '';

      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        xml2js.parseString(data, { explicitArray: false }, (err, result) => {
          if (err) {
            reject(err);
          } else {
            try {
              const tipoCambioData = result['soap:Envelope']['soap:Body'].TipoCambioDiaResponse.TipoCambioDiaResult;
              
              xml2js.parseString(tipoCambioData, { explicitArray: false }, (err, parsedData) => {
                if (err) {
                  reject(err);
                } else {
                  const info = parsedData.CambioDolar.VarDolar;
                  resolve({
                    fecha: info.fecha,
                    tipoCambio: parseFloat(info.referencia)
                  });
                }
              });
            } catch (error) {
              reject(error);
            }
          }
        });
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    req.write(soapRequest);
    req.end();
  });
}

// Endpoint para consultar tipo de cambio
app.get('/api/tipo-cambio', async (req, res) => {
  try {
    const resultado = await consultarTipoCambio();
    
    // Guardar en base de datos
    const sql = `INSERT INTO consultas_tipo_cambio (fecha_tipo_cambio, tipo_cambio, origen_api) 
                 VALUES (?, ?, ?)`;
    
    db.run(sql, [resultado.fecha, resultado.tipoCambio, 'TipoCambioDia'], function(err) {
      if (err) {
        console.error('Error al guardar en base de datos:', err);
        res.status(500).json({ error: 'Error al guardar en base de datos' });
      } else {
        res.json({
          success: true,
          data: {
            id: this.lastID,
            fecha: resultado.fecha,
            tipoCambio: resultado.tipoCambio,
            origenApi: 'TipoCambioDia'
          }
        });
      }
    });
  } catch (error) {
    console.error('Error al consultar tipo de cambio:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Error al consultar el API del Banco de Guatemala',
      detalles: error.message 
    });
  }
});

// Endpoint para obtener historial de consultas
app.get('/api/historial', (req, res) => {
  const sql = `SELECT * FROM consultas_tipo_cambio ORDER BY fecha_consulta DESC LIMIT 10`;
  
  db.all(sql, [], (err, rows) => {
    if (err) {
      console.error('Error al obtener historial:', err);
      res.status(500).json({ error: 'Error al obtener historial' });
    } else {
      res.json({
        success: true,
        data: rows
      });
    }
  });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
