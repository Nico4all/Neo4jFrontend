function getValueByAccessor(row, accessor) {
  if (typeof accessor === 'function') {
    return accessor(row);
  }

  if (!accessor) {
    return '';
  }

  return accessor.split('.').reduce((currentValue, key) => {
    if (currentValue === null || currentValue === undefined) {
      return '';
    }

    return currentValue[key];
  }, row);
}

function DataTable({ columns = [], data = [], actions }) {
  if (!data || data.length === 0) {
    return (
      <div className="empty-state">
        No hay registros para mostrar.
      </div>
    );
  }

  return (
    <div className="table-wrapper">
      <table className="data-table">
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.header}>{column.header}</th>
            ))}

            {actions && <th>Acciones</th>}
          </tr>
        </thead>

        <tbody>
          {data.map((row, index) => (
            <tr key={row.id || row.id_usuario || row.nombre || index}>
              {columns.map((column) => {
                const value = column.render
                  ? column.render(row)
                  : getValueByAccessor(row, column.accessor);

                return (
                  <td key={column.header}>
                    {value === null || value === undefined || value === ''
                      ? '-'
                      : value}
                  </td>
                );
              })}

              {actions && (
                <td className="actions-cell">
                  {actions(row)}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default DataTable;