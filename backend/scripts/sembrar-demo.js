'use strict';

const fs = require('node:fs');
const path = require('node:path');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const { setServers } = require('node:dns/promises');

setServers(['1.1.1.1', '8.8.8.8']);

const PASSWORD_DEMO = 'Demo1234';
const COLECCIONES = [
  'centros',
  'usuarios',
  'formularios',
  'censos',
  'respuestas',
  'eventos',
];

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

function id() {
  return new mongoose.Types.ObjectId();
}

function fecha(diasAtras, hora = 9, minutos = 0) {
  const valor = new Date();
  valor.setDate(valor.getDate() - diasAtras);
  valor.setHours(hora, minutos, 0, 0);
  return valor;
}

function pregunta(idPregunta, tipo, enunciado, opciones, orden, validaciones) {
  return {
    id: idPregunta,
    tipo,
    enunciado,
    opciones: opciones ?? [],
    obligatoria: true,
    orden,
    ...(validaciones ? { validaciones } : {}),
  };
}

function snapshotRespuestas(formulario, datos, actualizadoEn) {
  return formulario.preguntas
    .filter((item) => Object.prototype.hasOwnProperty.call(datos, item.id))
    .map((item) => ({
      pregunta_id: item.id,
      tipo: item.tipo,
      valor: Array.isArray(datos[item.id])
        ? [...datos[item.id]]
        : datos[item.id],
      actualizado_en: actualizadoEn,
    }));
}

function construirDatos(formulario, variante, centroIndice) {
  const datos = {};

  for (const item of formulario.preguntas) {
    if (item.tipo === 'UNICA') {
      datos[item.id] =
        item.opciones[(variante + item.orden) % item.opciones.length];
      continue;
    }

    if (item.tipo === 'MULTIPLE') {
      const minimo = item.validaciones?.minSeleccion ?? 1;
      const cantidad = Math.min(
        item.opciones.length,
        Math.max(minimo, 1 + ((variante + centroIndice) % 2)),
      );
      datos[item.id] = item.opciones.slice(0, cantidad);
      continue;
    }

    if (/matricula/i.test(item.id) || /matrícula/i.test(item.enunciado)) {
      datos[item.id] = String(380 + centroIndice * 45 + variante * 7);
      continue;
    }

    if (/docente/i.test(item.id)) {
      datos[item.id] = String(22 + centroIndice * 3 + variante);
      continue;
    }

    if (/aula/i.test(item.id)) {
      datos[item.id] = String(12 + centroIndice * 2 + variante);
      continue;
    }

    if (/beneficiario/i.test(item.id)) {
      datos[item.id] = String(140 + centroIndice * 25 + variante * 4);
      continue;
    }

    datos[item.id] =
      variante % 3 === 0
        ? 'Sin novedades relevantes.'
        : variante % 3 === 1
          ? 'Se requiere seguimiento menor durante el próximo trimestre.'
          : 'Información verificada con la dirección del centro.';
  }

  return datos;
}

function datosParciales(formulario, datos) {
  const parciales = {};
  const primeras = formulario.preguntas.slice(0, 2);

  for (const item of primeras) {
    parciales[item.id] = datos[item.id];
  }

  return parciales;
}

function datosCorregidos(formulario, datos, base) {
  const corregidos = { ...datos };
  const ultima = [...formulario.preguntas]
    .reverse()
    .find((item) => item.tipo === 'DESCRIPCION');

  if (ultima) {
    corregidos[ultima.id] = `Corrección aplicada. ${base}`;
  }

  return corregidos;
}

function version(numero, estado, respuestas, autor, fechaVersion, comentario = '') {
  return {
    numero,
    estado,
    respuestas,
    observaciones: [],
    autor_id: autor._id,
    autor_nombre: autor.nombre,
    fecha: fechaVersion,
    comentario,
  };
}

function evento(fechaEvento, actor, accion, entidad, entidadId, extra = {}) {
  return {
    fecha: fechaEvento,
    actor_id: actor._id,
    actor_nombre: actor.nombre,
    accion,
    entidad,
    entidad_id: entidadId,
    ...(extra.centro_id ? { centro_id: extra.centro_id } : {}),
    ...(extra.censo_id ? { censo_id: extra.censo_id } : {}),
    ...(extra.detalle ? { detalle: extra.detalle } : {}),
  };
}

async function sembrar() {
  const env = cargarEnv(path.join(__dirname, '..', '.env'));

  if (!env.MONGODB_URI) {
    throw new Error('MONGODB_URI no está definido en backend/.env');
  }

  await mongoose.connect(env.MONGODB_URI, {
    serverSelectionTimeoutMS: 20000,
  });

  const db = mongoose.connection.db;
  const forzar = process.argv.includes('--force');
  const existentes = {};

  for (const nombre of COLECCIONES) {
    existentes[nombre] = await db.collection(nombre).countDocuments();
  }

  const conDatos = Object.entries(existentes).filter(
    ([, cantidad]) => cantidad > 0,
  );

  if (conDatos.length > 0 && !forzar) {
    console.log(
      'La base ya contiene datos. Usa --force para reemplazar la demo.',
    );
    console.log(existentes);
    await mongoose.disconnect();
    return;
  }

  if (forzar) {
    for (const nombre of COLECCIONES) {
      await db.collection(nombre).deleteMany({});
    }
  }

  const ahora = new Date();
  const hash = await bcrypt.hash(PASSWORD_DEMO, 10);

  const centrosDef = [
    {
      codigo: 'C-01',
      nombre: 'Escuela Central',
      region: 'Región Central',
      circuito: 'Circuito 01 - San José',
      ofertas: ['Preescolar y primaria'],
      estado: 'ACTIVO',
    },
    {
      codigo: 'C-02',
      nombre: 'Escuela de Tibás',
      region: 'Región Central',
      circuito: 'Circuito 01 - San José',
      ofertas: ['Preescolar y primaria'],
      estado: 'ACTIVO',
    },
    {
      codigo: 'C-03',
      nombre: 'Liceo de Alajuela',
      region: 'Región Central',
      circuito: 'Circuito 02 - Alajuela',
      ofertas: ['Secundaria'],
      estado: 'ACTIVO',
    },
    {
      codigo: 'C-04',
      nombre: 'Colegio de Heredia',
      region: 'Región Norte',
      circuito: 'Circuito 03 - Heredia',
      ofertas: ['Secundaria'],
      estado: 'ACTIVO',
    },
    {
      codigo: 'C-05',
      nombre: 'Escuela de Barva',
      region: 'Región Norte',
      circuito: 'Circuito 03 - Heredia',
      ofertas: ['Preescolar y primaria'],
      estado: 'ACTIVO',
    },
    {
      codigo: 'C-06',
      nombre: 'Escuela de Aserrí',
      region: 'Región Central',
      circuito: 'Circuito 04 - Aserrí',
      ofertas: ['Preescolar y primaria'],
      estado: 'ACTIVO',
    },
    {
      codigo: 'C-07',
      nombre: 'Escuela Nocturna de Aserrí',
      region: 'Región Central',
      circuito: 'Circuito 04 - Aserrí',
      ofertas: ['Preescolar y primaria'],
      estado: 'INACTIVO',
    },
  ];

  const centros = centrosDef.map((centro) => ({
    _id: id(),
    ...centro,
    creado_en: fecha(180, 8),
    actualizado_en: fecha(20, 8),
  }));

  const usuariosDef = [
    {
      nombre: 'Administrador General',
      correo: 'admin.demo@mep.go.cr',
      rol: 'ADMINISTRADOR_GENERAL',
      circuito_ids: [],
      estado: 'ACTIVO',
    },
    {
      nombre: 'María Solís',
      correo: 'colaborador.central@mep.go.cr',
      rol: 'COLABORADOR_SEGUIMIENTO',
      circuito_ids: [
        'Circuito 01 - San José',
        'Circuito 02 - Alajuela',
        'Circuito 04 - Aserrí',
      ],
      estado: 'ACTIVO',
    },
    {
      nombre: 'Luis Briceño',
      correo: 'colaborador.norte@mep.go.cr',
      rol: 'COLABORADOR_SEGUIMIENTO',
      circuito_ids: ['Circuito 03 - Heredia'],
      estado: 'ACTIVO',
    },
    {
      nombre: 'Ana Rodríguez',
      correo: 'encargado.c01@mep.go.cr',
      rol: 'ENCARGADO',
      centroCodigo: 'C-01',
      estado: 'ACTIVO',
    },
    {
      nombre: 'Carlos Jiménez',
      correo: 'encargado.c02@mep.go.cr',
      rol: 'ENCARGADO',
      centroCodigo: 'C-02',
      estado: 'ACTIVO',
    },
    {
      nombre: 'Sofía Vargas',
      correo: 'encargado.c03@mep.go.cr',
      rol: 'ENCARGADO',
      centroCodigo: 'C-03',
      estado: 'ACTIVO',
    },
    {
      nombre: 'Diego Mora',
      correo: 'encargado.c04@mep.go.cr',
      rol: 'ENCARGADO',
      centroCodigo: 'C-04',
      estado: 'ACTIVO',
    },
    {
      nombre: 'Valeria Castro',
      correo: 'encargado.c05@mep.go.cr',
      rol: 'ENCARGADO',
      centroCodigo: 'C-05',
      estado: 'ACTIVO',
    },
    {
      nombre: 'Andrés Quesada',
      correo: 'encargado.c06@mep.go.cr',
      rol: 'ENCARGADO',
      centroCodigo: 'C-06',
      estado: 'ACTIVO',
    },
    {
      nombre: 'Usuario Inactivo',
      correo: 'colaborador.inactivo@mep.go.cr',
      rol: 'COLABORADOR_SEGUIMIENTO',
      circuito_ids: ['Circuito 04 - Aserrí'],
      estado: 'INACTIVO',
    },
  ];

  const centrosPorCodigo = new Map(
    centros.map((centro) => [centro.codigo, centro]),
  );

  const usuarios = usuariosDef.map((usuario, indice) => {
    const centro = usuario.centroCodigo
      ? centrosPorCodigo.get(usuario.centroCodigo)
      : null;

    return {
      _id: id(),
      nombre: usuario.nombre,
      correo: usuario.correo,
      password_hash: hash,
      rol: usuario.rol,
      estado: usuario.estado,
      ...(centro ? { centro_id: centro._id } : {}),
      circuito_ids: usuario.circuito_ids ?? [],
      ultimo_acceso_en: fecha(2 + indice, 8),
      creado_en: fecha(120, 9),
      actualizado_en: fecha(3, 9),
    };
  });

  const usuariosPorCorreo = new Map(
    usuarios.map((usuario) => [usuario.correo, usuario]),
  );
  const admin = usuariosPorCorreo.get('admin.demo@mep.go.cr');
  const colaboradorCentral = usuariosPorCorreo.get(
    'colaborador.central@mep.go.cr',
  );
  const colaboradorNorte = usuariosPorCorreo.get(
    'colaborador.norte@mep.go.cr',
  );
  const encargadosPorCentro = new Map();

  for (const usuario of usuarios) {
    if (usuario.rol !== 'ENCARGADO' || !usuario.centro_id) continue;

    const centro = centros.find(
      (item) => String(item._id) === String(usuario.centro_id),
    );

    if (centro) {
      centro.encargado_id = usuario._id;
      encargadosPorCentro.set(centro.codigo, usuario);
    }
  }

  const formulariosDef = [
    {
      codigo: 'MOD-01',
      nombre: 'Matrícula',
      version: 2,
      estado: 'PUBLICADO',
      es_plantilla: false,
      preguntas: [
        pregunta(
          'p1',
          'UNICA',
          '¿El centro cuenta con biblioteca?',
          ['Sí', 'No'],
          1,
        ),
        pregunta(
          'p2',
          'MULTIPLE',
          'Seleccione las modalidades que imparte',
          ['Mañana', 'Tarde', 'Nocturna'],
          2,
          { minSeleccion: 1, maxSeleccion: 3 },
        ),
        pregunta(
          'matricula_total',
          'DESCRIPCION',
          'Matrícula total de estudiantes',
          [],
          3,
          { min: 0, max: 5000, patron: '^[0-9]+$' },
        ),
        pregunta(
          'p4',
          'DESCRIPCION',
          'Observaciones del centro',
          [],
          4,
        ),
      ],
    },
    {
      codigo: 'MOD-02',
      nombre: 'Dotación de Personal',
      version: 1,
      estado: 'PUBLICADO',
      es_plantilla: false,
      preguntas: [
        pregunta(
          'docentes_total',
          'DESCRIPCION',
          'Cantidad de docentes',
          [],
          1,
          { min: 0, max: 500, patron: '^[0-9]+$' },
        ),
        pregunta(
          'p2',
          'UNICA',
          '¿Cuenta con personal administrativo?',
          ['Sí', 'No'],
          2,
        ),
        pregunta(
          'p3',
          'DESCRIPCION',
          'Observaciones de personal',
          [],
          3,
        ),
      ],
    },
    {
      codigo: 'MOD-03',
      nombre: 'Infraestructura y Aulas',
      version: 1,
      estado: 'PUBLICADO',
      es_plantilla: false,
      preguntas: [
        pregunta(
          'aulas_en_uso',
          'DESCRIPCION',
          'Aulas en uso',
          [],
          1,
          { min: 0, max: 200, patron: '^[0-9]+$' },
        ),
        pregunta(
          'p2',
          'UNICA',
          'Estado general de la infraestructura',
          ['Bueno', 'Regular', 'Malo'],
          2,
        ),
        pregunta(
          'p3',
          'MULTIPLE',
          'Servicios disponibles',
          ['Agua potable', 'Electricidad', 'Internet', 'Sanitario'],
          3,
          { minSeleccion: 1, maxSeleccion: 4 },
        ),
      ],
    },
    {
      codigo: 'MOD-04',
      nombre: 'Programa de Alimentación',
      version: 1,
      estado: 'PUBLICADO',
      es_plantilla: false,
      preguntas: [
        pregunta(
          'p1',
          'UNICA',
          '¿El centro participa en el programa de alimentación?',
          ['Sí', 'No'],
          1,
        ),
        pregunta(
          'beneficiarios_total',
          'DESCRIPCION',
          'Cantidad de estudiantes beneficiados',
          [],
          2,
          { min: 0, max: 2000, patron: '^[0-9]+$' },
        ),
        pregunta(
          'p3',
          'DESCRIPCION',
          'Observaciones del programa',
          [],
          3,
        ),
      ],
    },
    {
      codigo: 'MOD-05',
      nombre: 'Plantilla base de censo',
      version: 1,
      estado: 'PUBLICADO',
      es_plantilla: true,
      preguntas: [
        pregunta(
          'p1',
          'UNICA',
          '¿La información fue verificada con la dirección?',
          ['Sí', 'No'],
          1,
        ),
        pregunta(
          'p2',
          'DESCRIPCION',
          'Comentarios de verificación',
          [],
          2,
        ),
        pregunta(
          'p3',
          'MULTIPLE',
          'Documentos adjuntos',
          ['Acta', 'Lista de estudiantes', 'Planilla'],
          3,
          { minSeleccion: 1, maxSeleccion: 3 },
        ),
      ],
    },
    {
      codigo: 'MOD-06',
      nombre: 'Formulario archivado de prueba',
      version: 1,
      estado: 'ARCHIVADO',
      es_plantilla: false,
      preguntas: [
        pregunta(
          'p1',
          'DESCRIPCION',
          'Identificación del centro educativo',
          [],
          1,
        ),
      ],
    },
    {
      codigo: 'MOD-07',
      nombre: 'Censo de Transporte 2026',
      version: 1,
      estado: 'BORRADOR',
      es_plantilla: false,
      preguntas: [
        pregunta(
          'p1',
          'UNICA',
          '¿El centro requiere transporte estudiantil?',
          ['Sí', 'No'],
          1,
        ),
        pregunta(
          'p2',
          'DESCRIPCION',
          'Cantidad de rutas requeridas',
          [],
          2,
          { min: 0, max: 50, patron: '^[0-9]+$' },
        ),
      ],
    },
  ];

  const formularios = formulariosDef.map((formulario, indice) => ({
    _id: id(),
    codigo: formulario.codigo,
    nombre: formulario.nombre,
    version: formulario.version,
    estado: formulario.estado,
    preguntas: formulario.preguntas,
    es_plantilla: formulario.es_plantilla,
    creado_por: admin._id,
    creado_en: fecha(150 - indice * 8, 10),
    actualizado_en: fecha(10 + indice, 10),
  }));

  const formulariosPorCodigo = new Map(
    formularios.map((formulario) => [formulario.codigo, formulario]),
  );
  const plantillaOrigen = formulariosPorCodigo.get('MOD-05');

  if (plantillaOrigen) {
    plantillaOrigen.plantilla_origen_id =
      formulariosPorCodigo.get('MOD-01')._id;
  }

  const censosDef = [
    {
      codigo: 'CEN-2026-01',
      nombre: 'Censo de Matrícula 2026',
      ofertas: ['Preescolar y primaria'],
      formularios: ['MOD-01', 'MOD-02'],
      fecha_apertura: new Date('2026-01-15T00:00:00.000Z'),
      fecha_cierre: new Date('2026-12-15T00:00:00.000Z'),
      estado: 'ABIERTO',
    },
    {
      codigo: 'CEN-2026-02',
      nombre: 'Censo de Infraestructura y Servicios 2026',
      ofertas: ['Preescolar y primaria', 'Secundaria'],
      formularios: ['MOD-03'],
      fecha_apertura: new Date('2026-02-01T00:00:00.000Z'),
      fecha_cierre: new Date('2026-12-20T00:00:00.000Z'),
      estado: 'ABIERTO',
    },
    {
      codigo: 'CEN-2026-03',
      nombre: 'Censo de Alimentación 2026',
      ofertas: ['Preescolar y primaria'],
      formularios: ['MOD-04'],
      fecha_apertura: new Date('2026-03-01T00:00:00.000Z'),
      fecha_cierre: new Date('2026-12-10T00:00:00.000Z'),
      estado: 'PAUSADO',
    },
    {
      codigo: 'CEN-2025-04',
      nombre: 'Censo de Matrícula 2025',
      ofertas: ['Preescolar y primaria'],
      formularios: ['MOD-01'],
      fecha_apertura: new Date('2025-01-15T00:00:00.000Z'),
      fecha_cierre: new Date('2025-11-30T00:00:00.000Z'),
      estado: 'CERRADO',
    },
  ];

  const censos = censosDef.map((censo, indice) => ({
    _id: id(),
    codigo: censo.codigo,
    nombre: censo.nombre,
    ofertas: censo.ofertas,
    formulario_ids: censo.formularios.map(
      (codigo) => formulariosPorCodigo.get(codigo)._id,
    ),
    fecha_apertura: censo.fecha_apertura,
    fecha_cierre: censo.fecha_cierre,
    estado: censo.estado,
    creado_por: admin._id,
    creado_en: fecha(200 - indice * 15, 11),
  }));

  const respuestas = [];
  const eventos = [];
  let folio = 1;

  function actorDeCentro(centro) {
    return (
      encargadosPorCentro.get(centro.codigo) ??
      usuariosPorCorreo.get('encargado.c01@mep.go.cr')
    );
  }

  function colaboradorDeCentro(centro) {
    return centro.region === 'Región Norte'
      ? colaboradorNorte
      : colaboradorCentral;
  }

  function estadoPara(censo, indice) {
    if (censo.estado === 'CERRADO') return 'FINALIZADO';

    if (censo.estado === 'PAUSADO') {
      return ['ACEPTADO', 'EN_REVISION', 'BORRADOR'][indice % 3];
    }

    return ['ACEPTADO', 'EN_REVISION', 'SUBSANAR', 'BORRADOR'][
      indice % 4
    ];
  }

  for (const censo of censos) {
    const centrosAplicables = centros.filter(
      (centro) =>
        centro.estado === 'ACTIVO' &&
        centro.ofertas.some((oferta) => censo.ofertas.includes(oferta)),
    );

    let indiceGeneral = 0;

    for (const centro of centrosAplicables) {
      for (const formularioId of censo.formulario_ids) {
        const formulario = formularios.find(
          (item) => String(item._id) === String(formularioId),
        );
        const encargado = actorDeCentro(centro);
        const colaborador = colaboradorDeCentro(centro);
        const estado = estadoPara(censo, indiceGeneral);
        const centroIndice = centros.indexOf(centro);
        const datosCompletos = construirDatos(
          formulario,
          indiceGeneral,
          centroIndice,
        );
        const preguntaObservada =
          formulario.preguntas.find(
            (item) => item.tipo === 'DESCRIPCION',
          ) ?? formulario.preguntas[0];
        const valorObservado =
          preguntaObservada.tipo === 'UNICA'
            ? preguntaObservada.opciones[0]
            : preguntaObservada.tipo === 'MULTIPLE'
              ? [preguntaObservada.opciones[0]]
              : 'Texto pendiente de corrección.';
        const datosVersion1 =
          estado === 'SUBSANAR'
            ? {
                ...datosCompletos,
                [preguntaObservada.id]: valorObservado,
              }
            : datosCompletos;
        const datos =
          estado === 'BORRADOR'
            ? datosParciales(formulario, datosCompletos)
            : datosCompletos;
        const dias = 6 + indiceGeneral * 2;
        const enviadoEn =
          censo.estado === 'CERRADO'
            ? new Date(
                Date.UTC(
                  2025,
                  5 + Math.floor(indiceGeneral / 10),
                  1 + (indiceGeneral % 20),
                  10,
                  15,
                ),
              )
            : fecha(dias, 10, 15);
        const revisadoEn =
          censo.estado === 'CERRADO'
            ? new Date(enviadoEn.getTime() + 2 * 24 * 60 * 60 * 1000)
            : fecha(Math.max(1, dias - 2), 15, 30);
        const fechaGuardado = new Date(
          enviadoEn.getTime() - 60 * 60 * 1000,
        );
        const versiones = [];

        if (estado !== 'BORRADOR') {
          versiones.push(
            version(
              1,
              'EN_REVISION',
              snapshotRespuestas(
                formulario,
                datosVersion1,
                enviadoEn,
              ),
              encargado,
              enviadoEn,
              'Envío inicial del formulario.',
            ),
          );
        }

        let versionActual = 1;

        if (estado === 'SUBSANAR') {
          versionActual = 2;
          versiones.push(
            version(
              2,
              'EN_REVISION',
              snapshotRespuestas(
                formulario,
                datosCompletos,
                revisadoEn,
              ),
              encargado,
              revisadoEn,
              'Reenvío con corrección aplicada.',
            ),
          );
        }

        const observaciones =
          estado === 'SUBSANAR'
            ? [
                {
                  pregunta_id: preguntaObservada.id,
                  mensaje:
                    'Corrija la observación del centro antes de reenviar.',
                  autor_id: colaborador._id,
                  autor_nombre: colaborador.nombre,
                  fecha: revisadoEn,
                  estado: 'PENDIENTE',
                },
              ]
            : [];

        const respuesta = {
          _id: id(),
          codigo: `FOL-2026-${String(folio++).padStart(5, '0')}`,
          censo_id: censo._id,
          centro_id: centro._id,
          formulario_id: formulario._id,
          centro_snapshot: centro,
          formulario_snapshot: formulario,
          estado,
          version_actual: versionActual,
          respuestas: snapshotRespuestas(
            formulario,
            datos,
            estado === 'BORRADOR' ? fecha(2, 9) : enviadoEn,
          ),
          observaciones,
          versiones,
          ...(estado === 'BORRADOR'
            ? {}
            : {
                enviado_en: enviadoEn,
                ...(estado === 'EN_REVISION'
                  ? {}
                  : { revisado_en: revisadoEn }),
              }),
        };

        respuestas.push(respuesta);

        if (estado !== 'BORRADOR') {
          eventos.push(
            evento(
              fechaGuardado,
              encargado,
              'GUARDAR',
              'RESPUESTA',
              respuesta._id,
              {
                centro_id: centro._id,
                censo_id: censo._id,
                detalle: {
                  codigo: respuesta.codigo,
                  estado,
                  version: versionActual,
                },
              },
            ),
            evento(
              enviadoEn,
              encargado,
              estado === 'SUBSANAR' ? 'REENVIAR' : 'ENVIAR',
              'RESPUESTA',
              respuesta._id,
              {
                centro_id: centro._id,
                censo_id: censo._id,
                detalle: {
                  codigo: respuesta.codigo,
                  estado: 'EN_REVISION',
                  version: versionActual,
                },
              },
            ),
          );
        }

        if (estado === 'SUBSANAR') {
          eventos.push(
            evento(
              revisadoEn,
              colaborador,
              'DEVOLVER',
              'RESPUESTA',
              respuesta._id,
              {
                centro_id: centro._id,
                censo_id: censo._id,
                detalle: {
                  codigo: respuesta.codigo,
                  estado: 'SUBSANAR',
                  observacion:
                    'Corrija la observación del centro antes de reenviar.',
                },
              },
            ),
          );
        }

        if (estado === 'ACEPTADO') {
          eventos.push(
            evento(
              revisadoEn,
              colaborador,
              'ACEPTAR',
              'RESPUESTA',
              respuesta._id,
              {
                centro_id: centro._id,
                censo_id: censo._id,
                detalle: {
                  codigo: respuesta.codigo,
                  estado: 'ACEPTADO',
                },
              },
            ),
          );
        }

        if (estado === 'FINALIZADO') {
          eventos.push(
            evento(
              revisadoEn,
              colaborador,
              'ACEPTAR',
              'RESPUESTA',
              respuesta._id,
              {
                centro_id: centro._id,
                censo_id: censo._id,
                detalle: {
                  codigo: respuesta.codigo,
                  estado: 'ACEPTADO',
                },
              },
            ),
          );
        }

        indiceGeneral += 1;
      }
    }
  }

  for (const formulario of formularios) {
    eventos.push(
      evento(
        fecha(140, 9),
        admin,
        'CREAR',
        'FORMULARIO',
        formulario._id,
        {
          detalle: {
            codigo: formulario.codigo,
            nombre: formulario.nombre,
            estado: formulario.estado,
          },
        },
      ),
      evento(
        fecha(12, 11),
        admin,
        'ACTUALIZAR',
        'FORMULARIO',
        formulario._id,
        {
          detalle: {
            codigo: formulario.codigo,
            nombre: formulario.nombre,
            estado: formulario.estado,
          },
        },
      ),
    );
  }

  for (const censo of censos) {
    eventos.push(
      evento(
        fecha(190, 10),
        admin,
        'CREAR',
        'CENSO',
        censo._id,
        {
          censo_id: censo._id,
          detalle: {
            codigo: censo.codigo,
            nombre: censo.nombre,
            estado: censo.estado,
          },
        },
      ),
    );

    eventos.push(
      evento(
        fecha(120, 10),
        admin,
        censo.estado === 'PAUSADO'
          ? 'PAUSAR'
          : censo.estado === 'CERRADO'
            ? 'CERRAR'
            : 'ABRIR',
        'CENSO',
        censo._id,
        {
          censo_id: censo._id,
          detalle: {
            codigo: censo.codigo,
            nombre: censo.nombre,
            estado: censo.estado,
          },
        },
      ),
    );
  }

  for (const usuario of usuarios) {
    eventos.push(
      evento(
        fecha(1 + (usuarios.indexOf(usuario) % 5), 7, 30),
        usuario,
        'INICIAR_SESION',
        'SESION',
        usuario._id,
        {
          detalle: { correo: usuario.correo },
        },
      ),
    );

    if (usuario.estado === 'ACTIVO') {
      eventos.push(
        evento(
          fecha(1 + (usuarios.indexOf(usuario) % 5), 17, 10),
          usuario,
          'CERRAR_SESION',
          'SESION',
          usuario._id,
          {
            detalle: { correo: usuario.correo },
          },
        ),
      );
    }
  }

  await db.collection('centros').insertMany(centros);
  await db.collection('usuarios').insertMany(usuarios);
  await db.collection('formularios').insertMany(formularios);
  await db.collection('censos').insertMany(censos);
  await db.collection('respuestas').insertMany(respuestas);
  await db.collection('eventos').insertMany(eventos);

  console.log(
    JSON.stringify(
      {
        centros: centros.length,
        usuarios: usuarios.length,
        formularios: formularios.length,
        censos: censos.length,
        respuestas: respuestas.length,
        eventos: eventos.length,
        password: PASSWORD_DEMO,
        cuentas: {
          administrador: 'admin.demo@mep.go.cr',
          colaboradorCentral: 'colaborador.central@mep.go.cr',
          colaboradorNorte: 'colaborador.norte@mep.go.cr',
          encargadoC01: 'encargado.c01@mep.go.cr',
          encargadoC02: 'encargado.c02@mep.go.cr',
        },
      },
      null,
      2,
    ),
  );

  await mongoose.disconnect();
}

sembrar().catch(async (error) => {
  console.error(error);
  await mongoose.disconnect().catch(() => undefined);
  process.exitCode = 1;
});
