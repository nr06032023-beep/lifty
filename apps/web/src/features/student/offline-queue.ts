import { HttpError, studentApiClient } from "../../shared/http/http-client";

/**
 * Cola offline para el registro de series durante el entrenamiento.
 *
 * Si el POST de una serie falla por falta de red (típico en un gimnasio con
 * mala señal), la serie queda encolada en localStorage y se reintenta cuando
 * vuelve la conexión (evento "online") o al volver a abrir la pantalla.
 */

const STORAGE_KEY = "lifty.student.pendingSets";

export type PendingSetPayload = {
  clientMutationId?: string;
  exerciseId: string;
  setNumber: number;
  reps?: number;
  weight?: number;
  notes?: string;
  timeSeconds?: number;
  rpe?: number;
  rir?: number;
  isWarmup?: boolean;
};

export type PendingSet = {
  workoutId: string;
  payload: PendingSetPayload;
  queuedAt: string;
};

export function getPendingSets(): PendingSet[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as PendingSet[]) : [];
  } catch {
    return [];
  }
}

function savePendingSets(sets: PendingSet[]): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(sets));
}

export function enqueueSet(workoutId: string, payload: PendingSetPayload): void {
  savePendingSets([
    ...getPendingSets(),
    {
      workoutId,
      payload: { ...payload, clientMutationId: payload.clientMutationId ?? crypto.randomUUID() },
      queuedAt: new Date().toISOString()
    }
  ]);
}

/** Un fallo de red (fetch rechazado) es reintentable; un 4xx/5xx del server no. */
export function isNetworkError(error: unknown): boolean {
  return !(error instanceof HttpError);
}

/**
 * Reintenta enviar las series pendientes en orden.
 * Devuelve cuántas se sincronizaron. Ante un fallo de red corta y conserva
 * el resto; ante un error del servidor descarta esa serie (no va a mejorar).
 */
export async function flushPendingSets(): Promise<number> {
  const pending = getPendingSets();
  if (pending.length === 0) return 0;

  let flushed = 0;
  const remaining: PendingSet[] = [];

  for (let index = 0; index < pending.length; index += 1) {
    const entry = pending[index];
    if (!entry) continue;
    try {
      await studentApiClient.post(`/training/workouts/${entry.workoutId}/sets`, entry.payload);
      flushed += 1;
    } catch (error) {
      if (isNetworkError(error)) {
        remaining.push(...pending.slice(index));
        break;
      }
      // Error del servidor: descartar esta serie y seguir con las demás.
    }
  }

  savePendingSets(remaining);
  return flushed;
}
