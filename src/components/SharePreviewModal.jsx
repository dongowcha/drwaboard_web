import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  Download,
  ExternalLink,
  FileImage,
  Instagram,
  Link2,
  Loader2,
  MessageCircle,
  RefreshCw,
  Share2,
  Sparkles,
  X,
} from 'lucide-react';
import { getText } from '../i18n/translations.js';
import { useAuth } from '@/lib/AuthContext';
import { createShortShareLink } from '@/lib/server-fns';
import {
  buildShareDesignUrl,
  buildShareUrlFromParam,
  buildSocialShareText,
  encodeDesignToShareParam,
  buildWhatsAppShareUrl,
  canUseNativeFileShare,
  copyTextReliable,
  renderSharePreviewPng,
  shareViaNativeSheet,
  triggerDownloadBlob,
} from '../utils/shareHelpers.js';

const LOCAL_FALLBACKS = {
  shareModalTitle: {
    en: 'Share Your Cake Design',
    'zh-HK': '分享你的蛋糕設計',
    'zh-CN': '分享你的蛋糕设计',
  },
  shareModalSubtitle: {
    en: '4:5 Instagram & WhatsApp studio preview card',
    'zh-HK': '4:5 Instagram 及 WhatsApp 專屬預覽圖卡',
    'zh-CN': '4:5 Instagram 及 WhatsApp 专属预览图卡',
  },
  shareModalCloseAria: {
    en: 'Close share modal',
    'zh-HK': '關閉分享視窗',
    'zh-CN': '关闭分享窗口',
  },
  shareGeneratingPreview: {
    en: 'Rendering 4:5 studio preview…',
    'zh-HK': '正在產生 4:5 預覽圖卡…',
    'zh-CN': '正在生成 4:5 预览图卡…',
  },
  sharePreviewError: {
    en: 'Preview image could not be rendered right now, but you can still share the link or text summary.',
    'zh-HK': '暫時未能產生預覽圖片，你仍可分享連結或文字摘要。',
    'zh-CN': '暂时未能生成预览图片，你仍可分享链接或文字摘要。',
  },
  shareRetryBtn: {
    en: 'Retry Preview',
    'zh-HK': '重新產生',
    'zh-CN': '重新生成',
  },
  sharePhotoNote: {
    en: 'Uploaded photos stay on your device and are not embedded in share URLs — share the 4:5 PNG card to show custom photos.',
    'zh-HK': '已上傳的照片僅保留於本地裝置，不會寫入分享連結；建議分享或儲存上方 4:5 PNG 圖卡展示完整照片效果。',
    'zh-CN': '已上传的照片仅保留在本地设备，不会写入分享链接；建议分享或保存上方 4:5 PNG 图卡展示完整照片效果。',
  },
  shareSystemBtn: {
    en: 'Share via System Sheet (iOS / Android)',
    'zh-HK': '透過系統分享（iOS / Android）',
    'zh-CN': '通过系统分享（iOS / Android）',
  },
  shareWhatsAppBtn: {
    en: 'WhatsApp',
    'zh-HK': '分享至 WhatsApp',
    'zh-CN': '分享至 WhatsApp',
  },
  shareWhatsAppSaveHelper: {
    en: 'Save PNG to attach in WhatsApp',
    'zh-HK': '儲存 PNG 圖片於 WhatsApp 傳送',
    'zh-CN': '保存 PNG 图片以便在 WhatsApp 发送',
  },
  shareInstagramBtn: {
    en: 'Instagram',
    'zh-HK': '分享至 Instagram',
    'zh-CN': '分享至 Instagram',
  },
  shareIgTipTitle: {
    en: 'Ready for Instagram Stories or DM',
    'zh-HK': '已準備好發佈至 Instagram',
    'zh-CN': '已准备好发布至 Instagram',
  },
  shareIgStep1: {
    en: '1. Preview PNG saved & caption copied.',
    'zh-HK': '1. 已儲存 4:5 預覽圖卡並複製說明文字。',
    'zh-CN': '1. 已保存 4:5 预览图卡并复制文案。',
  },
  shareIgStep2: {
    en: '2. Open Instagram Stories or DM to post!',
    'zh-HK': '2. 打開 Instagram 限時動態或私訊即可發佈！',
    'zh-CN': '2. 打开 Instagram 快拍或私信即可发布！',
  },
  shareOpenIgBtn: {
    en: 'Open Instagram',
    'zh-HK': '打開 Instagram',
    'zh-CN': '打开 Instagram',
  },
  shareSavePreviewBtn: {
    en: 'Save Preview Image (PNG)',
    'zh-HK': '儲存預覽圖片 (PNG)',
    'zh-CN': '保存预览图片 (PNG)',
  },
  shareFullSpecBtn: {
    en: "Download Full Baker's Spec (PNG)",
    'zh-HK': '下載完整烘焙規格表 (PNG)',
    'zh-CN': '下载完整烘焙规格表 (PNG)',
  },
  shareCopyLinkBtn: {
    en: 'Copy Share Link',
    'zh-HK': '複製分享連結',
    'zh-CN': '复制分享链接',
  },
  shareLinkCopied: {
    en: 'Copied!',
    'zh-HK': '已複製！',
    'zh-CN': '已复制！',
  },
  shareCopySummaryBtn: {
    en: 'Copy Text Summary',
    'zh-HK': '複製文字摘要',
    'zh-CN': '复制文字摘要',
  },
  toastSharedSuccess: {
    en: 'Cake design shared!',
    'zh-HK': '已分享蛋糕設計！',
    'zh-CN': '已分享蛋糕设计！',
  },
  toastShareBlocked: {
    en: 'System share was blocked inside this embedded frame — preview PNG saved & link copied instead!',
    'zh-HK': '嵌入視窗暫不支援系統分享，已為你複製分享連結！',
    'zh-CN': '嵌入窗口暂不支持系统分享，已为你复制分享链接！',
  },
  toastPreviewSaved: {
    en: '4:5 preview PNG saved!',
    'zh-HK': '已儲存 4:5 預覽圖卡！',
    'zh-CN': '已保存 4:5 预览图卡！',
  },
  toastShareLinkCopied: {
    en: 'Share link copied to clipboard!',
    'zh-HK': '已複製設計分享連結！',
    'zh-CN': '已复制设计分享链接！',
  },
  toastCopyFailed: {
    en: 'Could not copy automatically — please try saving the image or link manually.',
    'zh-HK': '未能自動複製，請手動複製連結或儲存圖片。',
    'zh-CN': '未能自动复制，请手动复制链接或保存图片。',
  },
};

function tr(lang, key, fallback, ...args) {
  const fromDict = getText(lang, key, ...args);
  if (fromDict !== undefined && fromDict !== null && fromDict !== '') {
    return fromDict;
  }
  const local = LOCAL_FALLBACKS[key];
  const resolved = local ? local[lang] || local.en : fallback;
  if (typeof resolved === 'function') {
    return resolved(...args);
  }
  return resolved ?? '';
}

export default function SharePreviewModal({
  open,
  onClose,
  state,
  pricing,
  shapeTitle,
  styleLabel,
  activeFlavour,
  topSvgInner,
  sideSvgInner,
  sketchCanvas,
  strokes,
  onDownloadFullSpec,
  onCopyFullSpec,
  onToast,
  lang = 'en',
}) {
  const [previewUrl, setPreviewUrl] = useState('');
  const [previewData, setPreviewData] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [previewError, setPreviewError] = useState(false);
  const [regenTick, setRegenTick] = useState(0);
  const [linkCopied, setLinkCopied] = useState(false);
  const [showIgTip, setShowIgTip] = useState(false);
  const [isSharingNative, setIsSharingNative] = useState(false);
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const closeBtnRef = useRef(null);
  const prevFocusRef = useRef(null);
  const objectUrlRef = useRef('');
  const copiedTimerRef = useRef(null);

  const [shortUrl, setShortUrl] = useState('');
  const [isShortening, setIsShortening] = useState(false);
  const longShareUrl = useMemo(() => buildShareDesignUrl(state, lang), [state, lang]);
  const shareUrl = shortUrl || longShareUrl;

  useEffect(() => {
    if (!open) return undefined;
    let cancelled = false;
    setShortUrl('');
    setIsShortening(true);
    createShortShareLink({ data: { d: encodeDesignToShareParam(state, lang) } })
      .then(({ id }) => {
        if (!cancelled) setShortUrl(buildShareUrlFromParam(id, undefined, lang));
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setIsShortening(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open, state, lang]);
  const shareCaption = useMemo(
    () =>
      buildSocialShareText({
        state,
        pricing,
        shapeTitle,
        styleLabel,
        activeFlavour,
        lang,
        shareUrl,
      }),
    [state, pricing, shapeTitle, styleLabel, activeFlavour, lang, shareUrl]
  );

  const supportsNativeShare =
    typeof navigator !== 'undefined' && typeof navigator.share === 'function';
  const hasUploadedPhoto = Boolean(state?.topImage || state?.revealImage);

  const revokePreviewUrl = useCallback(() => {
    if (objectUrlRef.current) {
      try {
        URL.revokeObjectURL(objectUrlRef.current);
      } catch {
        // Ignore cleanup errors
      }
      objectUrlRef.current = '';
    }
  }, []);

  useEffect(() => {
    if (!open) {
      setShowIgTip(false);
      setLinkCopied(false);
      setPreviewError(false);
      revokePreviewUrl();
      setPreviewUrl('');
      setPreviewData(null);
      return undefined;
    }

    prevFocusRef.current = document.activeElement;
    const rafId = requestAnimationFrame(() => {
      closeBtnRef.current?.focus();
    });

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose?.();
      }
    };
    document.addEventListener('keydown', onKeyDown);

    return () => {
      cancelAnimationFrame(rafId);
      document.removeEventListener('keydown', onKeyDown);
      if (prevFocusRef.current && typeof prevFocusRef.current.focus === 'function') {
        prevFocusRef.current.focus();
      }
    };
  }, [open, onClose, revokePreviewUrl]);

  useEffect(() => {
    return () => {
      revokePreviewUrl();
      if (copiedTimerRef.current) clearTimeout(copiedTimerRef.current);
    };
  }, [revokePreviewUrl]);

  useEffect(() => {
    if (!open) return undefined;

    let cancelled = false;
    setIsGenerating(true);
    setPreviewError(false);

    renderSharePreviewPng({
      state,
      pricing,
      shapeTitle,
      styleLabel,
      activeFlavour,
      topSvgInner,
      sideSvgInner,
      sketchCanvas,
      strokes,
      lang,
    })
      .then((result) => {
        if (cancelled) return;
        revokePreviewUrl();
        let nextUrl = result.dataUrl || '';
        if (result.blob && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
          try {
            nextUrl = URL.createObjectURL(result.blob);
            objectUrlRef.current = nextUrl;
          } catch {
            nextUrl = result.dataUrl || '';
          }
        }
        setPreviewData(result);
        setPreviewUrl(nextUrl);
        setIsGenerating(false);
      })
      .catch(() => {
        if (cancelled) return;
        setPreviewError(true);
        setPreviewData(null);
        setPreviewUrl('');
        setIsGenerating(false);
      });

    return () => {
      cancelled = true;
    };
  }, [
    open,
    state,
    pricing,
    shapeTitle,
    styleLabel,
    activeFlavour,
    topSvgInner,
    sideSvgInner,
    sketchCanvas,
    strokes,
    lang,
    regenTick,
    revokePreviewUrl,
  ]);

  const handleSavePreviewPng = useCallback(() => {
    if (!previewData?.blob) return;
    triggerDownloadBlob(previewData.blob, previewData.fileName);
    onToast?.(tr(lang, 'toastPreviewSaved'));
  }, [previewData, onToast, lang]);

  const handleCopyLink = useCallback(async () => {
    const ok = await copyTextReliable(shareUrl);
    if (ok) {
      setLinkCopied(true);
      if (copiedTimerRef.current) clearTimeout(copiedTimerRef.current);
      copiedTimerRef.current = setTimeout(() => setLinkCopied(false), 2200);
      onToast?.(tr(lang, 'toastShareLinkCopied'));
    } else {
      onToast?.(tr(lang, 'toastCopyFailed'));
    }
  }, [shareUrl, onToast, lang]);

  const handleNativeShare = useCallback(async () => {
    if (isSharingNative) return;
    setIsSharingNative(true);
    try {
      const res = await shareViaNativeSheet({
        file: previewData?.file || undefined,
        title: 'Twenty Nine Cake Studio',
        text: shareCaption,
        url: shareUrl,
      });

      if (res.status === 'shared') {
        onToast?.(tr(lang, 'toastSharedSuccess'));
      } else if (res.status === 'blocked' || res.status === 'error' || res.status === 'unsupported') {
        if (previewData?.blob) {
          triggerDownloadBlob(previewData.blob, previewData.fileName);
        }
        await copyTextReliable(shareUrl);
        onToast?.(tr(lang, 'toastShareBlocked'));
      }
    } finally {
      setIsSharingNative(false);
    }
  }, [isSharingNative, previewData, shareCaption, shareUrl, onToast, lang]);

  const handleWhatsAppShare = useCallback(() => {
    const waUrl = buildWhatsAppShareUrl(shareCaption);
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  }, [shareCaption]);

  const handleInstagramShare = useCallback(async () => {
    if (previewData?.file && canUseNativeFileShare(previewData.file)) {
      const res = await shareViaNativeSheet({
        file: previewData.file,
        title: 'Twenty Nine Cake Studio',
        text: shareCaption,
        url: shareUrl,
      });
      if (res.status === 'shared') {
        onToast?.(tr(lang, 'toastSharedSuccess'));
        return;
      }
      if (res.status === 'cancelled') {
        return;
      }
    }

    if (previewData?.blob) {
      triggerDownloadBlob(previewData.blob, previewData.fileName);
    }
    await copyTextReliable(shareCaption);
    setShowIgTip(true);
  }, [previewData, shareCaption, shareUrl, onToast, lang]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
      className="fixed inset-0 z-50 bg-espresso/55 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
    >
      <div className="relative w-full max-w-3xl max-h-[92dvh] overflow-y-auto bg-porcelain border border-sand rounded-3xl shadow-card text-espresso">
        <div className="sticky top-0 z-10 bg-porcelain/95 backdrop-blur-sm border-b border-sand px-4 sm:px-6 py-3.5 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h2
              id="share-modal-title"
              className="font-serif text-base sm:text-xl font-bold text-espresso leading-tight"
            >
              {tr(lang, 'shareModalTitle')}
            </h2>
            <p className="text-[11px] sm:text-xs text-taupe mt-0.5">
              {tr(lang, 'shareModalSubtitle')}
            </p>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label={tr(lang, 'shareModalCloseAria')}
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-sand bg-white hover:border-terracotta hover:bg-cream text-espresso transition shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-2"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
          {/* Left: 4:5 Preview Thumbnail */}
          <div className="md:col-span-5 space-y-2.5">
            <div className="relative w-full max-w-[300px] mx-auto aspect-[4/5] rounded-2xl border border-sand bg-white shadow-editorial overflow-hidden flex items-center justify-center">
              {isGenerating ? (
                <div className="w-full h-full p-4 flex flex-col items-center justify-center gap-3 bg-cream/40 animate-pulse">
                  <Loader2 className="w-7 h-7 text-terracotta animate-spin" />
                  <p className="text-xs font-medium text-taupe text-center">
                    {tr(lang, 'shareGeneratingPreview')}
                  </p>
                </div>
              ) : previewError || !previewUrl ? (
                <div className="w-full h-full p-5 flex flex-col items-center justify-center gap-3 text-center bg-cream/30">
                  <AlertCircle className="w-7 h-7 text-terracotta" />
                  <p className="text-xs text-taupe leading-relaxed">
                    {tr(lang, 'sharePreviewError')}
                  </p>
                  <button
                    type="button"
                    onClick={() => setRegenTick((n) => n + 1)}
                    className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-sand bg-white hover:border-terracotta text-xs font-semibold text-espresso transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-2"
                  >
                    <RefreshCw className="w-3.5 h-3.5 text-terracotta" />
                    <span>{tr(lang, 'shareRetryBtn')}</span>
                  </button>
                </div>
              ) : (
                <img
                  src={previewUrl}
                  alt={tr(lang, 'shareModalTitle')}
                  className="w-full h-full object-contain bg-porcelain"
                />
              )}
            </div>

            {hasUploadedPhoto && (
              <p className="text-[11px] text-taupe bg-cream/75 border border-sand/80 rounded-xl px-3 py-2 leading-snug">
                {tr(lang, 'sharePhotoNote')}
              </p>
            )}
          </div>

          {/* Right: Share Actions */}
          <div className="md:col-span-7 space-y-3">
            {isAdmin && supportsNativeShare && (
              <button
                type="button"
                disabled={isGenerating || isSharingNative || isShortening}
                onClick={handleNativeShare}
                className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-espresso hover:bg-terracotta text-porcelain text-sm font-semibold shadow-sm transition disabled:opacity-55 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-2"
              >
                <Share2 className="w-4 h-4 shrink-0" />
                <span>{tr(lang, 'shareSystemBtn')}</span>
              </button>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="space-y-1.5">
                <button
                  type="button"
                  onClick={handleWhatsAppShare}
                  disabled={isShortening}
                  className="disabled:opacity-55 w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#25D366]/12 hover:bg-[#25D366]/20 border border-[#25D366]/40 text-espresso text-xs sm:text-sm font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-2"
                >
                  <MessageCircle className="w-4 h-4 text-[#168C43] shrink-0" />
                  <span>{tr(lang, 'shareWhatsAppBtn')}</span>
                </button>
                {isAdmin && (
                <button
                  type="button"
                  disabled={isGenerating || !previewData?.blob}
                  onClick={handleSavePreviewPng}
                  className="w-full min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl border border-sand bg-white hover:border-terracotta/70 text-[11px] font-semibold text-taupe hover:text-espresso transition disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-2"
                >
                  <Download className="w-3.5 h-3.5 text-terracotta shrink-0" />
                  <span>{tr(lang, 'shareWhatsAppSaveHelper')}</span>
                </button>
                )}
              </div>

              <div className="space-y-1.5">
                <button
                  type="button"
                  disabled={isGenerating || isShortening}
                  onClick={handleInstagramShare}
                  className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-terracotta-soft/75 hover:bg-terracotta-soft border border-terracotta/45 text-espresso text-xs sm:text-sm font-bold transition disabled:opacity-55 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-2"
                >
                  <Instagram className="w-4 h-4 text-terracotta shrink-0" />
                  <span>{tr(lang, 'shareInstagramBtn')}</span>
                </button>
                {isAdmin && (
                <button
                  type="button"
                  disabled={isGenerating || !previewData?.blob}
                  onClick={handleSavePreviewPng}
                  className="w-full min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl border border-sand bg-white hover:border-terracotta/70 text-[11px] font-semibold text-espresso transition disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-2"
                >
                  <FileImage className="w-3.5 h-3.5 text-terracotta shrink-0" />
                  <span>{tr(lang, 'shareSavePreviewBtn')}</span>
                </button>
                )}
              </div>
            </div>

            {showIgTip && (
              <div className="p-3.5 rounded-2xl bg-terracotta-soft/45 border border-terracotta/45 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-espresso">
                  <Sparkles className="w-4 h-4 text-terracotta shrink-0" />
                  <span>{tr(lang, 'shareIgTipTitle')}</span>
                </div>
                <ol className="text-xs text-espresso/90 space-y-1 pl-0.5">
                  <li>{tr(lang, 'shareIgStep1')}</li>
                  <li>{tr(lang, 'shareIgStep2')}</li>
                </ol>
                <a
                  href="https://www.instagram.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-espresso hover:bg-terracotta text-porcelain text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-2"
                >
                  <span>{tr(lang, 'shareOpenIgBtn')}</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                </a>
              </div>
            )}

            <div className={`pt-2 border-t border-sand grid grid-cols-1 gap-2 ${isAdmin ? 'sm:grid-cols-2' : ''}`}>
              <button
                type="button"
                onClick={handleCopyLink}
                disabled={isShortening}
                className="disabled:opacity-55 min-h-[44px] inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl border border-sand bg-white hover:border-terracotta hover:bg-cream/50 text-xs font-semibold text-espresso transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-2"
              >
                {linkCopied ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span className="text-emerald-700">{tr(lang, 'shareLinkCopied')}</span>
                  </>
                ) : (
                  <>
                    <Link2 className="w-4 h-4 text-terracotta shrink-0" />
                    <span>{tr(lang, 'shareCopyLinkBtn')}</span>
                  </>
                )}
              </button>

              {isAdmin && (
              <>
              <button
                type="button"
                onClick={() => onCopyFullSpec?.()}
                className="min-h-[44px] inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl border border-sand bg-white hover:border-terracotta hover:bg-cream/50 text-xs font-semibold text-espresso transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-2"
              >
                <Copy className="w-4 h-4 text-terracotta shrink-0" />
                <span>{tr(lang, 'shareCopySummaryBtn')}</span>
              </button>

              <button
                type="button"
                onClick={() => onDownloadFullSpec?.()}
                className="sm:col-span-2 min-h-[44px] inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl border border-sand bg-cream/70 hover:border-terracotta hover:bg-cream text-xs font-semibold text-espresso transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-2"
              >
                <Download className="w-4 h-4 text-terracotta shrink-0" />
                <span>{tr(lang, 'shareFullSpecBtn')}</span>
              </button>
              </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}