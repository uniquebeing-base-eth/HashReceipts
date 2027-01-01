import { useMemo, useRef, useState } from 'react'
import { createPublicClient, decodeEventLog, formatEther, formatUnits, http, isHash, parseAbiItem } from 'viem'
import { base } from 'viem/chains'
import { toPng, toJpeg } from 'html-to-image'
import { jsPDF } from 'jspdf'

const RPC = 'https://mainnet.base.org'
const transferEvent = parseAbiItem('event Transfer(address indexed from, address indexed to, uint256 value)')
const client = createPublicClient({ chain: base, transport: http(RPC) })

const templates = {
  Classic: { bg: '#ffffff', text: '#111827', secondary: '#64748b', accent: '#0052ff', border: '#dbe6f5', radius: 18, style: 'classic' },
  Minimal: { bg: '#f8fafc', text: '#111827', secondary: '#64748b', accent: '#111827', border: '#e2e8f0', radius: 6, style: 'minimal' },
  Luxury: { bg: '#17130f', text: '#f8efe0', secondary: '#c8bca8', accent: '#d4af37', border: '#6f5b2c', radius: 22, style: 'luxury' },
  Modern: { bg: '#eef5ff', text: '#10213f', secondary: '#526887', accent: '#0052ff', border: '#bfd5ff', radius: 28, style: 'modern' },
  Neon: { bg: '#090b18', text: '#f5ffff', secondary: '#91a6b8', accent: '#00f0ff', border: '#00f0ff', radius: 12, style: 'neon' },
  Terminal: { bg: '#07140b', text: '#c9ffd3', secondary: '#65a973', accent: '#39ff88', border: '#20783a', radius: 4, style: 'terminal' },
  Pixel: { bg: '#fff7df', text: '#282433', secondary: '#756f7d', accent: '#ff4f87', border: '#282433', radius: 2, style: 'pixel' },
  Birthday: { bg: '#fff0f6', text: '#3f2a35', secondary: '#816775', accent: '#ed3f82', border: '#f5bdd2', radius: 30, style: 'birthday' },
}

const shortAddress = (value) => value ? `${value.slice(0, 6)}…${value.slice(-4)}` : '—'
const formatDate = (timestamp) => timestamp ? new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(Number(timestamp) * 1000)) : 'Pending'

function Logo({ compact = false }) {
  return <div className="brand">
    <span className="brand-mark" aria-hidden="true">
      <svg viewBox="0 0 48 48"><path d="M12 10h24v28H12z"/><path d="M18 18h12M18 24h12M18 30h8"/><circle cx="34" cy="34" r="8"/><path d="m31 34 2 2 5-5"/></svg>
    </span>
    {!compact && <span>HashReceipts</span>}
  </div>
}

function Icon({ name, size = 18 }) {
  const paths = {
    check: <><path d="m5 12 4 4L19 6"/></>,
    link: <><path d="M10 13a5 5 0 0 0 7.1.1l3-3a5 5 0 0 0-7.1-7.1l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.1-.1l-3 3a5 5 0 0 0 7.1 7.1l1.7-1.7"/></>,
    download: <><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/></>,
    upload: <><path d="M12 16V4"/><path d="m7 9 5-5 5 5"/><path d="M5 20h14"/></>,
  }
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>
}

function Receipt({ receipt, options, logo, previewRef }) {
  const template = templates[options.template]
  const vars = {
    '--receipt-bg': options.background,
    '--receipt-text': options.text,
    '--receipt-secondary': options.secondary,
    '--receipt-accent': options.accent,
    '--receipt-border': options.border,
    '--receipt-radius': `${options.radius}px`,
    '--receipt-font': options.font,
  }
  const amount = receipt?.amount ?? '—'
  const symbol = receipt?.symbol ?? ''
  return <article ref={previewRef} className={`receipt template-${template.style}`} style={vars}>
    <div className="receipt-inner">
      <header className="receipt-header">
        <div className="receipt-brand">
          {logo ? <img src={logo} alt="Custom logo" /> : <span className="mini-mark">H</span>}
          <strong>HashReceipts</strong>
        </div>
        <span className={`status ${receipt?.status === 'Successful' ? 'success' : receipt?.status === 'Failed' ? 'failed' : ''}`}>
          {receipt?.status === 'Successful' && <Icon name="check" size={13}/>}
          {receipt?.status || 'Ready'}
        </span>
      </header>
      <div className="receipt-title">
        <p>{options.title || 'PAYMENT RECEIPT'}</p>
        <h2>{amount} <span>{symbol}</span></h2>
        {receipt && <small>{receipt.status === 'Failed' ? 'This transaction was not successful' : 'Onchain transfer'}</small>}
      </div>
      <div className="receipt-divider" />
      <dl className="receipt-details">
        <div><dt>FROM</dt><dd>{options.senderName || shortAddress(receipt?.from)}{options.senderName && receipt?.from && <small>{shortAddress(receipt.from)}</small>}</dd></div>
        <div><dt>TO</dt><dd>{options.recipientName || shortAddress(receipt?.to)}{options.recipientName && receipt?.to && <small>{shortAddress(receipt.to)}</small>}</dd></div>
        <div><dt>DATE</dt><dd>{receipt ? formatDate(receipt.timestamp) : 'Awaiting transaction'}</dd></div>
        <div><dt>NETWORK</dt><dd><span className="base-dot"/>Base Mainnet</dd></div>
        {options.purpose && <div className="purpose"><dt>PURPOSE</dt><dd>{options.purpose}</dd></div>}
      </dl>
      <div className="receipt-reference">
        <span>TRANSACTION REFERENCE</span>
        <code>{receipt?.hash ? `${receipt.hash.slice(0, 12)}…${receipt.hash.slice(-10)}` : 'Paste a transaction hash to begin'}</code>
        {receipt?.hash && <a href={`https://basescan.org/tx/${receipt.hash}`} target="_blank" rel="noreferrer">View on BaseScan <Icon name="link" size={13}/></a>}
      </div>
      {options.description && <p className="receipt-description">{options.description}</p>}
      <footer>Generated locally with HashReceipts · Not a merchant invoice</footer>
    </div>
  </article>
}

async function resolveTransaction(hash) {
  const tx = await client.getTransaction({ hash })
  if (!tx) throw new Error('Transaction not found.')
  const [receipt, block] = await Promise.all([
    client.getTransactionReceipt({ hash }).catch(() => null),
    tx.blockNumber ? client.getBlock({ blockNumber: tx.blockNumber }) : null,
  ])
  const baseInfo = {
    hash,
    from: tx.from,
    to: tx.to,
    timestamp: block?.timestamp,
    status: receipt ? (receipt.status === 'success' ? 'Successful' : 'Failed') : 'Pending',
  }
  const transferLogs = receipt?.logs?.filter((log) => log.topics[0]?.toLowerCase() === '0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef') || []
  const transfers = []
  for (const log of transferLogs) {
    try {
      const decoded = decodeEventLog({ abi: [transferEvent], data: log.data, topics: log.topics })
      const [symbol, decimals, name] = await Promise.all([
        client.readContract({ address: log.address, abi: [parseAbiItem('function symbol() view returns (string)'),], functionName: 'symbol' }).catch(() => 'TOKEN'),
        client.readContract({ address: log.address, abi: [parseAbiItem('function decimals() view returns (uint8)'),], functionName: 'decimals' }).catch(() => 18),
        client.readContract({ address: log.address, abi: [parseAbiItem('function name() view returns (string)'),], functionName: 'name' }).catch(() => 'Token'),
      ])
      transfers.push({
        from: decoded.args.from, to: decoded.args.to,
        amount: formatUnits(decoded.args.value, decimals), symbol, name,
        tokenAddress: log.address,
      })
    } catch {
      // Ignore malformed or non-standard Transfer logs.
    }
  }
  if (transfers.length) return { ...baseInfo, transfers, transferIndex: 0, ...transfers[0] }
  if (tx.value > 0n) return { ...baseInfo, transfers: [], amount: formatEther(tx.value), symbol: 'ETH', name: 'Ether' }
  throw new Error('No supported ETH or ERC-20 transfer was found in this transaction.')
}

export default function App() {
  const [hash, setHash] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [receipt, setReceipt] = useState(null)
  const [options, setOptions] = useState({ ...templates.Modern, template: 'Modern', title: 'PAYMENT RECEIPT', font: 'Inter, Arial, sans-serif', senderName: '', recipientName: '', purpose: '', description: '' })
  const [logo, setLogo] = useState('')
  const [exportFormat, setExportFormat] = useState('PNG')
  const previewRef = useRef(null)
  const fileRef = useRef(null)

  const updateOption = (key, value) => setOptions((current) => ({ ...current, [key]: value }))
  const selectTemplate = (name) => setOptions((current) => ({ ...current, ...templates[name], template: name }))

  const generate = async (event) => {
    event.preventEvent?.()
    event.preventDefault()
    setError('')
    if (!isHash(hash.trim())) return setError('Enter a valid 0x-prefixed 32-byte transaction hash.')
    setLoading(true)
    try {
      setReceipt(await resolveTransaction(hash.trim()))
    } catch (e) {
      setReceipt(null)
      setError(e.message.includes('No supported') ? e.message : 'We could not find this transaction on Base Mainnet. Check the hash and try again.')
    } finally {
      setLoading(false)
    }
  }

  const selectTransfer = (index) => {
    const transfer = receipt.transfers[index]
    setReceipt((current) => ({ ...current, transferIndex: index, ...transfer }))
  }

  const uploadLogo = (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (file.size > 2 * 1024 * 1024) return setError('Please choose an image smaller than 2 MB.')
    const reader = new FileReader()
    reader.onload = () => setLogo(String(reader.result))
    reader.readAsDataURL(file)
  }

  const download = async () => {
    if (!previewRef.current) return
    setError('')
    try {
      if (exportFormat === 'PDF') {
        const dataUrl = await toPng(previewRef.current, { pixelRatio: 3, cacheBust: true })
        const pdf = new jsPDF({ orientation: 'portrait', unit: 'px', format: [previewRef.current.offsetWidth, previewRef.current.offsetHeight] })
        pdf.addImage(dataUrl, 'PNG', 0, 0, previewRef.current.offsetWidth, previewRef.current.offsetHeight)
        pdf.save('hashreceipt.pdf')
      } else {
        const exporter = exportFormat === 'JPG' ? toJpeg : toPng
        const dataUrl = await exporter(previewRef.current, { pixelRatio: 3, cacheBust: true, quality: .95 })
        const link = document.createElement('a')
        link.download = `hashreceipt.${exportFormat.toLowerCase()}`
        link.href = dataUrl
        link.click()
      }
    } catch {
      setError('The download could not be created. Please try again.')
    }
  }

  const previewMessage = useMemo(() => receipt ? `${receipt.amount} ${receipt.symbol} · ${receipt.status}` : 'Your receipt preview', [receipt])

  return (
    <main>
      <nav>
        <Logo />
        <span className="network-pill"><i/>Base Mainnet</span>
      </nav>

      <section className="hero">
        <div className="eyebrow">ONCHAIN RECEIPTS, BEAUTIFULLY SIMPLE</div>
        <h1>Turn any Base transaction<br/>into a <em>beautiful receipt.</em></h1>
        <p>Paste a transaction hash, customize your receipt and download it in seconds.<br/>No wallet or account required.</p>
        <form className="hash-form" onSubmit={generate}>
          <label htmlFor="txhash">Base transaction hash</label>
          <div className="input-wrap">
            <span>0x</span>
            <input id="txhash" value={hash} onChange={(e) => setHash(e.target.value)} placeholder="Paste your Base transaction hash…" spellCheck="false" />
            <button type="submit" disabled={loading}>{loading ? <span className="spinner"/> : 'Generate receipt'} {!loading && <b>→</b>}</button>
          </div>
          {error && <div className="error" role="alert">{error}</div>}
        </form>
        <div className="trust-row"><span><Icon name="check" size={14}/> Blockchain verified</span><span><Icon name="check" size={14}/> Generated locally</span><span><Icon name="check" size={14}/> Nothing uploaded</span></div>
      </section>

      <section className={`workspace ${receipt ? 'has-receipt' : ''}`}>
        <div className="preview-column">
          <div className="section-heading">
            <div><span className="step">01</span><h2>Receipt preview</h2></div>
            <span>{previewMessage}</span>
          </div>
          <div className="preview-canvas">
            <Receipt receipt={receipt} options={options} logo={logo} previewRef={previewRef}/>
          </div>
          {receipt?.transfers?.length > 1 && <div className="transfer-picker">
            <label>Multiple transfers found — choose one</label>
            <select value={receipt.transferIndex} onChange={(e) => selectTransfer(Number(e.target.value))}>
              {receipt.transfers.map((transfer, index) => <option key={index} value={index}>{transfer.amount} {transfer.symbol} · {shortAddress(transfer.from)} → {shortAddress(transfer.to)}</option>)}
            </select>
          </div>}
        </div>

        <aside className="customizer">
          <div className="section-heading">
            <div><span className="step">02</span><h2>Make it yours</h2></div>
            <span>Live preview</span>
          </div>
          <div className="control-section">
            <h3>Template</h3>
            <div className="template-grid">
              {Object.keys(templates).map((name) => <button key={name} onClick={() => selectTemplate(name)} className={options.template === name ? 'active' : ''}>
                <i style={{ background: templates[name].bg, borderColor: templates[name].accent }} /><span>{name}</span>
              </button>)}
            </div>
          </div>
          <div className="control-section">
            <h3>Receipt details</h3>
            <label>Title<input value={options.title} onChange={(e) => updateOption('title', e.target.value)} /></label>
            <label>Payment purpose<input value={options.purpose} onChange={(e) => updateOption('purpose', e.target.value)} placeholder="Optional" /></label>
            <div className="field-row">
              <label>Sender name<input value={options.senderName} onChange={(e) => updateOption('senderName', e.target.value)} placeholder="Optional" /></label>
              <label>Recipient name<input value={options.recipientName} onChange={(e) => updateOption('recipientName', e.target.value)} placeholder="Optional" /></label>
            </div>
            <label>Description<textarea value={options.description} onChange={(e) => updateOption('description', e.target.value)} placeholder="Optional note" rows="2" /></label>
          </div>
          <div className="control-section">
            <h3>Typography &amp; layout</h3>
            <label>Font family<select value={options.font} onChange={(e) => updateOption('font', e.target.value)}>
              <option value="Inter, Arial, sans-serif">Modern Sans</option>
              <option value="Georgia, serif">Classic Serif</option>
              <option value="'Courier New', monospace">Monospace</option>
              <option value="'Trebuchet MS', sans-serif">Friendly Display</option>
            </select></label>
            <label>Corner radius<input type="range" min="0" max="36" value={options.radius} onChange={(e) => updateOption('radius', Number(e.target.value))}/></label>
          </div>
          <div className="control-section">
            <h3>Colours</h3>
            <div className="color-grid">
              {[['background','Background'],['text','Text'],['secondary','Secondary'],['accent','Accent'],['border','Border']].map(([key, label]) => <label key={key}><span>{label}</span><input type="color" value={options[key]} onChange={(e) => updateOption(key, e.target.value)} /></label>)}
            </div>
          </div>
          <div className="control-section">
            <h3>Personal branding</h3>
            <button className="upload-button" onClick={() => fileRef.current?.click()}><Icon name="upload"/>Upload a logo <small>Local only · max 2 MB</small></button>
            <input ref={fileRef} type="file" accept="image/*" onChange={uploadLogo} hidden />
            {logo && <button className="remove-logo" onClick={() => setLogo('')}>Remove uploaded logo</button>}
          </div>
          <div className="download-section">
            <label>Download format<select value={exportFormat} onChange={(e) => setExportFormat(e.target.value)}><option>PNG</option><option>JPG</option><option>PDF</option></select></label>
            <button className="download-button" onClick={download} disabled={!receipt}><Icon name="download"/>Download {exportFormat}</button>
            <p>High quality · Exported in your browser</p>
          </div>
        </aside>
      </section>

      <footer className="page-footer">
        <Logo />
        <p>Receipts, not invoices. HashReceipts never stores your data.</p>
        <span>Built for Base</span>
      </footer>
    </main>
  )
}
