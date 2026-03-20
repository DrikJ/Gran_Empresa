// Archivo: api/index.js
require('dotenv').config();
const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// Configuración de la conexión a MySQL (Usando Pool)
// Configuración de la conexión a MySQL (Usando Pool con soporte para TiDB)
const pool = mysql.createPool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    ssl: {
        minVersion: 'TLSv1.2',
        rejectUnauthorized: true
    },
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});
// Ruta POST para recibir datos del Frontend y guardarlos en MySQL
app.post('/api/catalogos', async (req, res) => {
    const { tipo, clave, descripcion } = req.body;
    
    // Mapeamos el nombre del Frontend con el nombre real de la tabla en tu BD
    const tablasMap = {
        'Conceptos': 'conceptos',
        'Destinos': 'destinos',
        'Productos': 'productos',
        'Proveedores': 'proveedores',
        'Unidades de Medida': 'unidades_medida'
    };
    
    const tabla = tablasMap[tipo];
    
    if (!tabla) return res.status(400).json({ error: 'Catálogo no válido' });

    try {
        const [result] = await pool.query(
            `INSERT INTO ${tabla} (clave, descripcion) VALUES (?, ?)`,
            [clave, descripcion]
        );
        res.status(201).json({ message: 'Registro guardado exitosamente', id: result.insertId });
    } catch (error) {
        console.error("Error en BD:", error);
        res.status(500).json({ error: 'Error al guardar en la base de datos' });
    }
});

// Ruta GET para obtener los datos y llenar los selectores
app.get('/api/catalogos/:tipo', async (req, res) => {
    const { tipo } = req.params;
    
    // Mapeamos igual que en el POST
    const tablasMap = {
        'Conceptos': 'conceptos',
        'Destinos': 'destinos',
        'Productos': 'productos',
        'Proveedores': 'proveedores',
        'Unidades de Medida': 'unidades_medida'
    };
    
    const tabla = tablasMap[tipo];
    if (!tabla) return res.status(400).json({ error: 'Catálogo no válido' });

    try {
        const [rows] = await pool.query(`SELECT clave, descripcion FROM ${tabla}`);
        res.json(rows);
    } catch (error) {
        console.error("Error al consultar BD:", error);
        res.status(500).json({ error: 'Error al consultar la base de datos' });
    }
});

// Exportamos la app para que Vercel la ejecute como función Serverless
module.exports = app;