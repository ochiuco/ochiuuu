"use client";

import React, { useEffect, useState } from 'react';
import { Megaphone, Save, Check } from 'lucide-react';

interface PromoBannerSettingsProps {
  getToken: () => string | null;
}

export default function PromoBannerSettings({ getToken }: PromoBannerSettingsProps) {
  const [text, setText] = useState('');
  const [enabled, setEnabled] = useState(true);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/promo-banner', { cache: 'no-store' })
      .then((res) => res.json())
      .then((data) => {
        setText(data.text || '');
        setEnabled(data.enabled !== false);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = getToken();
    if (!token) {
      setError('登入已過期，請重新登入後台');
      return;
    }

    setSaving(true);
    setError('');
    setSavedNotice(false);

    try {
      const res = await fetch('/api/promo-banner', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ text, enabled }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || '儲存失敗');
        return;
      }
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 3000);
    } catch {
      setError('網絡錯誤，請稍後再試');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white border border-gray-100 rounded-xl p-5 md:p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <Megaphone className="w-4 h-4 text-gray-700" />
          <h2 className="text-sm font-medium tracking-wider text-gray-900">
            頂部優惠滾動橫幅（Banner）
          </h2>
        </div>

        <label className="flex items-center gap-2 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={enabled}
            onChange={(e) => setEnabled(e.target.checked)}
            className="rounded border-gray-300"
          />
          <span className="text-xs tracking-wider text-gray-600">
            {enabled ? '前台顯示中' : '已隱藏橫幅'}
          </span>
        </label>
      </div>

      {loading ? (
        <div className="py-4 text-xs text-gray-400">載入設定中...</div>
      ) : (
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <input
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="輸入頂部滾動優惠文字，例如：聖誕優惠 滿$500減$40..."
              className="w-full border border-gray-200 px-3.5 py-2.5 text-sm rounded-lg focus:border-black focus:outline-none"
            />
          </div>

          {/* 即時外觀預覽 */}
          {enabled && text.trim() && (
            <div className="rounded-lg overflow-hidden border border-gray-100">
              <div className="w-full py-2 px-4 text-center bg-gradient-to-r from-[#D6A296]/75 via-[#DFB2A6]/70 to-[#D6A296]/75 backdrop-blur-md text-white text-xs font-medium tracking-[0.14em] truncate drop-shadow-[0_1px_2px_rgba(120,75,65,0.22)]">
                {text}
              </div>
            </div>
          )}

          <div className="flex items-center justify-between gap-3">
            <div className="text-xs">
              {error && <span className="text-red-600">{error}</span>}
              {savedNotice && (
                <span className="text-green-600 flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" /> 已更新！重新整理前台即可看到最新文字
                </span>
              )}
            </div>

            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-1.5 px-4 py-2 text-xs tracking-wider bg-black text-white rounded-lg hover:bg-gray-800 disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5" />
              {saving ? '儲存中...' : '儲存橫幅設定'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}