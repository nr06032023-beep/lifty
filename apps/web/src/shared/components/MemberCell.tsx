type MemberCellProps = {
  firstName: string;
  lastName: string;
  subtitle?: string;
};

/** Avatar con iniciales + nombre, usado en todas las tablas de personas. */
export function MemberCell({ firstName, lastName, subtitle }: MemberCellProps): React.ReactElement {
  return (
    <div className="member-cell">
      <span className="avatar">
        {firstName.at(0)}
        {lastName.at(0)}
      </span>
      <div>
        <strong>
          {firstName} {lastName}
        </strong>
        {subtitle ? <p className="muted">{subtitle}</p> : null}
      </div>
    </div>
  );
}
