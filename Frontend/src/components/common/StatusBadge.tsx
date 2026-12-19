import React from 'react';
import { CheckCircle2, Clock, RotateCcw, Send, ShieldCheck } from 'lucide-react';
import { EvaluationStatus } from '../../types/epms';

const STATUS_STYLES: Record<
  EvaluationStatus,
  { bg: string; text: string; border: string; label: string; icon: React.ReactNode }
> = {
  Approved: {
    bg: 'bg-[#e6f6ea]',
    text: 'text-[#1c7c34]',
    border: 'border-[#bfe6c8]',
    label: 'Approved',
    icon: <CheckCircle2 className="w-3.5 h-3.5 text-[#229a42]" />,
  },
  Checked: {
    bg: 'bg-[#e8f1fd]',
    text: 'text-[#2563eb]',
    border: 'border-[#c4dbf9]',
    label: 'Checked',
    icon: <ShieldCheck className="w-3.5 h-3.5 text-[#2563eb]" />,
  },
  Submitted: {
    bg: 'bg-[#fef6e4]',
    text: 'text-[#b77409]',
    border: 'border-[#f7dfa8]',
    label: 'Submitted',
    icon: <Send className="w-3.5 h-3.5 text-[#d69316]" />,
  },
  Draft: {
    bg: 'bg-slate-100',
    text: 'text-slate-600',
    border: 'border-slate-200',
    label: 'Draft',
    icon: <Clock className="w-3.5 h-3.5 text-slate-500" />,
  },
  ReturnedByManager: {
    bg: 'bg-rose-50',
    text: 'text-rose-700',
    border: 'border-rose-200',
    label: 'Returned (Mgr)',
    icon: <RotateCcw className="w-3.5 h-3.5 text-rose-600" />,
  },
  ReturnedByHR: {
    bg: 'bg-rose-50',
    text: 'text-rose-700',
    border: 'border-rose-200',
    label: 'Returned (HR)',
    icon: <RotateCcw className="w-3.5 h-3.5 text-rose-600" />,
  },
};

export const StatusBadge: React.FC<{ status: EvaluationStatus }> = ({ status }) => {
  const cfg = STATUS_STYLES[status] ?? STATUS_STYLES.Draft;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${cfg.bg} ${cfg.text} ${cfg.border}`}
    >
      {cfg.icon}
      {cfg.label}
    </span>
  );
};
