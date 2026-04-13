'use client';

import { useState } from 'react';

// ── Utility functions ────────────────────────────────────────

function getZodiac(dob: string): string {
  if (!dob) return '';
  const parts = dob.split('-');
  if (parts.length !== 3) return '';
  const month = parseInt(parts[1], 10);
  const day = parseInt(parts[2], 10);
  if (isNaN(month) || isNaN(day)) return '';

  if ((month === 3 && day >= 21) || (month === 4 && day <= 19)) return '牡羊座';
  if ((month === 4 && day >= 20) || (month === 5 && day <= 20)) return '牡牛座';
  if ((month === 5 && day >= 21) || (month === 6 && day <= 20)) return '双子座';
  if ((month === 6 && day >= 21) || (month === 7 && day <= 22)) return '蟹座';
  if ((month === 7 && day >= 23) || (month === 8 && day <= 22)) return '獅子座';
  if ((month === 8 && day >= 23) || (month === 9 && day <= 22)) return '乙女座';
  if ((month === 9 && day >= 23) || (month === 10 && day <= 22)) return '天秤座';
  if ((month === 10 && day >= 23) || (month === 11 && day <= 21)) return '蠍座';
  if ((month === 11 && day >= 22) || (month === 12 && day <= 21)) return '射手座';
  if ((month === 12 && day >= 22) || (month === 1 && day <= 19)) return '山羊座';
  if ((month === 1 && day >= 20) || (month === 2 && day <= 18)) return '水瓶座';
  return '魚座';
}

function getLifePathNumber(dob: string): string {
  if (!dob) return '';
  const raw = dob.replace(/-/g, '');
  if (!/^\d{8}$/.test(raw)) return '';

  let sum = raw.split('').reduce((acc, ch) => acc + parseInt(ch, 10), 0);
  while (sum > 9 && sum !== 11 && sum !== 22 && sum !== 33) {
    sum = sum
      .toString()
      .split('')
      .reduce((acc, ch) => acc + parseInt(ch, 10), 0);
  }
  return sum.toString();
}

// ── Component ────────────────────────────────────────────────

interface FormState {
  name: string;
  dob: string;
  partnerName: string;
  partnerDob: string;
  concern: string;
}

const SEPARATOR = '━━━ お客様へのメッセージ ━━━';

export default function Home() {
  const [form, setForm] = useState<FormState>({
    name: '',
    dob: '',
    partnerName: '',
    partnerDob: '',
    concern: '',
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  // Derived values
  const zodiac = getZodiac(form.dob);
  const lifeNumber = getLifePathNumber(form.dob);
  const partnerZodiac = getZodiac(form.partnerDob);
  const partnerLifeNumber = getLifePathNumber(form.partnerDob);

  // Split result once streaming is done
  const sepIdx = result.indexOf(SEPARATOR);
  const showSplit = !loading && sepIdx !== -1;
  const mainReading = showSplit ? result.slice(0, sepIdx).trim() : result;
  const customerMessage = showSplit ? result.slice(sepIdx + SEPARATOR.length).trim() : '';

  // ── Handlers ────────────────────────────────────────────────

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.name || !form.dob || !form.partnerName || !form.partnerDob || !form.concern) {
      setError('すべての項目を入力してください。');
      return;
    }

    setLoading(true);
    setResult('');
    setError('');

    try {
      const res = await fetch('/api/fortune', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          dob: form.dob,
          zodiac,
          lifeNumber,
          partnerName: form.partnerName,
          partnerDob: form.partnerDob,
          partnerZodiac,
          partnerLifeNumber,
          concern: form.concern,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? '鑑定中にエラーが発生しました。');
      }

      const reader = res.body!.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        setResult((prev) => prev + decoder.decode(value, { stream: true }));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '鑑定中にエラーが発生しました。');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!customerMessage) return;
    try {
      await navigator.clipboard.writeText(customerMessage);
    } catch {
      const el = document.createElement('textarea');
      el.value = customerMessage;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  // ── Render ────────────────────────────────────────────────

  return (
    <main className="min-h-screen bg-white">
      <div className="max-w-2xl mx-auto px-6 py-16 md:py-24">

        {/* ─── Header ─── */}
        <header className="text-center mb-16">
          <p className="text-[10px] tracking-[0.4em] text-gray-400 mb-4 uppercase">
            Professional Love Reading
          </p>
          <h1
            className="text-2xl font-light tracking-[0.3em] text-gray-700 mb-4"
            style={{ fontFamily: "'Noto Serif JP', serif" }}
          >
            本格恋愛鑑定
          </h1>
          <div className="flex items-center justify-center gap-3">
            <div className="h-px w-12 bg-gray-200" />
            <div className="w-1 h-1 bg-gray-300 rounded-full" />
            <div className="h-px w-12 bg-gray-200" />
          </div>
        </header>

        {/* ─── Form ─── */}
        <form onSubmit={handleSubmit} className="space-y-12">

          {/* Requester */}
          <section>
            <p className="text-[10px] tracking-[0.35em] text-gray-400 uppercase mb-8">
              依頼者の情報
            </p>
            <div className="space-y-7">
              <div>
                <label className="block text-xs tracking-wider text-gray-500 mb-2">
                  お名前（漢字フルネーム）
                </label>
                <input
                  name="name"
                  type="text"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="山田 花子"
                  className="w-full border-b border-gray-200 pb-2 pt-1 text-sm font-light text-gray-700 placeholder-gray-300 focus:outline-none focus:border-gray-500 transition-colors bg-transparent"
                />
              </div>
              <div>
                <label className="block text-xs tracking-wider text-gray-500 mb-2">
                  生年月日
                </label>
                <input
                  name="dob"
                  type="date"
                  value={form.dob}
                  onChange={handleChange}
                  className="w-full border-b border-gray-200 pb-2 pt-1 text-sm font-light text-gray-700 focus:outline-none focus:border-gray-500 transition-colors bg-transparent"
                />
                {zodiac && (
                  <div className="flex gap-6 mt-2.5">
                    <span className="text-[11px] text-gray-400">
                      星座：<span className="text-gray-600 font-light">{zodiac}</span>
                    </span>
                    <span className="text-[11px] text-gray-400">
                      ライフパスナンバー：
                      <span className="text-gray-600 font-light">{lifeNumber}</span>
                    </span>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Partner */}
          <section>
            <p className="text-[10px] tracking-[0.35em] text-gray-400 uppercase mb-8">
              お相手の情報
            </p>
            <div className="space-y-7">
              <div>
                <label className="block text-xs tracking-wider text-gray-500 mb-2">
                  お名前（漢字フルネーム）
                </label>
                <input
                  name="partnerName"
                  type="text"
                  value={form.partnerName}
                  onChange={handleChange}
                  placeholder="鈴木 一郎"
                  className="w-full border-b border-gray-200 pb-2 pt-1 text-sm font-light text-gray-700 placeholder-gray-300 focus:outline-none focus:border-gray-500 transition-colors bg-transparent"
                />
              </div>
              <div>
                <label className="block text-xs tracking-wider text-gray-500 mb-2">
                  生年月日
                </label>
                <input
                  name="partnerDob"
                  type="date"
                  value={form.partnerDob}
                  onChange={handleChange}
                  className="w-full border-b border-gray-200 pb-2 pt-1 text-sm font-light text-gray-700 focus:outline-none focus:border-gray-500 transition-colors bg-transparent"
                />
                {partnerZodiac && (
                  <div className="flex gap-6 mt-2.5">
                    <span className="text-[11px] text-gray-400">
                      星座：<span className="text-gray-600 font-light">{partnerZodiac}</span>
                    </span>
                    <span className="text-[11px] text-gray-400">
                      ライフパスナンバー：
                      <span className="text-gray-600 font-light">{partnerLifeNumber}</span>
                    </span>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Concern */}
          <section>
            <label className="block text-xs tracking-wider text-gray-500 mb-2">
              お悩み・ご相談内容
            </label>
            <textarea
              name="concern"
              value={form.concern}
              onChange={handleChange}
              placeholder="お悩みの内容をできるだけ詳しくご記入ください。"
              rows={4}
              className="w-full border-b border-gray-200 pb-2 pt-1 text-sm font-light text-gray-700 placeholder-gray-300 focus:outline-none focus:border-gray-500 transition-colors bg-transparent resize-none"
            />
          </section>

          {/* Error */}
          {error && (
            <p className="text-xs text-red-400 text-center py-1">{error}</p>
          )}

          {/* Submit */}
          <div className="text-center pt-2">
            <button
              type="submit"
              disabled={loading}
              className="px-14 py-3 text-[11px] tracking-[0.3em] text-white bg-gray-700 hover:bg-gray-600 disabled:bg-gray-300 transition-colors"
            >
              {loading ? '鑑定中...' : '鑑定を開始する'}
            </button>
          </div>
        </form>

        {/* ─── Loading (before first text) ─── */}
        {loading && !result && (
          <div className="text-center py-20 fade-in">
            <div className="flex justify-center gap-1.5 mb-5">
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="inline-block w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"
                  style={{ animationDelay: `${i * 0.18}s` }}
                />
              ))}
            </div>
            <p className="text-[11px] tracking-[0.35em] text-gray-400">
              星々の声を聴いています
            </p>
          </div>
        )}

        {/* ─── Results ─── */}
        {result && (
          <div className="mt-16 fade-in">
            <div className="flex items-center gap-4 mb-10">
              <div className="h-px flex-1 bg-gray-100" />
              <span className="text-[10px] tracking-[0.4em] text-gray-400 uppercase">
                鑑定結果
              </span>
              <div className="h-px flex-1 bg-gray-100" />
            </div>

            {showSplit ? (
              <>
                {/* Main reading */}
                <div
                  className="text-sm font-light text-gray-700 leading-[2] whitespace-pre-wrap"
                  style={{ fontFamily: "'Noto Serif JP', serif" }}
                >
                  {mainReading}
                </div>

                {/* Customer message box */}
                <div className="mt-12 border border-gray-200 p-7">
                  <div className="flex items-center justify-between mb-5">
                    <p className="text-[11px] tracking-[0.25em] text-gray-500">
                      {SEPARATOR}
                    </p>
                    <button
                      onClick={handleCopy}
                      className="text-[11px] tracking-wider text-gray-500 border border-gray-200 px-4 py-2 hover:bg-gray-50 transition-colors whitespace-nowrap ml-4"
                    >
                      {copied ? '✓ コピーしました' : 'コピーする'}
                    </button>
                  </div>
                  <div
                    className="text-sm font-light text-gray-700 leading-[2] whitespace-pre-wrap"
                    style={{ fontFamily: "'Noto Serif JP', serif" }}
                  >
                    {customerMessage}
                  </div>
                </div>
              </>
            ) : (
              /* Still streaming — show everything together */
              <div
                className="text-sm font-light text-gray-700 leading-[2] whitespace-pre-wrap"
                style={{ fontFamily: "'Noto Serif JP', serif" }}
              >
                {result}
                {loading && (
                  <span className="inline-block w-px h-4 bg-gray-500 ml-0.5 align-middle cursor-blink" />
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
