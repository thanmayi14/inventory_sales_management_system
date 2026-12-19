import "./DataTable.css";
import Loader from "../Loader/Loader";

function DataTable({
  columns = [],
  data = [],
  rowKey = "id",
  loading = false,
  emptyMessage = "No records found.",
  onRowClick,
}) {
  if (loading) {
    return <Loader message="Loading records..." />;
  }

  return (
    <div className="data-table-wrapper">
      <table className="data-table">
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.key} scope="col">
                {column.label}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {data.length === 0 ? (
            <tr>
              <td
                colSpan={Math.max(columns.length, 1)}
                className="table-message"
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            data.map((item, index) => (
              <tr
                key={item[rowKey] ?? index}
                onClick={
                  onRowClick
                    ? () => onRowClick(item)
                    : undefined
                }
                className={onRowClick ? "clickable-row" : ""}
              >
                {columns.map((column) => (
                  <td key={column.key}>
                    {column.render
                      ? column.render(item[column.key], item)
                      : item[column.key] ?? "—"}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default DataTable;