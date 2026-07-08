import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Copy, Check } from 'lucide-react';
import { useState } from 'react';

export default function CodeBlock({ code, language = 'javascript', highlight = [] }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative group code-block rounded-lg overflow-hidden border border-border bg-surface-0">
      {/* Language label + Copy button */}
      <div className="flex items-center justify-between px-3 py-1.5 bg-surface-3/40 border-b border-border">
        <span className="text-[10px] font-mono text-text-muted uppercase">{language}</span>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1 text-[10px] text-text-muted hover:text-text-secondary transition-colors"
        >
          {copied ? (
            <><Check className="w-3 h-3 text-green-400" /> Copied</>
          ) : (
            <><Copy className="w-3 h-3" /> Copy</>
          )}
        </button>
      </div>

      <SyntaxHighlighter
        language={language}
        style={oneDark}
        customStyle={{
          margin: 0,
          padding: '0.75rem 1rem',
          background: 'transparent',
          fontSize: '0.75rem',
          lineHeight: '1.7',
        }}
        wrapLines
        lineProps={(lineNumber) => ({
          style: {
            backgroundColor: highlight.includes(lineNumber)
              ? 'rgba(59, 130, 246, 0.1)'
              : 'transparent',
            borderLeft: highlight.includes(lineNumber)
              ? '2px solid #3b82f6'
              : '2px solid transparent',
            paddingLeft: '0.5rem',
            display: 'block',
          },
        })}
        showLineNumbers={code.split('\n').length > 3}
        lineNumberStyle={{
          color: '#475569',
          fontSize: '0.65rem',
          minWidth: '2em',
          paddingRight: '1em',
        }}
      >
        {code}
      </SyntaxHighlighter>
    </div>
  );
}
