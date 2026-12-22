'use client';

import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { MermaidDiagram, MermaidRenderContext } from '@/components/mermaid-diagram';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

type ProjectMarkdownDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  markdown: string;
};

export function ProjectMarkdownDialog({
  open,
  onOpenChange,
  title,
  markdown,
}: ProjectMarkdownDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[85vh] max-w-5xl flex-col gap-0 overflow-hidden p-0 sm:max-w-5xl">
        <DialogHeader className="shrink-0 border-b px-6 py-4 text-left">
          <DialogTitle className="text-xl">{title}</DialogTitle>
        </DialogHeader>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 py-4">
          <MermaidRenderContext.Provider value={open}>
            <div className="prose prose-sm max-w-none dark:prose-invert prose-headings:scroll-mt-4 prose-a:text-primary prose-th:border prose-th:px-2 prose-th:py-1 prose-td:border prose-td:px-2 prose-td:py-1">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  code({ className, children }) {
                    const content = String(children).replace(/\n$/, '');
                    if (className === 'language-mermaid') {
                      return <MermaidDiagram chart={content} />;
                    }
                    return <code className={className}>{children}</code>;
                  },
                  pre({ children }) {
                    return <>{children}</>;
                  },
                }}
              >
                {markdown}
              </ReactMarkdown>
            </div>
          </MermaidRenderContext.Provider>
        </div>
      </DialogContent>
    </Dialog>
  );
}
