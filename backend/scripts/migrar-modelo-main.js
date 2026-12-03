'use strict';

const fs = require('node:fs');
const path = require('node:path');
const mongoose = require('mongoose');
const { setServers } = require('node:dns/promises');

setServers(['1.1.1.1', '8.8.8.8']);

function cargarEnv(archivo) {
  const variables = {};
  const texto = fs.readFileSync(archivo, 'utf8');

  for (const linea of texto.split(/\r?\n/)) {
    const limpia = linea.trim();
    if (!limpia || limpia.startsWith('#')) continue;

    const corte = limpia.indexOf('=');
    if (corte === -1) continue;

    const clave = limpia.slice(0, corte).trim();
    let valor = limpia.slice(corte + 1).trim();

    if (
      (valor.startsWith('"') && valor.endsWith('"')) ||
      (valor.startsWith("'") && valor.endsWith("'"))
    ) {
      valor = valor.slice(1, -1);
    }

    variables[clave] = valor;
  }

  return variables;
}

async function migrar() {
  const env = cargarEnv(path.join(__dirname, '..', '.env'));

  if (!env.MONGODB_URI) {
    throw new Error('MONGODB_URI no está definido en backend/.env');
  }

  await mongoose.connect(env.MONGODB_URI, {
    serverSelectionTimeoutMS: 20000,
  });

  const db = mongoose.connection.db;
  const centros = db.collection('centros');
  const usuarios = db.collection('usuarios');
  const formularios = db.collection('formularios');

  const circuitosPorCodigo = {
    'C-01': 'Circuito 01 - San José',
    'C-02': 'Circuito 01 - San José',
  };
  const circuitosPorCentro = new Map();
  const centrosSinCircuito = [];
  const centrosPendientes = [];

  for (const centro of await centros.find({}).toArray()) {
    const circuito =
      String(centro.circuito ?? '').trim() ||
      circuitosPorCodigo[centro.codigo] ||
      '';

    if (!circuito) {
      centrosPendientes.push(centro.codigo);
      continue;
    }

    centrosSinCircuito.push(centro);
    const cambios = { circuito };

    if (!Array.isArray(centro.ofertas) || centro.ofertas.length === 0) {
      cambios.ofertas = ['Todos los niveles'];
    }

    await centros.updateOne({ _id: centro._id }, { $set: cambios });

    circuitosPorCentro.set(String(centro._id), circuito);
  }

  let usuariosMigrados = 0;

  for (const usuario of await usuarios.find({}).toArray()) {
    const circuitos = new Set(
      (usuario.circuito_ids ?? []).map((circuito) => String(circuito).trim()),
    );

    for (const centroId of usuario.centro_ids ?? []) {
      const circuito = circuitosPorCentro.get(String(centroId));
      if (circuito) circuitos.add(circuito);
    }

    await usuarios.updateOne(
      { _id: usuario._id },
      {
        $set: { circuito_ids: [...circuitos].filter(Boolean) },
        $unset: { centro_ids: '' },
      },
    );

    usuariosMigrados += 1;
  }

  const formulariosArchivados = await formularios.updateMany(
    { activo: false },
    { $set: { estado: 'ARCHIVADO' }, $unset: { activo: '' } },
  );

  await formularios.updateMany(
    { activo: true },
    { $unset: { activo: '' } },
  );

  const formulariosEstado = await formularios.updateMany(
    { estado: { $nin: ['BORRADOR', 'PUBLICADO', 'ARCHIVADO'] } },
    { $set: { estado: 'BORRADOR' } },
  );

  await formularios.updateMany(
    {},
    {
      $unset: {
        'preguntas.$[].codigo': '',
        'preguntas.$[].validaciones.tipo_dato': '',
      },
    },
  );

  console.log(
    JSON.stringify(
      {
        centros: centrosSinCircuito.length,
        centrosPendientes,
        usuarios: usuariosMigrados,
        formulariosArchivados: formulariosArchivados.modifiedCount,
        formulariosEstado: formulariosEstado.modifiedCount,
      },
      null,
      2,
    ),
  );

  await mongoose.disconnect();
}

migrar().catch(async (error) => {
  console.error(error.message);
  await mongoose.disconnect().catch(() => undefined);
  process.exitCode = 1;
});
