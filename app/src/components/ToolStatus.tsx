/** Trạng thái chờ / lỗi khi lấy kết quả từ backend. */
export default function ToolStatus({ loading, error, onRetry }: { loading?: boolean; error?: string; onRetry?: () => void }) {
  if (error)
    return (
      <div className="card error" role="alert">
        {error}
        {onRetry && (
          <>
            {' '}
            <button className="link-btn small" onClick={onRetry}>Thử lại</button>
          </>
        )}
      </div>
    );
  if (loading)
    return (
      <div className="card tool-loading" aria-busy="true">
        <span className="spinner" aria-hidden /> <span className="small muted">Đang tính…</span>
      </div>
    );
  return null;
}
