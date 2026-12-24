import { useMemo, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { Button } from '@/src/shared/components/ui/button';
import { cn } from '@/src/shared/lib/utils';

interface JsonSyntaxViewerProps {
  data: unknown;
  title?: string;
  maxHeightClassName?: string;
  className?: string;
}

type TokenKind = 'key' | 'string' | 'number' | 'boolean' | 'null' | 'punctuation';

interface JsonToken {
  text: string;
  kind: TokenKind;
}

const TOKEN_CLASSES: Record<TokenKind, string> = {
  key: 'text-sky-300',
  string: 'text-emerald-300',
  number: 'text-amber-300',
  boolean: 'text-violet-300',
  null: 'text-rose-300',
  punctuation: 'text-slate-400',
};

function tokenizeJsonLine(line: string): JsonToken[] {
  const tokens: JsonToken[] = [];
  const regex =
    /("(?:\\.|[^"\\])*")(?=\s*:)|("(?:\\.|[^"\\])*")|\b(true|false)\b|\b(null)\b|(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)|([{}\[\],:])|(\s+)/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(line)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ text: line.slice(lastIndex, match.index), kind: 'punctuation' });
    }

    if (match[1] !== undefined) {
      tokens.push({ text: match[1], kind: 'key' });
    } else if (match[2] !== undefined) {
      tokens.push({ text: match[2], kind: 'string' });
    } else if (match[3] !== undefined) {
      tokens.push({ text: match[3], kind: 'boolean' });
    } else if (match[4] !== undefined) {
      tokens.push({ text: match[4], kind: 'null' });
    } else if (match[5] !== undefined) {
      tokens.push({ text: match[5], kind: 'number' });
    } else {
      tokens.push({ text: match[0], kind: 'punctuation' });
    }

    lastIndex = regex.lastIndex;
  }

  if (lastIndex < line.length) {
    tokens.push({ text: line.slice(lastIndex), kind: 'punctuation' });
  }

  return tokens;
}

export function JsonSyntaxViewer({
  data,
  title,
  maxHeightClassName = 'max-h-96',
  className,
}: JsonSyntaxViewerProps) {
  const [copied, setCopied] = useState(false);

  const formattedJson = useMemo(() => JSON.stringify(data, null, 2), [data]);
  const lines = useMemo(() => formattedJson.split('\n'), [formattedJson]);

  const handleCopy = () => {
    void navigator.clipboard.writeText(formattedJson);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      className={cn(
        'overflow-hidden rounded-lg border border-slate-200 bg-slate-950 text-slate-100 dark:border-[#282832] dark:bg-[#141418]',
        className
      )}
    >
      <div className="flex items-center justify-between gap-3 border-b border-slate-800 bg-slate-900/90 px-3.5 py-2 dark:border-[#282832] dark:bg-[#141418]">
        <span className="truncate font-mono text-[11px] font-medium text-slate-300">
          {title ?? 'application/json'}
        </span>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={handleCopy}
          className="h-7 px-2 text-[11px] text-slate-300 hover:bg-slate-800 hover:text-white dark:text-slate-300 dark:hover:bg-[#24242C]"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3 text-emerald-400" aria-hidden="true" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3 w-3" aria-hidden="true" />
              <span>Copy JSON</span>
            </>
          )}
        </Button>
      </div>

      <pre
        className={cn(
          'overflow-auto p-3.5 font-mono text-[11px] leading-relaxed',
          maxHeightClassName
        )}
      >
        <code>
          {lines.map((line, lineIdx) => {
            const tokens = tokenizeJsonLine(line);
            return (
              <div key={lineIdx} className="whitespace-pre">
                {tokens.map((token, tokenIdx) => (
                  <span key={tokenIdx} className={TOKEN_CLASSES[token.kind]}>
                    {token.text}
                  </span>
                ))}
              </div>
            );
          })}
        </code>
      </pre>
    </div>
  );
}
