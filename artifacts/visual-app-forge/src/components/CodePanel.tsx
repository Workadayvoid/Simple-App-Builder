import React, { useEffect, useRef } from 'react';
import Prism from 'prismjs';
import 'prismjs/components/prism-jsx';
import 'prismjs/components/prism-typescript';
import 'prismjs/components/prism-tsx';
import 'prismjs/themes/prism-tomorrow.css';

interface CodePanelProps {
  code: string;
}

export function CodePanel({ code }: CodePanelProps) {
  const codeRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (codeRef.current) {
      Prism.highlightElement(codeRef.current);
    }
  }, [code]);

  return (
    <div className="w-full h-full overflow-auto bg-[#1d1f21] rounded-xl border border-border/50 shadow-inner">
      <pre className="!bg-transparent !m-0 !p-4 !text-sm">
        <code ref={codeRef} className="language-tsx font-mono leading-relaxed">
          {code}
        </code>
      </pre>
    </div>
  );
}
