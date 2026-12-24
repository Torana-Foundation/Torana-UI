import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Maximize2,
  Minimize2,
  RefreshCw,
  ServerOff,
  Terminal,
} from 'lucide-react';
import { Button } from '@/src/shared/components/ui/button';
import { Input } from '@/src/shared/components/ui/input';
import { cn } from '@/src/shared/lib/utils';

const DOCKER_COMPOSE_CMD = 'docker compose -f karavan/docker-compose.yml up -d';
const DOCKER_RUN_CMD =
  'docker run -d --name torana-apache-karavan -p 8081:8080 -e KARAVAN_ENVIRONMENT=dev -e KARAVAN_RUNTIMES=camel-main,spring-boot,quarkus -e QUARKUS_HTTP_CORS_ENABLED=true -e QUARKUS_HTTP_CORS_ORIGINS=http://localhost:3000 ghcr.io/apache/camel-karavan:4.8.1';

function validateKaravanUrl(raw: string): { ok: true; url: string } | { ok: false; error: string } {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: false, error: 'Enter a valid Apache Karavan URL (e.g. http://localhost:8081 or /karavan).' };
  }
  // Allow same-origin relative paths like "/karavan"
  if (trimmed.startsWith('/')) {
    if (trimmed.startsWith('//')) {
      return { ok: false, error: 'Protocol-relative URLs are not allowed.' };
    }
    return { ok: true, url: trimmed };
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return { ok: false, error: 'Only http://, https://, or relative /path URLs are allowed.' };
    }
    return { ok: true, url: parsed.toString().replace(/\/$/, '') };
  } catch {
    return { ok: false, error: 'Invalid URL format. Example: http://localhost:8081' };
  }
}

interface KaravanEmbedViewProps {
  baseUrl: string;
  projectSlug?: string;
  onSaveUrl?: (newUrl: string) => void;
  heightClassName?: string;
}

export function KaravanEmbedView({
  baseUrl,
  projectSlug,
  onSaveUrl,
  heightClassName = 'h-[calc(100vh-14.5rem)] min-h-[540px]',
}: KaravanEmbedViewProps) {
  const [urlInput, setUrlInput] = useState(baseUrl);
  const [activeBaseUrl, setActiveBaseUrl] = useState(baseUrl);
  const [urlError, setUrlError] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const [showSetup, setShowSetup] = useState(false);
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [showSlowHint, setShowSlowHint] = useState(false);
  const [copiedCmd, setCopiedCmd] = useState<'compose' | 'docker' | null>(null);

  useEffect(() => {
    setUrlInput(baseUrl);
    setActiveBaseUrl(baseUrl);
  }, [baseUrl]);

  const validated = useMemo(() => validateKaravanUrl(activeBaseUrl), [activeBaseUrl]);

  const embedSrc = useMemo(() => {
    if (!validated.ok) return null;
    if (!projectSlug) return validated.url;
    const base = validated.url.replace(/\/$/, '');
    return `${base}/projects/${encodeURIComponent(projectSlug)}`;
  }, [validated, projectSlug]);

  useEffect(() => {
    if (!embedSrc || showSetup) return;
    setIframeLoaded(false);
    setShowSlowHint(false);
    const timer = window.setTimeout(() => {
      setShowSlowHint(true);
    }, 4500);
    return () => window.clearTimeout(timer);
  }, [embedSrc, reloadNonce, showSetup]);

  const handleApplyUrl = () => {
    const check = validateKaravanUrl(urlInput);
    if (!check.ok) {
      setUrlError(check.error);
      return;
    }
    setUrlError(null);
    setActiveBaseUrl(check.url);
    setReloadNonce((n) => n + 1);
    setShowSetup(false);
    onSaveUrl?.(check.url);
  };

  const handleCopy = async (text: string, which: 'compose' | 'docker') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedCmd(which);
      window.setTimeout(() => setCopiedCmd(null), 2000);
    } catch {
      setCopiedCmd(null);
    }
  };

  const isMixedContent =
    typeof window !== 'undefined' &&
    window.location.protocol === 'https:' &&
    Boolean(embedSrc?.startsWith('http://'));

  return (
    <div
      className={cn(
        'torana-card flex flex-col overflow-hidden rounded-xl border border-[#D5DFEE] bg-white dark:border-[#282832] dark:bg-[#18181D]',
        fullscreen ? 'fixed inset-3 z-50 h-auto shadow-2xl' : heightClassName
      )}
    >
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#CFD9E8] bg-[#EEF3FA] px-3 py-2 dark:border-[#282832] dark:bg-[#141418]">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <div className="flex min-w-0 flex-1 items-center gap-1.5">
            <Input
              aria-label="Apache Karavan endpoint URL"
              value={urlInput}
              onChange={(e) => {
                setUrlInput(e.target.value);
                if (urlError) setUrlError(null);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleApplyUrl();
                }
              }}
              placeholder="http://localhost:8081 or /karavan"
              className="h-8 max-w-md font-mono text-xs"
            />
            <Button type="button" variant="outline" size="sm" onClick={handleApplyUrl} className="whitespace-nowrap">
              Load
            </Button>
          </div>
          {projectSlug && (
            <span className="hidden truncate font-mono text-[11px] text-slate-500 xl:inline dark:text-slate-400">
              /projects/{projectSlug}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            variant={showSetup ? 'default' : 'outline'}
            size="sm"
            onClick={() => setShowSetup((s) => !s)}
            className="whitespace-nowrap"
          >
            <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{showSetup ? 'View iframe' : 'Run guide'}</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setShowSetup(false);
              setReloadNonce((n) => n + 1);
            }}
            title="Reload embedded Apache Karavan"
            aria-label="Reload embedded Apache Karavan"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setFullscreen((f) => !f)}
            title={fullscreen ? 'Exit expanded view' : 'Expand view'}
            aria-label={fullscreen ? 'Exit expanded view' : 'Expand view'}
          >
            {fullscreen ? (
              <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </Button>
        </div>
      </div>

      {urlError && (
        <div
          role="alert"
          className="border-b border-rose-200 bg-rose-50 px-4 py-2 text-xs text-rose-800 dark:border-rose-800/60 dark:bg-rose-950/40 dark:text-rose-200"
        >
          {urlError}
        </div>
      )}

      {/* Content area */}
      <div className="relative flex-1 bg-white dark:bg-[#141418]">
        {showSetup || !embedSrc ? (
          <div className="h-full overflow-y-auto p-6">
            <div className="mx-auto max-w-2xl space-y-5">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#BFD1F6] bg-[#E6EFFD] text-[#0057FF] dark:border-[#30303B] dark:bg-[#141418] dark:text-zinc-300">
                  <ServerOff className="h-4 w-4" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                    Run Standalone Apache Karavan
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    Apache Karavan runs as an independent container service (Docker Compose file included at{' '}
                    <span className="font-mono">karavan/docker-compose.yml</span>). This cloud preview environment does not include Docker or Java, so launch Karavan locally or on your cluster and point the URL bar above to it.
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-medium text-slate-800 dark:text-slate-200">
                  <span>1. Start with Docker Compose</span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => void handleCopy(DOCKER_COMPOSE_CMD, 'compose')}
                    className="h-7 px-2 text-xs"
                  >
                    {copiedCmd === 'compose' ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </Button>
                </div>
                <pre className="overflow-x-auto rounded-md border border-[#CFD9E8] bg-[#0B1222] p-3.5 font-mono text-xs text-slate-100 dark:border-[#30303B] dark:bg-[#141418]">
                  {DOCKER_COMPOSE_CMD}
                </pre>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-medium text-slate-800 dark:text-slate-200">
                  <span>Or start with a single docker run command</span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => void handleCopy(DOCKER_RUN_CMD, 'docker')}
                    className="h-7 px-2 text-xs"
                  >
                    {copiedCmd === 'docker' ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </Button>
                </div>
                <pre className="overflow-x-auto rounded-md border border-[#CFD9E8] bg-[#0B1222] p-3.5 font-mono text-xs text-slate-100 whitespace-pre-wrap break-all dark:border-[#30303B] dark:bg-[#141418]">
                  {DOCKER_RUN_CMD}
                </pre>
              </div>

              <div className="rounded-md border border-[#CFD9E8] bg-[#EDF2F8]/70 p-4 text-xs leading-relaxed text-slate-700 dark:border-[#30303B] dark:bg-[#18181D] dark:text-slate-300">
                <div className="font-semibold text-slate-900 dark:text-white">
                  Avoid CORS or iframe blocking in local development
                </div>
                <p className="mt-1.5">
                  Add <span className="font-mono">VITE_KARAVAN_PROXY_TARGET=&quot;http://localhost:8081&quot;</span> and{' '}
                  <span className="font-mono">VITE_KARAVAN_URL=&quot;/karavan&quot;</span> to{' '}
                  <span className="font-mono">.env.local</span>, then restart Vite. Torana Connect will proxy{' '}
                  <span className="font-mono">/karavan</span> under the same origin inside the iframe. For HTTPS production hosts, serve Karavan over HTTPS and allow your Torana origin via <span className="font-mono">Content-Security-Policy: frame-ancestors</span>.
                </p>
              </div>
            </div>
          </div>
        ) : (
          <>
            {isMixedContent && (
              <div className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-900 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-100">
                This page is loaded over HTTPS while the Karavan URL uses HTTP. Browsers block HTTP iframes inside HTTPS pages — switch to an HTTPS Karavan endpoint or a same-origin proxy path like <span className="font-mono">/karavan</span>.
              </div>
            )}

            <iframe
              key={`${embedSrc}-${reloadNonce}`}
              src={embedSrc}
              title="Apache Karavan Integration Designer"
              onLoad={() => {
                setIframeLoaded(true);
                setShowSlowHint(false);
              }}
              sandbox="allow-same-origin allow-scripts allow-forms allow-popups allow-downloads allow-modals"
              referrerPolicy="no-referrer-when-downgrade"
              allow="clipboard-read; clipboard-write"
              className="h-full w-full border-0 bg-white"
            />

            {!iframeLoaded && showSlowHint && (
              <div className="pointer-events-none fixed bottom-5 right-5 z-40 max-w-sm rounded-lg border border-amber-300 bg-amber-50/95 p-3.5 text-xs text-amber-950 shadow-lg dark:border-amber-700/70 dark:bg-[#18181D]/95 dark:text-amber-100">
                <div className="pointer-events-auto flex flex-col gap-2">
                  <p className="font-medium">Waiting for Apache Karavan at <span className="font-mono break-all">{embedSrc}</span></p>
                  <p className="text-[11px] leading-relaxed opacity-90">
                    If the frame stays blank, Karavan may not be running at that address or may be blocked by mixed-content or <span className="font-mono">X-Frame-Options</span> headers.
                  </p>
                  <div className="flex items-center gap-2">
                    <Button type="button" size="sm" variant="outline" onClick={() => setShowSetup(true)} className="h-7 text-xs">
                      Open run guide
                    </Button>
                    <Button type="button" size="sm" variant="ghost" onClick={() => setShowSlowHint(false)} className="h-7 text-xs">
                      Dismiss
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
