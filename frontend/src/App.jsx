import { useState, useEffect, useRef } from 'react'

const API_BASE = 'http://localhost:8000'

const CLASS_INFO = {
  glioma:     { label: 'Glioma',     desc: 'Malignant glial cell tumor', color: '#ff4d6d' },
  meningioma: { label: 'Meningioma', desc: 'Arises from meninges',       color: '#ffd60a' },
  pituitary:  { label: 'Pituitary',  desc: 'Pituitary gland tumor',      color: '#4cc9f0' },
  notumor:    { label: 'No Tumor',   desc: 'Healthy brain scan',          color: '#06d6a0' },
}

function downloadImage(dataUrl, filename) {
  const a = document.createElement('a')
  a.href = dataUrl
  a.download = filename
  a.click()
}

function BrainCanvas() {
  const canvasRef = useRef(null)
  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    let frame = 0, raf
    const W = canvas.width = canvas.offsetWidth
    const H = canvas.height = canvas.offsetHeight
    const nodes = Array.from({ length: 60 }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.4, vy: (Math.random() - 0.5) * 0.4,
      r: Math.random() * 2 + 1,
    }))
    function draw() {
      ctx.clearRect(0, 0, W, H)
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x
          const dy = nodes[i].y - nodes[j].y
          const dist = Math.sqrt(dx * dx + dy * dy)
          if (dist < 120) {
            ctx.beginPath()
            ctx.moveTo(nodes[i].x, nodes[i].y)
            ctx.lineTo(nodes[j].x, nodes[j].y)
            ctx.strokeStyle = `rgba(0,212,255,${(1-dist/120)*0.35})`
            ctx.lineWidth = 0.6
            ctx.stroke()
          }
        }
      }
      nodes.forEach((n, i) => {
        const pulse = Math.sin(frame * 0.03 + i) * 0.5 + 0.5
        ctx.beginPath()
        ctx.arc(n.x, n.y, n.r + pulse, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(0,212,255,${0.4+pulse*0.5})`
        ctx.fill()
        n.x += n.vx; n.y += n.vy
        if (n.x < 0 || n.x > W) n.vx *= -1
        if (n.y < 0 || n.y > H) n.vy *= -1
      })
      frame++
      raf = requestAnimationFrame(draw)
    }
    draw()
    return () => cancelAnimationFrame(raf)
  }, [])
  return <canvas ref={canvasRef} style={{ position:'absolute', inset:0, width:'100%', height:'100%' }} />
}

function Scanlines() {
  return (
    <div style={{
      position:'fixed', inset:0, pointerEvents:'none', zIndex:9999,
      backgroundImage:'repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(0,0,0,0.03) 2px,rgba(0,0,0,0.03) 4px)',
    }} />
  )
}

export default function App() {
  const [phase, setPhase]                 = useState('cover')
  const [selectedClass, setSelectedClass] = useState('glioma')
  const [numImages, setNumImages]         = useState(4)
  const [images, setImages]               = useState([])
  const [loading, setLoading]             = useState(false)
  const [error, setError]                 = useState('')
  const [status, setStatus]               = useState('')
  const [coverOut, setCoverOut]           = useState(false)

  // ── Browser back button support ──
  useEffect(() => {
    // Push a state when entering app
    if (phase === 'app') {
      window.history.pushState({ phase: 'app' }, '')
    }
  }, [phase])

  useEffect(() => {
    function onPopState(e) {
      // Browser back pressed — go to cover
      goHome()
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  function enterApp() {
    setCoverOut(true)
    setTimeout(() => {
      setPhase('app')
    }, 700)
  }

  function goHome() {
    setCoverOut(false)
    setPhase('cover')
    setImages([])
    setError('')
    setStatus('')
  }

  async function handleGenerate() {
    setLoading(true); setError(''); setImages([]); setStatus('Synthesizing neural patterns...')
    try {
      const res = await fetch(`${API_BASE}/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tumor_class: selectedClass, num_images: numImages }),
      })
      if (!res.ok) { const e = await res.json(); throw new Error(e.detail || 'Server error') }
      const data = await res.json()
      setImages(data.images)
      setStatus(`${data.num_images} scans synthesized`)
    } catch (e) {
      setError(`⚠ ${e.message}`)
      setStatus('')
    } finally {
      setLoading(false)
    }
  }

  /* ════ COVER PAGE ════ */
  if (phase === 'cover') {
    return (
      <>
        <Scanlines />
        <div className={`cover ${coverOut ? 'cover-out' : ''}`}>
          <BrainCanvas />
          <div className="cover-content">
            <div className="cover-badge">FINAL YEAR PROJECT — 2026</div>
            <h1 className="cover-title">
              <span className="cover-title-top">NEURO</span>
              <span className="cover-title-bottom">GEN</span>
            </h1>
            <div className="cover-divider">
              <span className="cover-divider-line" />
              <span className="cover-divider-text">WGAN-GP // 256×256 // BRAIN MRI SYNTHESIS</span>
              <span className="cover-divider-line" />
            </div>
            <p className="cover-desc">
              Deep generative model for synthetic brain tumor MRI image synthesis.<br />
              Trained on 4 classes: Glioma · Meningioma · Pituitary · No Tumor
            </p>
            <div className="cover-team">
              <span className="cover-team-label">DEPARTMENT OF COMPUTER SCIENCE</span>
            </div>
            <button className="cover-btn" onClick={enterApp}>
              <span className="cover-btn-text">LAUNCH SYSTEM</span>
              <span className="cover-btn-arrow">→</span>
            </button>
            <div className="cover-stats">
              {[['MODEL','WGAN-GP'],['RESOLUTION','256×256'],['CLASSES','4'],['FRAMEWORK','TensorFlow']].map(([k,v]) => (
                <div className="cover-stat" key={k}>
                  <span className="cover-stat-val">{v}</span>
                  <span className="cover-stat-key">{k}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="corner tl" /><div className="corner tr" />
          <div className="corner bl" /><div className="corner br" />
        </div>
      </>
    )
  }

  /* ════ MAIN APP ════ */
  return (
    <>
      <Scanlines />
      <div className="app-wrapper">
        <header className="app-header">
          <div className="app-header-left">
            <div className="app-logo">
              <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                <circle cx="14" cy="14" r="13" stroke="#00d4ff" strokeWidth="1" strokeOpacity="0.6"/>
                <path d="M7 14 Q10 8 14 14 Q18 20 21 14" stroke="#00d4ff" strokeWidth="1.8" fill="none" strokeLinecap="round"/>
                <circle cx="14" cy="14" r="2.5" fill="#00d4ff"/>
              </svg>
            </div>
            <span className="app-logo-text" onClick={goHome}>NeuroGen</span>
            <span className="app-header-tag">v1.0</span>
          </div>
          <div className="app-header-right">
            <button className="home-btn" onClick={goHome}>← Home</button>
            <span className="app-header-status">
              <span className="status-dot" />
              SYSTEM ONLINE
            </span>
          </div>
        </header>

        <div className="app-body">
          <aside className="left-panel">
            <div className="panel-section">
              <div className="panel-label">SELECT CLASS</div>
              <div className="class-list">
                {Object.entries(CLASS_INFO).map(([key, info]) => (
                  <button
                    key={key}
                    className={`class-item ${selectedClass === key ? 'active' : ''}`}
                    style={{ '--accent-color': info.color }}
                    onClick={() => setSelectedClass(key)}
                  >
                    <span className="class-dot" />
                    <div className="class-item-text">
                      <span className="class-item-name">{info.label}</span>
                      <span className="class-item-desc">{info.desc}</span>
                    </div>
                    {selectedClass === key && <span className="class-check">✓</span>}
                  </button>
                ))}
              </div>
            </div>

            <div className="panel-section">
              <div className="panel-label">IMAGE COUNT — <span style={{color:'#00d4ff'}}>{numImages}</span></div>
              <input
                type="range" min={1} max={16} value={numImages}
                className="slider"
                onChange={e => setNumImages(Number(e.target.value))}
              />
              <div className="slider-marks">
                {[1,4,8,12,16].map(n => <span key={n}>{n}</span>)}
              </div>
            </div>

            <button className="gen-btn" onClick={handleGenerate} disabled={loading}>
              {loading
                ? <><span className="gen-btn-spinner" />SYNTHESIZING...</>
                : <>GENERATE SCANS<span className="gen-btn-arrow">↗</span></>
              }
            </button>

            {(error || status) && (
              <div className={`status-msg ${error ? 'err' : 'ok'}`}>
                {error || status}
              </div>
            )}
          </aside>

          <main className="right-panel">
            {!loading && images.length === 0 && !error && (
              <div className="empty">
                <div className="empty-ring">
                  <svg width="80" height="80" viewBox="0 0 80 80" fill="none">
                    <circle cx="40" cy="40" r="38" stroke="#1e2d45" strokeWidth="1.5"/>
                    <circle cx="40" cy="40" r="28" stroke="#00d4ff" strokeWidth="0.8" strokeOpacity="0.3" strokeDasharray="4 4"/>
                    <path d="M24 40 Q32 28 40 40 Q48 52 56 40" stroke="#00d4ff" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
                    <circle cx="40" cy="40" r="3" fill="#00d4ff" fillOpacity="0.5"/>
                  </svg>
                </div>
                <p className="empty-title">No scans generated</p>
                <p className="empty-sub">Select a class and click Generate</p>
              </div>
            )}

            {(loading || images.length > 0) && (
              <>
                <div className="results-bar">
                  <span className="results-bar-title">
                    {loading ? 'SYNTHESIZING...' : `${CLASS_INFO[selectedClass].label.toUpperCase()} SCANS`}
                  </span>
                  {images.length > 0 && (
                    <span className="results-count">{images.length} IMAGES</span>
                  )}
                </div>
                <div className="grid">
                  {loading
                    ? Array.from({ length: numImages }).map((_, i) => (
                        <div key={i} className="skeleton" style={{ animationDelay:`${i*0.08}s` }} />
                      ))
                    : images.map((src, i) => (
                        <div key={i} className="img-card" style={{ animationDelay:`${i*0.06}s` }}>
                          <img src={src} alt={`${selectedClass} MRI ${i+1}`} />
                          <div className="img-overlay">
                            <span className="img-label">{selectedClass.toUpperCase()} #{String(i+1).padStart(2,'0')}</span>
                            <button className="img-dl" onClick={() => downloadImage(src, `${selectedClass}_${i+1}.png`)}>↓</button>
                          </div>
                        </div>
                      ))
                  }
                </div>
              </>
            )}
          </main>
        </div>
      </div>
    </>
  )
}