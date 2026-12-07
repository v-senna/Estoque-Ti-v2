import { useRef, useState } from 'react'
import { Upload, FileSpreadsheet, CheckCircle2, AlertOctagon, X } from 'lucide-react'
import * as XLSX from 'xlsx'
import { CATEGORIAS } from '../../lib/constants'

import { parseSheet, criarModelo } from '../../lib/planilha'
import { usePlanta } from '../../context/PlantaContext'

export function UploadPlanilha({ onImport }) {
  const { planta } = usePlanta()
  const inputRef          = useRef()
  const [status, setStatus]       = useState('idle') // idle | parsing | preview | importing | done | error
  const [preview, setPreview]     = useState([])
  const [parseErrors, setParseErrors] = useState([])
  const [importResult, setImportResult] = useState(null)
  const [dragging, setDragging]   = useState(false)

  const handleFile = (file) => {
    if (!file) return
    const ext = file.name.split('.').pop().toLowerCase()
    if (!['csv', 'xlsx', 'xls'].includes(ext)) {
      setParseErrors(['Formato inválido. Use .csv, .xlsx ou .xls'])
      setStatus('error')
      return
    }

    setStatus('parsing')
    setParseErrors([])
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
      const data     = new Uint8Array(e.target.result)
      const workbook = XLSX.read(data, { type: 'array', codepage: 65001 })
      const { rows, errors } = parseSheet(workbook)

      if (errors.length) {
        setParseErrors(errors)
        setStatus('error')
      } else {
        setPreview(rows)
        setStatus('preview')
      }
      } catch { setParseErrors(['Arquivo inválido ou corrompido. Revise a planilha.']); setStatus('error') }
    }
    reader.onerror = () => { setParseErrors(['Não foi possível ler o arquivo.']); setStatus('error') }
    reader.readAsArrayBuffer(file)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    handleFile(e.dataTransfer.files[0])
  }

  const handleImport = async () => {
    setStatus('importing')
    try {
      const result = await onImport(preview)
      setImportResult(result)
    } catch { setImportResult({ error: 'Falha ao importar. Tente novamente.' }) }
    setStatus('done')
  }

  const reset = () => {
    setStatus('idle')
    setPreview([])
    setParseErrors([])
    setImportResult(null)
    if (inputRef.current) inputRef.current.value = ''
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <p>Planta selecionada: <strong>{planta}</strong>. A importação SOMA quantidades ao estoque desta planta; não substitui saldos existentes.</p>
      <button className="btn btn-outline" onClick={() => XLSX.writeFile(criarModelo(), 'planilha-padrao-equipamentos.xlsx')}>Baixar planilha padrão</button>
      <p>Exemplo: NB-100; Notebook de teste; Notebook; 5; 2. Se NB-100 já tiver 3 unidades, importar 5 resultará em 8. Se importar novamente, serão somadas mais 5. Preencha todos os campos. Valores inválidos e categorias desconhecidas devem ser corrigidos antes do envio; nenhum valor será convertido automaticamente.</p>
      {status === 'idle' && (
        <>
          <div
            className={`upload-zone ${dragging ? 'dragging' : ''}`}
            onClick={() => inputRef.current?.click()}
            onDragOver={e => { e.preventDefault(); setDragging(true) }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
          >
            <FileSpreadsheet size={36} style={{ color: '#94a3b8', margin: '0 auto 12px' }} />
            <p style={{ fontWeight: 700, color: '#475569', margin: '0 0 6px', fontSize: 14 }}>
              Arraste sua planilha aqui
            </p>
            <p style={{ color: '#94a3b8', margin: 0, fontSize: 12 }}>
              CSV, XLSX ou XLS — colunas: Código, Nome, Categoria, Quantidade, Estoque Mínimo
            </p>
          </div>
          <button className="btn btn-outline" style={{ width: '100%' }} onClick={() => inputRef.current?.click()}>
            <Upload size={16} /> Selecionar Arquivo
          </button>
          <input ref={inputRef} type="file" accept=".csv,.xlsx,.xls" hidden onChange={e => handleFile(e.target.files[0])} />
        </>
      )}

      {status === 'parsing' && (
        <div style={{ textAlign: 'center', padding: 32, color: '#64748b', fontWeight: 600 }}>
          Lendo planilha...
        </div>
      )}

      {status === 'error' && (
        <div>
          {parseErrors.map((e, i) => (
            <div key={i} className="alert alert-error" style={{ marginBottom: 8 }}>
              <AlertOctagon size={16} /> {e}
            </div>
          ))}
          <button className="btn btn-ghost" style={{ marginTop: 8 }} onClick={reset}>
            Tentar novamente
          </button>
        </div>
      )}

      {status === 'preview' && (
        <div>
          <div className="alert alert-warning" style={{ marginBottom: 12 }}>
            <AlertOctagon size={16} />
            <span>{preview.length} equipamentos encontrados. Confirme para SOMAR as quantidades ao estoque. Uma nova importação do mesmo arquivo somará novamente.</span>
          </div>

          <div className="table-container card" style={{ marginBottom: 12, maxHeight: 240, overflowY: 'auto' }}>
            <table>
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Nome</th>
                  <th>Categoria</th>
                  <th>Adicionar</th>
                  <th>Mín</th>
                </tr>
              </thead>
              <tbody>
                {preview.slice(0, 20).map((row, i) => (
                  <tr key={i}>
                    <td><code style={{ fontSize: 11 }}>{row.codigo}</code></td>
                    <td style={{ maxWidth: 140, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{row.nome}</td>
                    <td>{row.categoria}</td>
                    <td>{row.estoque_atual}</td>
                    <td>{row.estoque_minimo}</td>
                  </tr>
                ))}
                {preview.length > 20 && (
                  <tr><td colSpan={5} style={{ color: '#94a3b8', fontStyle: 'italic', fontSize: 12 }}>
                    +{preview.length - 20} itens não exibidos...
                  </td></tr>
                )}
              </tbody>
            </table>
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            <button className="btn btn-ghost" style={{ flex: 1 }} onClick={reset}>
              <X size={14} /> Cancelar
            </button>
            <button className="btn btn-primary" style={{ flex: 2 }} onClick={handleImport}>
              <Upload size={14} /> Importar {preview.length} itens
            </button>
          </div>
        </div>
      )}

      {status === 'importing' && (
        <div style={{ textAlign: 'center', padding: 32, color: '#64748b', fontWeight: 600 }}>
          Somando quantidades ao estoque no Supabase...
        </div>
      )}

      {status === 'done' && (
        <div>
          {importResult?.error ? (
            <div className="alert alert-error" style={{ marginBottom: 12 }}>
              <AlertOctagon size={16} /> {importResult.error}
            </div>
          ) : (
            <div className="alert alert-success" style={{ marginBottom: 12 }}>
              <CheckCircle2 size={16} /> {preview.length} equipamentos processados: quantidades adicionadas ao estoque!
            </div>
          )}
          <button className="btn btn-ghost" style={{ width: '100%' }} onClick={reset}>
            Importar outra planilha
          </button>
        </div>
      )}
    </div>
  )
}
