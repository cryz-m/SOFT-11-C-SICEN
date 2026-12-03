'use strict';

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const raiz = __dirname;
const puerto = Number(process.env.FRONTEND_PORT) || 8080;
const tipos = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

function responder(res, estado, cuerpo, tipo) {
  res.writeHead(estado, {
    'Content-Type': tipo || 'text/plain; charset=utf-8',
    'Cache-Control': 'no-cache',
  });
  res.end(cuerpo);
}

const servidor = http.createServer((req, res) => {
  let ruta;

  try {
    ruta = decodeURIComponent(
      new URL(req.url, `http://${req.headers.host}`).pathname,
    );
  } catch {
    responder(res, 400, 'Solicitud inválida');
    return;
  }

  const relativa = ruta === '/' ? 'landing.html' : ruta.replace(/^\/+/, '');
  const archivo = path.resolve(raiz, relativa);

  if (!archivo.startsWith(raiz + path.sep)) {
    responder(res, 403, 'Acceso denegado');
    return;
  }

  fs.stat(archivo, (error, estadistica) => {
    if (error || !estadistica.isFile()) {
      responder(res, 404, 'Archivo no encontrado');
      return;
    }

    fs.readFile(archivo, (fallo, contenido) => {
      if (fallo) {
        responder(res, 500, 'No se pudo leer el archivo');
        return;
      }

      responder(
        res,
        200,
        contenido,
        tipos[path.extname(archivo).toLowerCase()],
      );
    });
  });
});

servidor.listen(puerto, () => {
  console.log(`Frontend en http://localhost:${puerto}/`);
  console.log(`API esperada en http://localhost:3000/api/v1`);
});
