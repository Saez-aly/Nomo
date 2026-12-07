// [NOMO-UI] Phase 1 status screen. Replace with Phase 2 dashboard.
import { useHealth } from '../hooks/useHealth';

interface RowProps {
  label: string;
  value: string;
  status?: 'ok' | 'error' | 'neutral';
}

function StatusRow({ label, value, status = 'neutral' }: RowProps) {
  const colors = { ok: '#2d7a2d', error: '#b91c1c', neutral: '#555' };
  return (
    <tr>
      <td style={{ padding: '8px 16px', fontWeight: 600, color: '#444', whiteSpace: 'nowrap' }}>
        {label}
      </td>
      <td style={{ padding: '8px 16px', color: colors[status] }}>
        {value}
      </td>
    </tr>
  );
}

export default function StatusPage() {
  const { data, isLoading, isError, error } = useHealth();

  return (
    <div style={{ fontFamily: 'Inter, system-ui, sans-serif', maxWidth: 540, margin: '80px auto', padding: '0 24px' }}>
      <h1 style={{ fontSize: '2.2rem', marginBottom: 4, letterSpacing: '-0.5px' }}>Nomo</h1>
      <p style={{ color: '#888', margin: '0 0 40px' }}>Get to Nomo. — Phase 1 foundation check</p>

      {isLoading && <p style={{ color: '#888' }}>Connecting to server…</p>}

      {isError && (
        <div style={{ background: '#fff5f5', border: '1px solid #fca5a5', borderRadius: 10, padding: '20px 24px' }}>
          <strong style={{ color: '#b91c1c' }}>Cannot reach the server</strong>
          <p style={{ margin: '8px 0 0', fontSize: 14, color: '#7f1d1d' }}>
            {(error as Error).message}
          </p>
          <p style={{ margin: '12px 0 0', fontSize: 13, color: '#888' }}>
            Make sure the server is running: <code>node server/index.js</code>
          </p>
        </div>
      )}

      {data && (
        <>
          <table style={{ width: '100%', borderCollapse: 'collapse', background: '#fafafa', border: '1px solid #e5e7eb', borderRadius: 10, overflow: 'hidden', fontSize: 15 }}>
            <tbody>
              <StatusRow label="Server"    value={data.server}   status={data.server === 'running' ? 'ok' : 'error'} />
              <StatusRow label="Database"  value={data.database} status={data.database === 'connected' ? 'ok' : 'error'} />
              <StatusRow label="User"      value={data.user ? `${data.user.name} · ${data.user.email}` : 'None'} status={data.user ? 'ok' : 'error'} />
              <StatusRow label="Auth mode" value="development (dev identity)" status="neutral" />
              <StatusRow label="Checked at" value={new Date(data.timestamp).toLocaleTimeString()} status="neutral" />
            </tbody>
          </table>
          {data.server === 'running' && data.database === 'connected' && data.user && (
            <p style={{ marginTop: 24, color: '#2d7a2d', fontWeight: 500 }}>
              ✓ Full stack connected. Ready for Phase 2.
            </p>
          )}
        </>
      )}
    </div>
  );
}