import { useLayoutEffect, useRef } from 'react'
import { createPortal } from 'react-dom'

// A4 útil: 190 × 277 mm, descontando margens de 10 mm.
export function RelatorioA4({ titulo, resumo, tabelas, reportRef }) {
  const pageRef = useRef(null)
  useLayoutEffect(() => {
    const fit = () => {
      const content = reportRef.current
      if (!content || !pageRef.current) return
      const scale = Math.min(1, (274 * 96 / 25.4) / content.scrollHeight)
      pageRef.current.style.setProperty('--report-scale', scale)
    }
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(reportRef.current)
    window.addEventListener('beforeprint', fit)
    return () => {
      observer.disconnect()
      window.removeEventListener('beforeprint', fit)
    }
  }, [titulo, resumo, tabelas, reportRef])

  return createPortal(
    <div className="report-print-page" ref={pageRef}>
      <article className="report-a4" ref={reportRef}>
        <header>
          <strong>CERÂMICA CARMELO FIOR</strong>
          <p>Gestão de Equipamentos T.I.</p>
        </header>
        <h1>{titulo}</h1>
        <p>{resumo}</p>
        <p className="report-date">Emitido em {new Date().toLocaleString('pt-BR')} · Registros carregados para os filtros selecionados</p>
        {tabelas.map(({ titulo: nome, colunas, linhas }) => (
          <section key={nome}>
            <h2>{nome} ({linhas.length})</h2>
            <table>
              <thead><tr>{colunas.map(c => <th key={c}>{c}</th>)}</tr></thead>
              <tbody>
                {linhas.map((linha, i) => <tr key={i}>{linha.map((v, j) => <td key={j}>{v ?? '—'}</td>)}</tr>)}
                {!linhas.length && <tr><td colSpan={colunas.length}>Nenhum registro para os filtros selecionados.</td></tr>}
              </tbody>
            </table>
          </section>
        ))}
      </article>
    </div>, document.body,
  )
}
