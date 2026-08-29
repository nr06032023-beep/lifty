import { useEffect, useMemo, useState } from "react";
import { useStudentAuth } from "../../features/student/StudentAuthProvider";
import { studentApiClient } from "../../shared/http/http-client";
import type { Exercise, PagedResult } from "./training-types";
import { unwrapPaged } from "./training-types";

export function StudentExerciseLibraryPage(): React.ReactElement {
  const { student } = useStudentAuth();
  const [items, setItems] = useState<Exercise[]>([]);
  const [search, setSearch] = useState("");
  const [muscle, setMuscle] = useState("Todos");
  const [selected, setSelected] = useState<Exercise | null>(null);
  useEffect(() => {
    if (!student) return;
    void studentApiClient
      .get<PagedResult<Exercise> | Exercise[]>(
        `/training/exercises?organizationId=${student.organizationId}&limit=200`
      )
      .then((result) => setItems(unwrapPaged(result)))
      .catch(() => setItems([]));
  }, [student]);
  const muscles = useMemo(
    () => ["Todos", ...new Set(items.map((item) => item.muscleGroup))],
    [items]
  );
  const visible = items.filter(
    (item) =>
      (muscle === "Todos" || item.muscleGroup === muscle) &&
      `${item.name} ${item.equipment ?? ""}`.toLowerCase().includes(search.toLowerCase())
  );
  return (
    <section className="student-portal-page student-library">
      <div className="student-page-title">
        <div>
          <h1>Ejercicios</h1>
          <p className="muted">{items.length} en tu biblioteca</p>
        </div>
      </div>
      <label className="library-search">
        <span className="material-symbols-outlined">search</span>
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Buscar ejercicios"
        />
      </label>
      <div className="library-filters">
        {muscles.map((value) => (
          <button
            className={muscle === value ? "active" : ""}
            key={value}
            onClick={() => setMuscle(value)}
            type="button"
          >
            {value}
          </button>
        ))}
      </div>
      <div className="exercise-library-list">
        {visible.map((item) => (
          <button key={item.id} type="button" onClick={() => setSelected(item)}>
            <span
              className="exercise-thumb"
              style={item.imageUrl ? { backgroundImage: `url(${item.imageUrl})` } : undefined}
            >
              <span className="material-symbols-outlined">fitness_center</span>
            </span>
            <span>
              <strong>{item.name}</strong>
              <small>
                {item.muscleGroup} · {item.equipment ?? "Sin equipo"}
              </small>
            </span>
            <span className="material-symbols-outlined">chevron_right</span>
          </button>
        ))}
      </div>
      {selected ? (
        <div className="exercise-detail-sheet" role="dialog">
          <button className="sheet-scrim" aria-label="Cerrar" onClick={() => setSelected(null)} />
          <article>
            <i />
            <div
              className="exercise-detail-media"
              style={
                selected.videoUrl
                  ? { backgroundImage: `url(${selected.videoUrl})` }
                  : selected.imageUrl
                    ? { backgroundImage: `url(${selected.imageUrl})` }
                    : undefined
              }
            />
            <h2>{selected.name}</h2>
            <p className="accent">
              {selected.muscleGroup} · {selected.equipment}
            </p>
            <p>{selected.description}</p>
            {selected.tips ? (
              <div>
                <strong>Consejo</strong>
                <p>{selected.tips}</p>
              </div>
            ) : null}
            <button type="button" onClick={() => setSelected(null)}>
              Listo
            </button>
          </article>
        </div>
      ) : null}
    </section>
  );
}
