import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { useRally } from '../../context/RallyContext';
import { NotificationType } from '../../domain/enums';

export const ToastHost: React.FC = () => {
  const { toasts, dismissToast } = useRally();

  return (
    <div
      className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-50 flex flex-col gap-2.5 w-[calc(100vw-2rem)] max-w-sm pointer-events-none"
      aria-live="polite"
    >
      <AnimatePresence>
        {toasts.map((toast) => {
          const isError = toast.type === NotificationType.BOOKING_CANCELLED;
          const isSuccess =
            toast.type === NotificationType.BOOKING_CONFIRMED ||
            toast.type === NotificationType.ORDER_READY;

          const Icon = isError
            ? XCircle
            : isSuccess
              ? CheckCircle2
              : Info;

          const iconColor = isError
            ? 'text-rose-400'
            : isSuccess
              ? 'text-[#C8FF42]'
              : 'text-[#80B947]';

          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
              transition={{ duration: 0.18 }}
              className="pointer-events-auto flex items-start gap-3 rounded-xl bg-[#20262A] border border-white/[0.12] p-4 shadow-2xl"
            >
              <Icon className={`h-5 w-5 shrink-0 mt-0.5 ${iconColor}`} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-[#F5F7F2]">
                  {toast.title}
                </p>
                <p className="mt-0.5 text-xs text-[#8B9498] leading-relaxed">
                  {toast.message}
                </p>
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                className="p-1 text-[#8B9498] hover:text-[#F5F7F2] rounded transition-colors"
                aria-label="Dismiss notification"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};
