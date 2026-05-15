import React, { useState, useEffect, useRef } from 'react';
import QRCode from 'qrcode';

const styles = `
@import url('https://fonts.googleapis.com/css2?family=DM+Mono:ital,wght@0,300;0,400;0,500;1,300;1,400;1,500&family=Syne:wght@400..800&display=swap');

:root {
  --bg-color: #0a0a0f;
  --card-bg: #13101f;
  --border-color: #2e2548;
  --primary-accent: #a78fff;
  --button-color: #7c4dff;
  --title-gradient: linear-gradient(135deg, #a78fff, #ff6eb4, #ffaa5c);
  --text-muted: #7a6f9a;
  --text-main: #ffffff;
}

body.light-mode {
  --bg-color: #f5f3ff;
  --card-bg: #ffffff;
  --border-color: #e0dced;
  --primary-accent: #8b5cf6;
  --button-color: #7c4dff;
  --title-gradient: linear-gradient(135deg, #7c4dff, #ff6eb4, #ffaa5c);
  --text-muted: #6b7280;
  --text-main: #1a0a3d;
}

body.light-mode::before {
  background-image: 
    linear-gradient(to right, #00000006 1px, transparent 1px),
    linear-gradient(to bottom, #00000006 1px, transparent 1px);
}

* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  background-color: var(--bg-color);
  color: var(--text-main);
  font-family: 'DM Mono', monospace;
  min-height: 100vh;
  overflow-x: hidden;
  position: relative;
  transition: background-color 0.4s ease, color 0.4s ease;
}

body::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-image: 
    linear-gradient(to right, #ffffff06 1px, transparent 1px),
    linear-gradient(to bottom, #ffffff06 1px, transparent 1px);
  background-size: 40px 40px;
  z-index: -2;
  pointer-events: none;
}

.aura {
  position: absolute;
  top: -20vh;
  left: 50%;
  transform: translateX(-50%);
  width: 60vw;
  height: 60vw;
  background: radial-gradient(circle, rgba(167, 143, 255, 0.15) 0%, rgba(10, 10, 15, 0) 70%);
  border-radius: 50%;
  z-index: -1;
  pointer-events: none;
  filter: blur(40px);
}

.container {
  max-width: 800px;
  margin: 0 auto;
  padding: 60px 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
}

/* Theme Toggle */
.theme-toggle {
  position: absolute;
  top: 20px;
  right: 20px;
  background: var(--card-bg);
  border: 1px solid var(--border-color);
  color: var(--text-main);
  border-radius: 50%;
  width: 44px;
  height: 44px;
  display: flex;
  justify-content: center;
  align-items: center;
  cursor: pointer;
  font-size: 1.2rem;
  transition: all 0.3s ease;
  z-index: 10;
}
.theme-toggle:hover {
  transform: rotate(15deg) scale(1.1);
  border-color: var(--primary-accent);
}

/* Badge */
.badge {
  display: flex;
  align-items: center;
  gap: 10px;
  background-color: var(--card-bg);
  border: 1px solid var(--border-color);
  padding: 8px 16px;
  border-radius: 20px;
  font-size: 14px;
  color: var(--primary-accent);
  margin-bottom: 30px;
  margin-top: 20px;
}
.dot {
  width: 8px;
  height: 8px;
  background-color: var(--primary-accent);
  border-radius: 50%;
  box-shadow: 0 0 10px var(--primary-accent);
  animation: pulse 2s infinite;
}
@keyframes pulse {
  0% { opacity: 1; box-shadow: 0 0 10px var(--primary-accent); }
  50% { opacity: 0.4; box-shadow: 0 0 2px var(--primary-accent); }
  100% { opacity: 1; box-shadow: 0 0 10px var(--primary-accent); }
}

/* Typography */
.hero-title {
  font-family: 'Syne', sans-serif;
  font-weight: 800;
  font-size: 4rem;
  letter-spacing: -0.03em;
  text-align: center;
  margin-bottom: 16px;
  background: var(--title-gradient);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}
.hero-subtitle {
  color: var(--text-muted);
  font-size: 1.2rem;
  text-align: center;
  margin-bottom: 48px;
}

/* Stats Bar */
.stats-bar {
  display: flex;
  gap: 16px;
  width: 100%;
  margin-bottom: 40px;
  justify-content: center;
  flex-wrap: wrap;
}
.stat-card {
  background-color: var(--card-bg);
  border: 1px solid var(--border-color);
  border-radius: 14px;
  padding: 16px;
  flex: 1;
  min-width: 120px;
  text-align: center;
  display: flex;
  flex-direction: column;
  gap: 6px;
  transition: transform 0.2s ease, border-color 0.2s ease;
}
.stat-card:hover {
  transform: translateY(-2px);
  border-color: var(--primary-accent);
}
.stat-value {
  font-family: 'Syne', sans-serif;
  font-weight: 800;
  font-size: 1.8rem;
  color: var(--text-main);
}
.stat-label {
  color: var(--text-muted);
  font-size: 0.8rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

/* Tabs */
.tabs {
  display: flex;
  gap: 12px;
  margin-bottom: 24px;
  background: var(--card-bg);
  padding: 6px;
  border-radius: 30px;
  border: 1px solid var(--border-color);
}
.tab {
  padding: 8px 24px;
  border-radius: 24px;
  border: none;
  background: transparent;
  color: var(--text-muted);
  font-family: 'Syne', sans-serif;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}
.tab.active {
  background: var(--primary-accent);
  color: #fff;
  box-shadow: 0 0 10px rgba(167, 143, 255, 0.3);
}

/* Inputs */
.input-wrapper { width: 100%; position: relative; margin-bottom: 16px; }
.input-container {
  display: flex;
  align-items: center;
  background-color: var(--card-bg);
  border: 1px solid var(--border-color);
  border-radius: 50px;
  padding: 8px 8px 8px 24px;
  transition: border-color 0.3s ease, box-shadow 0.3s ease;
}
.input-container:focus-within {
  border-color: var(--button-color);
  box-shadow: 0 0 20px rgba(124, 77, 255, 0.2);
}
.url-input {
  flex: 1;
  background: transparent;
  border: none;
  color: var(--text-main);
  font-family: 'DM Mono', monospace;
  font-size: 1.1rem;
  outline: none;
}
.url-input::placeholder { color: var(--text-muted); }

.bulk-textarea {
  width: 100%;
  background-color: var(--card-bg);
  border: 1px solid var(--border-color);
  border-radius: 16px;
  padding: 16px;
  color: var(--text-main);
  font-family: 'DM Mono', monospace;
  font-size: 1rem;
  min-height: 120px;
  resize: vertical;
  outline: none;
  transition: border-color 0.3s ease;
}
.bulk-textarea:focus { border-color: var(--button-color); }

.shorten-btn {
  background: linear-gradient(135deg, var(--button-color), var(--primary-accent));
  color: white;
  border: none;
  border-radius: 40px;
  padding: 14px 28px;
  font-family: 'Syne', sans-serif;
  font-weight: 800;
  font-size: 1.1rem;
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  min-width: 140px;
  display: flex;
  justify-content: center;
  align-items: center;
}
.shorten-btn:hover:not(:disabled) {
  transform: scale(1.03);
  box-shadow: 0 0 15px rgba(167, 143, 255, 0.4);
}
.shorten-btn:active:not(:disabled) { transform: scale(0.97); }
.shorten-btn:disabled { opacity: 0.7; cursor: not-allowed; }

.bulk-submit-btn { width: 100%; margin-top: 12px; border-radius: 16px; }

/* Link Preview Card */
.preview-card {
  display: flex;
  align-items: center;
  gap: 16px;
  background-color: var(--card-bg);
  border: 1px solid var(--border-color);
  border-radius: 12px;
  padding: 12px 16px;
  margin-top: -8px;
  margin-bottom: 16px;
  animation: fadeIn 0.3s ease;
}
.preview-favicon { width: 32px; height: 32px; border-radius: 4px; }
.preview-info { display: flex; flex-direction: column; overflow: hidden; }
.preview-title { font-family: 'Syne', sans-serif; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.preview-domain { color: var(--text-muted); font-size: 0.85rem; }

/* Options Panel */
.options-toggle {
  background: none;
  border: none;
  color: var(--text-muted);
  cursor: pointer;
  font-family: 'DM Mono', monospace;
  font-size: 0.9rem;
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 16px;
  transition: color 0.2s;
}
.options-toggle:hover { color: var(--primary-accent); }

.options-panel {
  background-color: var(--card-bg);
  border: 1px solid var(--border-color);
  border-radius: 16px;
  padding: 20px;
  margin-bottom: 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  animation: slideIn 0.3s ease forwards;
  width: 100%;
}
.option-row { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
.option-label { min-width: 140px; color: var(--text-main); font-size: 0.95rem; }
.option-input-group { display: flex; flex: 1; align-items: center; border: 1px solid var(--border-color); border-radius: 8px; overflow: hidden; background: #00000020; }
.option-prefix { padding: 8px 12px; background: #00000040; color: var(--text-muted); font-size: 0.9rem; }
.option-input { flex: 1; background: transparent; border: none; padding: 8px 12px; color: var(--text-main); font-family: inherit; outline: none; }
.option-select { flex: 1; background: transparent; border: 1px solid var(--border-color); border-radius: 8px; padding: 8px 12px; color: var(--text-main); font-family: inherit; outline: none; }
.option-select option { background: var(--card-bg); color: var(--text-main); }

/* Result Card */
.result-card {
  width: 100%;
  background-color: var(--card-bg);
  border: 1px solid var(--primary-accent);
  border-radius: 16px;
  padding: 24px;
  margin-top: 16px;
  animation: slideIn 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
  box-shadow: 0 10px 30px rgba(124, 77, 255, 0.1);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
}
.result-inner {
  width: 100%;
  background-color: #00000040;
  border: 1px solid var(--border-color);
  border-radius: 12px;
  padding: 16px 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}
.result-url { color: var(--primary-accent); font-size: 1.2rem; text-decoration: none; word-break: break-all; }
.result-actions { display: flex; gap: 8px; }

.action-btn {
  background-color: var(--card-bg);
  border: 1px solid var(--border-color);
  color: var(--text-main);
  padding: 8px 16px;
  border-radius: 8px;
  cursor: pointer;
  font-family: 'DM Mono', monospace;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  gap: 6px;
}
.action-btn:hover { border-color: var(--primary-accent); color: var(--primary-accent); }
.action-btn.success { border-color: #00e676; color: #00e676; }

.qr-container {
  background: white;
  padding: 12px;
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}
.qr-container img { width: 160px; height: 160px; }
.dl-qr-btn {
  background: #f0f0f0; border: none; color: #111; padding: 6px 12px; border-radius: 6px; font-size: 0.85rem; cursor: pointer; font-family: inherit; font-weight: 600;
}
.dl-qr-btn:hover { background: #e0e0e0; }

/* History Section */
.history-section { width: 100%; margin-top: 60px; }
.history-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
.history-title { font-family: 'Syne', sans-serif; font-weight: 800; font-size: 1.5rem; color: var(--text-main); }
.history-list { display: flex; flex-direction: column; gap: 12px; }
.history-item {
  background-color: var(--card-bg);
  border: 1px solid var(--border-color);
  border-radius: 12px;
  padding: 16px 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  transition: border-color 0.2s ease;
}
.history-item:hover { border-color: #4a4066; }
.history-item.expired { opacity: 0.6; }
.history-item.expired .history-short { text-decoration: line-through; color: var(--text-muted); }

.history-links { display: flex; flex-direction: column; gap: 6px; overflow: hidden; padding-right: 20px; flex: 1; }
.history-short-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.history-short { color: var(--primary-accent); text-decoration: none; font-weight: 500; }
.history-original { color: var(--text-muted); font-size: 0.9rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.history-copy { background: none; border: none; color: var(--text-muted); cursor: pointer; font-size: 1.2rem; padding: 4px; transition: color 0.2s ease; }
.history-copy:hover { color: var(--primary-accent); }

.badge-pill {
  background: rgba(124, 77, 255, 0.2);
  color: var(--primary-accent);
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 0.75rem;
  display: flex;
  align-items: center;
  gap: 4px;
}
.badge-pill.red { background: rgba(255, 75, 75, 0.2); color: #ff4b4b; }

/* Bulk Table */
.bulk-table-container { width: 100%; overflow-x: auto; margin-top: 16px; background: var(--card-bg); border: 1px solid var(--border-color); border-radius: 16px; }
.bulk-table { width: 100%; border-collapse: collapse; text-align: left; }
.bulk-table th, .bulk-table td { padding: 12px 16px; border-bottom: 1px solid var(--border-color); font-size: 0.95rem; }
.bulk-table th { font-family: 'Syne', sans-serif; color: var(--text-muted); font-weight: 600; }
.bulk-table tr:last-child td { border-bottom: none; }
.bulk-original-col { max-width: 200px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

/* Toasts */
.toast-container { position: fixed; bottom: 20px; right: 20px; display: flex; flex-direction: column; gap: 10px; z-index: 1000; }
.toast {
  background-color: var(--card-bg);
  border-left: 4px solid var(--primary-accent);
  color: var(--text-main);
  padding: 16px 20px;
  border-radius: 8px;
  box-shadow: 0 5px 15px rgba(0,0,0,0.3);
  display: flex;
  align-items: center;
  gap: 12px;
  animation: slideInRight 0.3s ease forwards;
  min-width: 250px;
}
.toast.success { border-left-color: #00e676; }
.toast.error { border-left-color: #ff4b4b; }
.toast.info { border-left-color: var(--button-color); }

@keyframes slideIn { from { transform: translateY(-8px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
@keyframes slideInRight { from { transform: translateX(100%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
@keyframes slideOutRight { from { transform: translateX(0); opacity: 1; } to { transform: translateX(100%); opacity: 0; } }

.loading-dots:after { content: ' .'; animation: dots 1.5s steps(4, end) infinite; }
@keyframes dots { 0%, 20% { color: rgba(0,0,0,0); text-shadow: .25em 0 0 rgba(0,0,0,0), .5em 0 0 rgba(0,0,0,0); } 40% { color: white; text-shadow: .25em 0 0 rgba(0,0,0,0), .5em 0 0 rgba(0,0,0,0); } 60% { text-shadow: .25em 0 0 white, .5em 0 0 rgba(0,0,0,0); } 80%, 100% { text-shadow: .25em 0 0 white, .5em 0 0 white; } }

@media (max-width: 600px) {
  .hero-title { font-size: 2.5rem; }
  .input-container { flex-direction: column; padding: 6px; border-radius: 24px; }
  .url-input { width: 100%; padding: 16px; text-align: center; }
  .shorten-btn { width: 100%; border-radius: 20px; }
  .result-inner { flex-direction: column; text-align: center; }
}
`;

function App() {
  const [url, setUrl] = useState('');
  const [mode, setMode] = useState('single'); // 'single' | 'bulk'
  const [bulkUrls, setBulkUrls] = useState('');
  
  const [showOptions, setShowOptions] = useState(false);
  const [alias, setAlias] = useState('');
  const [expiresIn, setExpiresIn] = useState('0'); // 0 = never, seconds
  const [password, setPassword] = useState('');
  
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState(null); // { original, short, id, qrCode, ... }
  const [bulkResults, setBulkResults] = useState([]);
  
  const [history, setHistory] = useState([]);
  const [clicks, setClicks] = useState({}); // { id: count }
  
  const [preview, setPreview] = useState(null); // { title, domain, favicon }
  const [toasts, setToasts] = useState([]);
  
  const [isLightMode, setIsLightMode] = useState(() => {
    return localStorage.getItem('theme') === 'light';
  });

  const previewTimeout = useRef(null);

  // Initialize Styles & Theme
  useEffect(() => {
    const styleSheet = document.createElement("style");
    styleSheet.type = "text/css";
    styleSheet.innerText = styles;
    document.head.appendChild(styleSheet);
    return () => document.head.removeChild(styleSheet);
  }, []);

  useEffect(() => {
    if (isLightMode) {
      document.body.classList.add('light-mode');
      localStorage.setItem('theme', 'light');
    } else {
      document.body.classList.remove('light-mode');
      localStorage.setItem('theme', 'dark');
    }
  }, [isLightMode]);

  // Toast System
  const addToast = (message, type = 'info') => {
    const id = Date.now();
    setToasts(prev => {
      const newToasts = [...prev, { id, message, type }];
      if (newToasts.length > 3) newToasts.shift();
      return newToasts;
    });
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3000);
  };

  const validateUrl = (string) => {
    try {
      const parsed = new URL(string);
      return parsed.protocol === "http:" || parsed.protocol === "https:";
    } catch (_) {
      return false;
    }
  };

  // Link Preview Fetcher
  const handleUrlChange = (val) => {
    setUrl(val);
    setPreview(null);
    if (previewTimeout.current) clearTimeout(previewTimeout.current);
    
    if (validateUrl(val)) {
      previewTimeout.current = setTimeout(async () => {
        try {
          const res = await fetch(`http://localhost:3000/preview?url=${encodeURIComponent(val)}`);
          if (res.ok) {
            const data = await res.json();
            setPreview(data);
          }
        } catch (e) {
          // silently fail
        }
      }, 500);
    }
  };

  // Generate QR
  const generateQR = async (text) => {
    try {
      return await QRCode.toDataURL(text, { width: 160, margin: 1, color: { dark: '#000000', light: '#ffffff' } });
    } catch (err) {
      console.error(err);
      return null;
    }
  };

  const registerClick = (id) => {
    setClicks(prev => ({ ...prev, [id]: (prev[id] || 0) + 1 }));
  };

  const handleShorten = async (targetUrl = url, isBulk = false) => {
    if (!targetUrl) {
      if (!isBulk) addToast('Please enter a URL', 'error');
      return null;
    }
    if (!validateUrl(targetUrl)) {
      if (!isBulk) addToast('Invalid URL', 'error');
      return null;
    }

    const payload = { url: targetUrl };
    if (!isBulk) {
      if (alias) payload.alias = alias;
      if (expiresIn !== '0') payload.expires_in = parseInt(expiresIn, 10);
      if (password) payload.password = password;
    }

    try {
      const response = await fetch('http://localhost:3000/shorten', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        if (response.status === 409) {
          throw new Error('Alias already taken');
        }
        throw new Error('Failed to shorten URL');
      }

      const data = await response.json();
      const shortUrl = `http://localhost:3000/redirect/${data.short_url}`;
      const qrCode = await generateQR(shortUrl);
      
      const newResult = {
        original: targetUrl,
        short: shortUrl,
        id: data.short_url,
        qrCode,
        timestamp: Date.now(),
        expiresAt: payload.expires_in ? Date.now() + payload.expires_in * 1000 : null,
        isPasswordProtected: !!payload.password
      };
      
      return newResult;
      
    } catch (err) {
      if (!isBulk) addToast(err.message, 'error');
      return null;
    }
  };

  const submitSingle = async () => {
    setIsLoading(true);
    setResult(null);
    const res = await handleShorten(url, false);
    setIsLoading(false);
    
    if (res) {
      setResult(res);
      addToast('URL shortened successfully!', 'success');
      setHistory(prev => [res, ...prev].slice(0, 8));
      setUrl('');
      setPreview(null);
    }
  };

  const submitBulk = async () => {
    const urls = bulkUrls.split('\n').map(u => u.trim()).filter(Boolean);
    if (urls.length === 0) {
      addToast('Please enter at least one URL', 'error');
      return;
    }
    if (urls.length > 10) {
      addToast('Maximum 10 URLs allowed in bulk mode', 'error');
      return;
    }

    setIsLoading(true);
    const promises = urls.map(u => handleShorten(u, true));
    const results = await Promise.all(promises);
    setIsLoading(false);

    const validResults = results.filter(Boolean);
    if (validResults.length > 0) {
      setBulkResults(validResults);
      addToast(`Successfully shortened ${validResults.length} URLs`, 'success');
      setHistory(prev => [...validResults.reverse(), ...prev].slice(0, 8));
    }
  };

  const copyToClipboard = async (text, id, skipClick = false) => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const textArea = document.createElement("textarea");
        textArea.value = text;
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
      }
      addToast('Copied to clipboard!', 'success');
      if (id && !skipClick) registerClick(id);
    } catch (err) {
      addToast('Failed to copy', 'error');
    }
  };

  const shareUrl = async (shortUrl) => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'SnapURL',
          text: `Check this out: ${shortUrl} — shortened with SnapURL`,
          url: shortUrl
        });
      } catch (e) {
        // user cancelled or error
      }
    } else {
      copyToClipboard(shortUrl);
    }
  };

  const downloadQR = (dataUrl, filename) => {
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Calculate Stats
  const linksMade = history.length;
  const charsSaved = history.reduce((acc, curr) => acc + Math.max(0, curr.original.length - curr.short.length), 0);
  const avgSaved = linksMade > 0 ? Math.round(charsSaved / linksMade) : 0;
  const totalClicks = Object.values(clicks).reduce((a, b) => a + b, 0);

  return (
    <>
      <button className="theme-toggle" onClick={() => setIsLightMode(!isLightMode)}>
        {isLightMode ? '🌙' : '☀️'}
      </button>

      <div className="aura"></div>
      
      <div className="container">
        <div className="badge">
          <div className="dot"></div>
          SnapURL — Link Shortener
        </div>

        <h1 className="hero-title">Short links. Big impact.</h1>
        <p className="hero-subtitle">Transform your long, messy URLs into clean, tracking-ready links.</p>

        <div className="stats-bar">
          <div className="stat-card">
            <span className="stat-value">{linksMade}</span>
            <span className="stat-label">Links Made</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">{charsSaved}</span>
            <span className="stat-label">Chars Saved</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">{avgSaved}</span>
            <span className="stat-label">Avg Saved</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">{totalClicks}</span>
            <span className="stat-label">Total Clicks</span>
          </div>
        </div>

        <div className="tabs">
          <button className={`tab ${mode === 'single' ? 'active' : ''}`} onClick={() => setMode('single')}>Single</button>
          <button className={`tab ${mode === 'bulk' ? 'active' : ''}`} onClick={() => setMode('bulk')}>Bulk</button>
        </div>

        {mode === 'single' && (
          <div style={{ width: '100%' }}>
            <div className="input-wrapper">
              <div className="input-container">
                <input
                  type="text"
                  className="url-input"
                  placeholder="Paste your long URL here..."
                  value={url}
                  onChange={(e) => handleUrlChange(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && submitSingle()}
                />
                <button 
                  className="shorten-btn" 
                  onClick={submitSingle}
                  disabled={isLoading}
                >
                  {isLoading ? <span className="loading-dots">Shortening</span> : 'Shorten ⚡'}
                </button>
              </div>
            </div>

            {preview && (
              <div className="preview-card">
                <img src={preview.favicon} alt="favicon" className="preview-favicon" onError={(e) => e.target.style.display='none'} />
                <div className="preview-info">
                  <span className="preview-title">{preview.title}</span>
                  <span className="preview-domain">{preview.domain}</span>
                </div>
              </div>
            )}

            <button className="options-toggle" onClick={() => setShowOptions(!showOptions)}>
              ⚙ {showOptions ? 'Hide Options' : 'Options'}
            </button>

            {showOptions && (
              <div className="options-panel">
                <div className="option-row">
                  <span className="option-label">Custom Alias</span>
                  <div className="option-input-group">
                    <span className="option-prefix">localhost:3000/redirect/</span>
                    <input type="text" className="option-input" placeholder="my-link" value={alias} onChange={e => setAlias(e.target.value)} />
                  </div>
                </div>
                <div className="option-row">
                  <span className="option-label">Expiry</span>
                  <select className="option-select" value={expiresIn} onChange={e => setExpiresIn(e.target.value)}>
                    <option value="0">Never</option>
                    <option value="3600">1 Hour</option>
                    <option value="86400">24 Hours</option>
                    <option value="604800">7 Days</option>
                    <option value="2592000">30 Days</option>
                  </select>
                </div>
                <div className="option-row">
                  <span className="option-label">Password</span>
                  <div className="option-input-group">
                    <span className="option-prefix">🔒</span>
                    <input type="password" className="option-input" placeholder="Optional password" value={password} onChange={e => setPassword(e.target.value)} />
                  </div>
                </div>
              </div>
            )}

            {result && (
              <div className="result-card">
                <div className="result-inner">
                  <a href={result.short} target="_blank" rel="noopener noreferrer" className="result-url" onClick={() => registerClick(result.id)}>
                    {result.short}
                  </a>
                  <div className="result-actions">
                    <button className="action-btn" onClick={() => copyToClipboard(result.short, result.id)}>
                      Copy
                    </button>
                    <button className="action-btn" onClick={() => shareUrl(result.short)}>
                      Share
                    </button>
                  </div>
                </div>
                {result.qrCode && (
                  <div className="qr-container">
                    <img src={result.qrCode} alt="QR Code" />
                    <button className="dl-qr-btn" onClick={() => downloadQR(result.qrCode, `snapurl-${result.id}.png`)}>
                      Download QR
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {mode === 'bulk' && (
          <div style={{ width: '100%' }}>
            <textarea 
              className="bulk-textarea" 
              placeholder="Paste up to 10 URLs here, one per line..."
              value={bulkUrls}
              onChange={e => setBulkUrls(e.target.value)}
            />
            <button 
              className="shorten-btn bulk-submit-btn" 
              onClick={submitBulk}
              disabled={isLoading}
            >
              {isLoading ? <span className="loading-dots">Processing</span> : 'Shorten All ⚡'}
            </button>

            {bulkResults.length > 0 && (
              <div className="bulk-table-container">
                <table className="bulk-table">
                  <thead>
                    <tr>
                      <th>Original URL</th>
                      <th>Short URL</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bulkResults.map((res, i) => (
                      <tr key={res.id + i}>
                        <td className="bulk-original-col" title={res.original}>{res.original}</td>
                        <td><a href={res.short} target="_blank" rel="noopener noreferrer" style={{color:'var(--primary-accent)',textDecoration:'none'}} onClick={() => registerClick(res.id)}>{res.short}</a></td>
                        <td>
                          <button className="action-btn" style={{padding:'4px 8px', fontSize:'0.85rem'}} onClick={() => copyToClipboard(res.short, res.id)}>Copy</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div style={{padding:'12px', display:'flex', justifyContent:'flex-end'}}>
                  <button className="action-btn" onClick={() => {
                    const allLinks = bulkResults.map(r => r.short).join('\n');
                    copyToClipboard(allLinks, null, true);
                  }}>Copy All List</button>
                </div>
              </div>
            )}
          </div>
        )}

        {history.length > 0 && (
          <div className="history-section">
            <div className="history-header">
              <h2 className="history-title">Recent Links</h2>
            </div>
            <div className="history-list">
              {history.map((item, index) => {
                const isExpired = item.expiresAt && Date.now() > item.expiresAt;
                
                return (
                  <div className={`history-item ${isExpired ? 'expired' : ''}`} key={item.timestamp + index}>
                    <div className="history-links">
                      <div className="history-short-row">
                        <a href={isExpired ? '#' : item.short} target={isExpired ? '_self' : '_blank'} rel="noopener noreferrer" className="history-short" onClick={(e) => { if(isExpired) e.preventDefault(); else registerClick(item.id); }}>
                          {item.short}
                        </a>
                        {item.isPasswordProtected && <span title="Password Protected">🔒</span>}
                        {clicks[item.id] > 0 && (
                          <span className="badge-pill">🔗 {clicks[item.id]} clicks</span>
                        )}
                        {isExpired && <span className="badge-pill red">Expired</span>}
                        {!isExpired && item.expiresAt && (
                          <span className="badge-pill" style={{background: 'rgba(255, 170, 92, 0.2)', color: '#ffaa5c'}}>
                            ⏳ Ends soon
                          </span>
                        )}
                      </div>
                      <span className="history-original" title={item.original}>
                        {item.original}
                      </span>
                    </div>
                    <button 
                      className="history-copy"
                      onClick={() => !isExpired && copyToClipboard(item.short, item.id)}
                      title={isExpired ? "Cannot copy expired link" : "Copy to clipboard"}
                      disabled={isExpired}
                    >
                      ⎘
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <div className="toast-container">
        {toasts.map(t => (
          <div key={t.id} className={`toast ${t.type}`}>
            {t.type === 'success' ? '✓ ' : t.type === 'error' ? '⚠ ' : 'ℹ '}
            {t.message}
          </div>
        ))}
      </div>
    </>
  );
}

export default App;
