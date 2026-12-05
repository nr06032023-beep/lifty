export type EntityOption = {
  id: string;
  label: string;
  hint?: string;
};

type EntitySelectProps = {
  label: string;
  options: EntityOption[];
  value: string;
  onChange: (id: string) => void;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
};

/**
 * Selector de entidades (alumnos, rutinas, planes, entrenadores) por nombre.
 * Reemplaza los inputs de "ID a mano" en asignaciones y formularios.
 */
export function EntitySelect({
  label,
  options,
  value,
  onChange,
  placeholder = "Seleccionar...",
  required,
  disabled
}: EntitySelectProps): React.ReactElement {
  return (
    <label>
      {label}
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        required={required}
        disabled={disabled}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option.id} value={option.id}>
            {option.hint ? `${option.label} — ${option.hint}` : option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
