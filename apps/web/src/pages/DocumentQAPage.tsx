import { useState, useEffect } from 'react'
import { FileText, Upload, Sparkles, BookOpen, Check } from 'lucide-react'
import { useAuth } from '../lib/auth'
import { useSubjects } from '../hooks/useSubjects'
import { apiUrl } from '../lib/api'

interface DocumentItem {
  id: string
  name: string
  size: string
  subject: string
  uploadedAt: string
  content: string
}

export default function DocumentQAPage() {
  const { authFetch, user } = useAuth()
  const storageKey = `nodue-documents:${user!.id}`
  const { data: subjectsData } = useSubjects()
  const [docs, setDocs] = useState<DocumentItem[]>(() => {
    try { return JSON.parse(localStorage.getItem(storageKey) || '[]') } catch { return [] }
  })
  const [error, setError] = useState('')
  const [sources, setSources] = useState<{ id: string; text: string; score: number }[]>([])
  const [modelUsed, setModelUsed] = useState('')
  useEffect(() => {
    try { localStorage.setItem(storageKey, JSON.stringify(docs.filter(d => d.id.startsWith('doc-')))) }
    catch { setError('Browser storage is full. This document will not survive a reload; remove older documents.') }
  }, [docs, storageKey])
  const [selectedDocId, setSelectedDocId] = useState<string>('')
  const [query, setQuery] = useState('')
  const [answer, setAnswer] = useState<string | null>(null)
  const [answering, setAnswering] = useState(false)
  const [uploadedFile, setUploadedFile] = useState<string | null>(null)

  // Populate docs dynamically from student's enrolled subjects in DB-1
  useEffect(() => {
    if (subjectsData?.subjects && subjectsData.subjects.length > 0) {
      const subjectDocs: DocumentItem[] = subjectsData.subjects.filter(s => s.syllabusText?.trim()).map((s) => ({
        id: `subject-${s.subjectId}`,
        name: `${s.code} - ${s.name} (Official Syllabus)`,
        size: `${Math.max(1, Math.round((s.syllabusText!.length) / 1024))} KB`,
        subject: s.name,
        uploadedAt: 'Enrolled Course',
        content: s.syllabusText!,
      }))

      setDocs((prev) => {
        // Keep any custom user-uploaded files, but replace default templates with real DB subjects
        const userUploaded = prev.filter((d) => d.id.startsWith('doc-'))
        const combined = [...userUploaded, ...subjectDocs]
        if (!selectedDocId && combined.length > 0) {
          setSelectedDocId(combined[0].id)
        }
        return combined
      })
    }
  }, [subjectsData, selectedDocId])

  const activeDoc = docs.find((d) => d.id === selectedDocId) ?? docs[0]

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setError('')
    try {
      if (file.size > 4 * 1024 * 1024) throw new Error('Choose a document smaller than 4 MB.')
      let text: string
      if (/\.(pdf|pptx)$/i.test(file.name)) {
        const bytes = new Uint8Array(await file.arrayBuffer())
        let binary = ''
        for (const byte of bytes) binary += String.fromCharCode(byte)
        const res = await authFetch('/api/rag/extract', { method: 'POST', body: JSON.stringify({ filename: file.name, content: btoa(binary) }) })
        const data = await res.json()
        if (!res.ok) throw new Error(data.error || 'Extraction failed')
        text = data.text
      } else {
        if (!/\.(txt|md|json)$/i.test(file.name)) throw new Error('Choose TXT, MD, JSON, PDF, or PPTX.')
        text = await file.text()
      }
      if (!text.trim() || text.length > 200000) throw new Error('Documents must contain 1–200000 characters of text.')
      const newDoc: DocumentItem = {
        id: `doc-${Date.now()}`,
        name: file.name,
        size: `${Math.round(file.size / 1024)} KB`,
        subject: 'Custom Material',
        uploadedAt: 'Just now',
        content: text || 'Empty document content.',
      }
      setDocs((prev) => [newDoc, ...prev])
      setSelectedDocId(newDoc.id)
      setUploadedFile(file.name)
      setTimeout(() => setUploadedFile(null), 3000)
    } catch (err) { setError(err instanceof Error ? err.message : 'Upload failed') }
  }

  const handleAsk = async () => {
    if (!query.trim() || answering || !activeDoc) return
    setAnswering(true)
    setAnswer(null)
    setError('')
    setSources([])

    try {
      const res = await authFetch(apiUrl('/api/rag/query'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          documentText: activeDoc.content,
          query,
          topK: 3,
        }),
      })

      if (res.ok) {
        const data = await res.json()
        setAnswer(data.answer)
        setSources(data.relevant_chunks || [])
        setModelUsed(data.model_used || '')
      } else {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || 'Document assistant is unavailable. Please retry.')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Document assistant is unavailable.')
    } finally {
      setAnswering(false)
    }
  }

  return (
    <div style={{ padding: '28px 32px', maxWidth: 1150, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 24 }}>
      {error && <p role="alert">{error}</p>}
      <p>Uploaded documents are saved in this browser for your account. Text-based PDF and PPTX files are supported; scanned images require OCR first.</p>
      {/* Header */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
          <span style={{ fontFamily: 'var(--font-data)', fontSize: 10, letterSpacing: '0.15em', color: 'var(--accent)', textTransform: 'uppercase' }}>
            RAG Document Assistant
          </span>
          <span style={{ fontSize: 11, color: 'var(--t2)', background: 'var(--s2)', padding: '2px 8px', borderRadius: 100 }}>
            Answers with source excerpts
          </span>
        </div>
        <h1 style={{ fontSize: 24, fontWeight: 600, color: 'var(--t0)', margin: 0 }}>
          Syllabus & Notes Q&A
        </h1>
        <p style={{ fontSize: 13, color: 'var(--t2)', marginTop: 4 }}>
          Upload lecture slides, syllabus units, or question banks to get instant grounded explanations and exam summaries.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: 24, alignItems: 'start' }}>
        {/* Document Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Upload Box */}
          <label
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '20px 16px',
              background: 'var(--s1)',
              border: '2px dashed var(--b1)',
              borderRadius: 'var(--r)',
              cursor: 'pointer',
              textAlign: 'center',
              transition: 'border-color 150ms',
            }}
          >
            <input type="file" accept=".txt,.md,.json,.pdf,.pptx" onChange={handleFileUpload} style={{ display: 'none' }} />
            <Upload size={20} style={{ color: 'var(--accent)', marginBottom: 8 }} />
            <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--t0)' }}>Upload Notes or Syllabus</span>
            <span style={{ fontSize: 10, color: 'var(--t2)', marginTop: 2 }}>TXT, MD, JSON, PDF, PPTX · up to 4 MB</span>
          </label>

          {uploadedFile && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: 'var(--ok)', background: 'var(--s2)', padding: '6px 10px', borderRadius: 'var(--r)' }}>
              <Check size={12} /> Uploaded: {uploadedFile}
            </div>
          )}

          {/* Document list */}
          {activeDoc?.id.startsWith('doc-') && <button onClick={() => { setDocs(prev => prev.filter(d => d.id !== activeDoc.id)); setSelectedDocId(''); setAnswer(null) }}>Remove selected upload</button>}
          <div style={{ background: 'var(--s1)', border: '1px solid var(--b0)', borderRadius: 'var(--r)', overflow: 'hidden' }}>
            <div style={{ padding: '10px 14px', background: 'var(--s3)', borderBottom: '1px solid var(--b0)', fontSize: 11, fontWeight: 500, color: 'var(--t1)' }}>
              Available Documents ({docs.length})
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {docs.map((doc) => {
                const isSelected = doc.id === selectedDocId
                return (
                  <button
                    key={doc.id}
                    onClick={() => {
                      setSelectedDocId(doc.id)
                      setAnswer(null)
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 10,
                      padding: '12px 14px',
                      background: isSelected ? 'var(--accent-bg2)' : 'transparent',
                      border: 'none',
                      borderBottom: '1px solid var(--b0)',
                      borderLeft: isSelected ? '3px solid var(--accent)' : '3px solid transparent',
                      cursor: 'pointer',
                      textAlign: 'left',
                    }}
                  >
                    <FileText size={16} style={{ color: isSelected ? 'var(--accent)' : 'var(--t2)', flexShrink: 0, marginTop: 2 }} />
                    <div style={{ overflow: 'hidden' }}>
                      <div style={{ fontSize: 12, fontWeight: 500, color: isSelected ? 'var(--accent)' : 'var(--t0)', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>
                        {doc.name}
                      </div>
                      <div style={{ fontSize: 10, color: 'var(--t2)', marginTop: 2 }}>
                        {doc.subject} · {doc.size}
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        {/* Right Q&A Workspace */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Active Document Preview */}
          {activeDoc ? (
            <div style={{ background: 'var(--s1)', border: '1px solid var(--b0)', borderRadius: 'var(--r)', padding: 18 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <BookOpen size={15} style={{ color: 'var(--accent)' }} />
                  <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--t0)' }}>{activeDoc.name}</span>
                </div>
                <span style={{ fontSize: 10, color: 'var(--accent)', fontFamily: 'var(--font-data)' }}>
                  {activeDoc.subject}
                </span>
              </div>
              <div
                style={{
                  maxHeight: 140,
                  overflowY: 'auto',
                  fontSize: 11,
                  lineHeight: 1.6,
                  color: 'var(--t2)',
                  background: 'var(--s2)',
                  padding: '10px 12px',
                  borderRadius: 'var(--r)',
                  fontFamily: 'monospace',
                  whiteSpace: 'pre-wrap',
                }}
              >
                {activeDoc.content}
              </div>
            </div>
          ) : (
            <div style={{ background: 'var(--s1)', border: '1px solid var(--b0)', borderRadius: 'var(--r)', padding: 24, textAlign: 'center', color: 'var(--t2)', fontSize: 13 }}>
              No syllabus text is available yet. Upload a document to get started.
            </div>
          )}

          {/* Question Input */}
          <div style={{ background: 'var(--s1)', border: '1px solid var(--b0)', borderRadius: 'var(--r)', padding: 18 }}>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--t1)', marginBottom: 8 }}>
              Ask anything about this document:
            </label>
            <div style={{ display: 'flex', gap: 10 }}>
              <input
                type="text"
                placeholder="e.g. What is Two-Phase Locking? Or summarize Unit 3 key points"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAsk()}
                style={{
                  flex: 1,
                  background: 'var(--s2)',
                  border: '1px solid var(--b1)',
                  borderRadius: 'var(--r)',
                  padding: '10px 14px',
                  fontSize: 13,
                  color: 'var(--t0)',
                  outline: 'none',
                }}
              />
              <button
                onClick={handleAsk}
                disabled={!query.trim() || answering}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  background: 'var(--accent)',
                  color: '#fff',
                  border: 'none',
                  borderRadius: 'var(--r)',
                  padding: '10px 18px',
                  fontSize: 12,
                  fontWeight: 500,
                  cursor: query.trim() && !answering ? 'pointer' : 'default',
                  opacity: query.trim() && !answering ? 1 : 0.6,
                }}
              >
                <Sparkles size={14} />
                {answering ? 'Extracting…' : 'Ask Document'}
              </button>
            </div>

            {/* Quick Prompts */}
            <div style={{ display: 'flex', gap: 6, marginTop: 12, flexWrap: 'wrap' }}>
              {[
                'Summarize the core concepts',
                'What are the key exam questions?',
                'Explain the difference between Type 1 and Type 2',
                'Explain ACID properties with an example',
              ].map((p) => (
                <button
                  key={p}
                  onClick={() => {
                    setQuery(p)
                  }}
                  style={{
                    fontSize: 10,
                    color: 'var(--t2)',
                    background: 'var(--s2)',
                    border: '1px solid var(--b0)',
                    padding: '4px 10px',
                    borderRadius: 100,
                    cursor: 'pointer',
                  }}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          {/* Answer Card */}
          {answer && (
            <div style={{ background: 'var(--s1)', border: '1px solid var(--b0)', borderLeft: '3px solid var(--accent)', borderRadius: 'var(--r)', padding: 18 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <Sparkles size={14} style={{ color: 'var(--accent)' }} />
                <span style={{ fontFamily: 'var(--font-data)', fontSize: 10, letterSpacing: '0.12em', color: 'var(--accent)', textTransform: 'uppercase' }}>
                  Document Grounded Response
                </span>
              </div>
              <div style={{ fontSize: 13, color: 'var(--t0)', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
                {answer}
              </div>
              <p>{modelUsed.startsWith('extractive/') ? 'Extractive result: answer generation was unavailable; showing source text.' : 'Answer generated from the excerpts below.'}</p>
              {sources.map(source => <details key={source.id}><summary>{source.id} · relevance {source.score.toFixed(2)}</summary><p>{source.text}</p></details>)}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
