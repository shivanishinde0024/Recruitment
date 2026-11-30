'use client';

import React from 'react';

export default function DataTable({
  columns = [],
  data = [],
  loading = false,
  pagination = null,
  meta = null,
  onPageChange = null,
  emptyMessage = 'No records found matching your criteria.'
}) {
  const pageInfo = pagination || meta;
  if (loading) {
    return (
      <div className="rp-card p-0 overflow-hidden">
        <div className="table-responsive">
          <table className="rp-table">
            <thead>
              <tr>
                {columns.map((col, idx) => (
                  <th key={idx}>{col.header}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[...Array(5)].map((_, rIdx) => (
                <tr key={rIdx}>
                  {columns.map((_, cIdx) => (
                    <td key={cIdx}>
                      <div className="rp-skeleton py-2" style={{ width: '80%' }}>&nbsp;</div>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="rp-card text-center py-5">
        <div style={{ fontSize: '2.5rem' }}>🔍</div>
        <h5 className="fw-semibold mt-2 mb-1">No Records Found</h5>
        <p className="text-muted small mb-0">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="rp-card p-0 overflow-hidden">
      <div className="table-responsive">
        <table className="rp-table">
          <thead>
            <tr>
              {columns.map((col, idx) => (
                <th key={idx} style={col.width ? { width: col.width } : {}}>
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row, rIdx) => (
              <tr key={row.id || rIdx}>
                {columns.map((col, cIdx) => (
                  <td key={cIdx}>
                    {col.render ? col.render(row) : row[col.accessor]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {pageInfo && (pageInfo.totalPages > 1 || pageInfo.total > 0) && (
        <div className="d-flex flex-column flex-sm-row justify-content-between align-items-center gap-2 p-3 border-top">
          <div className="small text-muted text-center text-sm-start">
            Showing Page <strong>{pageInfo.page}</strong> of <strong>{pageInfo.totalPages || 1}</strong> ({pageInfo.total} total)
          </div>
          {pageInfo.totalPages > 1 && (
            <div className="btn-group btn-group-sm">
              <button
                type="button"
                className="btn btn-outline-secondary"
                disabled={pageInfo.page <= 1}
                onClick={() => onPageChange && onPageChange(pageInfo.page - 1)}
              >
                Previous
              </button>
              {Array.from({ length: pageInfo.totalPages }, (_, i) => i + 1)
                .filter((p) => p === 1 || p === pageInfo.totalPages || Math.abs(p - pageInfo.page) <= 2)
                .map((p, idx, arr) => (
                  <React.Fragment key={p}>
                    {idx > 0 && p - arr[idx - 1] > 1 && (
                      <span className="btn btn-outline-secondary disabled px-2">...</span>
                    )}
                    <button
                      type="button"
                      className={`btn ${p === pageInfo.page ? 'btn-primary' : 'btn-outline-secondary'}`}
                      onClick={() => onPageChange && onPageChange(p)}
                    >
                      {p}
                    </button>
                  </React.Fragment>
                ))}
              <button
                type="button"
                className="btn btn-outline-secondary"
                disabled={pageInfo.page >= pageInfo.totalPages}
                onClick={() => onPageChange && onPageChange(pageInfo.page + 1)}
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

