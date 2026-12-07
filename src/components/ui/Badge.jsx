export function Badge({ status }) {
  const classes = {
    critico: 'badge badge-critico',
    atencao: 'badge badge-atencao',
    regular: 'badge badge-regular',
  }

  const labels = {
    critico: 'Crítico',
    atencao: 'Atenção',
    regular: 'Regular',
  }

  const dots = {
    critico: '#ef4444',
    atencao: '#f59e0b',
    regular: '#22c55e',
  }

  return (
    <span className={classes[status] || 'badge badge-regular'}>
      <svg width="6" height="6" viewBox="0 0 6 6" fill="none">
        <circle cx="3" cy="3" r="3" fill={dots[status] || dots.regular} />
      </svg>
      {labels[status] || status}
    </span>
  )
}
