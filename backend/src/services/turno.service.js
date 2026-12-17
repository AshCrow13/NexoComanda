"use strict";
import { getDataSource } from "../config/configDb.js";
import TurnoSchema from "../entity/Turno.entity.js";
import EmpleadoSchema from "../entity/Empleado.entity.js";

function formatTurno(turno) {
  return {
    turnoID: turno.turnoID,
    fecha: turno.fecha,
    horaInicio: turno.horaInicio,
    horaFin: turno.horaFin,
    empleadoID: turno.empleadoID,
    empleado: turno.empleado
      ? {
          empleadoID: turno.empleado.empleadoID,
          nombre: turno.empleado.nombre,
          rol: turno.empleado.rol,
        }
      : null,
  };
}

export async function getTurnosService(filters = {}) {
  const repo = getDataSource().getRepository(TurnoSchema);
  const where = {};
  if (filters.fecha) where.fecha = filters.fecha;
  if (filters.empleadoID) where.empleadoID = Number(filters.empleadoID);

  const turnos = await repo.find({
    where,
    relations: { empleado: true },
    order: { fecha: "ASC", horaInicio: "ASC" },
  });
  return [turnos.map(formatTurno), null];
}

export async function getTurnoByIdService(id) {
  const repo = getDataSource().getRepository(TurnoSchema);
  const turno = await repo.findOne({
    where: { turnoID: id },
    relations: { empleado: true },
  });
  if (!turno) {
    return [null, { status: 404, message: "Turno no encontrado" }];
  }
  return [formatTurno(turno), null];
}

async function findOverlappingTurno(
  repo,
  { empleadoID, fecha, horaInicio, horaFin, excludeTurnoID = null },
) {
  const sameDayTurnos = await repo.find({ where: { empleadoID, fecha } });
  return sameDayTurnos.find(
    (t) =>
      t.turnoID !== excludeTurnoID &&
      horaInicio < t.horaFin &&
      horaFin > t.horaInicio,
  );
}

export async function createTurnoService(data) {
  const ds = getDataSource();
  const empleado = await ds
    .getRepository(EmpleadoSchema)
    .findOneBy({ empleadoID: data.empleadoID });

  if (!empleado) {
    return [
      null,
      { status: 404, message: "El empleado seleccionado no existe" },
    ];
  }

  const repo = ds.getRepository(TurnoSchema);
  const conflict = await findOverlappingTurno(repo, data);
  if (conflict) {
    return [
      null,
      {
        status: 409,
        message: `El empleado ya tiene un turno asignado ese día (${conflict.horaInicio}–${conflict.horaFin}) que se solapa con el horario elegido.`,
      },
    ];
  }

  const created = repo.create(data);
  const saved = await repo.save(created);
  return getTurnoByIdService(saved.turnoID);
}

export async function updateTurnoService(id, data) {
  const ds = getDataSource();
  const repo = ds.getRepository(TurnoSchema);
  const turno = await repo.findOneBy({ turnoID: id });
  if (!turno) {
    return [null, { status: 404, message: "Turno no encontrado" }];
  }

  const nextInicio = data.horaInicio ?? turno.horaInicio;
  const nextFin = data.horaFin ?? turno.horaFin;
  if (nextFin <= nextInicio) {
    return [
      null,
      {
        status: 400,
        message: "La hora de fin debe ser posterior a la hora de inicio",
      },
    ];
  }

  const nextEmpleadoID = data.empleadoID ?? turno.empleadoID;
  const nextFecha = data.fecha ?? turno.fecha;

  if (data.empleadoID) {
    const empleado = await ds
      .getRepository(EmpleadoSchema)
      .findOneBy({ empleadoID: data.empleadoID });
    if (!empleado) {
      return [
        null,
        { status: 404, message: "El empleado seleccionado no existe" },
      ];
    }
  }

  const conflict = await findOverlappingTurno(repo, {
    empleadoID: nextEmpleadoID,
    fecha: nextFecha,
    horaInicio: nextInicio,
    horaFin: nextFin,
    excludeTurnoID: id,
  });
  if (conflict) {
    return [
      null,
      {
        status: 409,
        message: `El empleado ya tiene un turno asignado ese día (${conflict.horaInicio}–${conflict.horaFin}) que se solapa con el horario elegido.`,
      },
    ];
  }

  repo.merge(turno, data);
  await repo.save(turno);
  return getTurnoByIdService(id);
}

export async function deleteTurnoService(id) {
  const repo = getDataSource().getRepository(TurnoSchema);
  const turno = await repo.findOneBy({ turnoID: id });
  if (!turno) {
    return [null, { status: 404, message: "Turno no encontrado" }];
  }
  await repo.remove(turno);
  return [{ turnoID: id }, null];
}
