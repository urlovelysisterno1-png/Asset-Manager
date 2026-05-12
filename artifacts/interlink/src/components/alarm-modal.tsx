import { useEffect, useRef } from "react";
import { format } from "date-fns";
import { Bell, CalendarDays, X, AlarmClock, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { startRingtone, stopRingtone } from "@/lib/ringtone";
import type { AlarmItem } from "@/hooks/use-alarm-manager";

interface AlarmModalProps {
  alarm: AlarmItem;
  onDismiss: () => void;
  onSnooze: () => void;
}

export function AlarmModal({ alarm, onDismiss, onSnooze }: AlarmModalProps) {
  const startedRef = useRef(false);

  useEffect(() => {
    if (!startedRef.current) {
      startedRef.current = true;
      startRingtone();
    }
    return () => {
      stopRingtone();
      startedRef.current = false;
    };
  }, [alarm.id]);

  const handleDismiss = () => {
    stopRingtone();
    onDismiss();
  };

  const handleSnooze = () => {
    stopRingtone();
    onSnooze();
  };

  const isEvent = alarm.type === "event";
  const minutesUntil = Math.max(0, Math.round((alarm.dueAt.getTime() - Date.now()) / 60000));

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
      data-testid="alarm-modal-overlay"
    >
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300"
        onClick={handleDismiss}
      />

      <div
        className="relative w-full max-w-sm animate-in zoom-in-90 slide-in-from-bottom-4 duration-400"
        data-testid="alarm-modal"
      >
        <div className="relative overflow-hidden rounded-3xl border border-white/20 bg-gradient-to-br from-primary/90 via-primary to-accent/80 shadow-2xl shadow-primary/40 text-white">

          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute -top-8 -right-8 w-40 h-40 rounded-full bg-white/10 blur-2xl animate-pulse" />
            <div className="absolute -bottom-8 -left-8 w-32 h-32 rounded-full bg-accent/30 blur-2xl animate-pulse" style={{ animationDelay: "1s" }} />
          </div>

          <div className="relative p-6 flex flex-col items-center text-center gap-5">

            <div className="relative">
              <div className="w-20 h-20 rounded-full bg-white/20 flex items-center justify-center shadow-lg ring-4 ring-white/30">
                {isEvent ? (
                  <CalendarDays className="w-10 h-10 text-white alarm-ring" />
                ) : (
                  <Bell className="w-10 h-10 text-white alarm-ring" />
                )}
              </div>
              <span className="absolute -top-1 -right-1 flex h-5 w-5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-300 opacity-75" />
                <span className="relative inline-flex rounded-full h-5 w-5 bg-amber-400 border-2 border-white" />
              </span>
            </div>

            <div className="space-y-1">
              <p className="text-white/70 text-xs font-medium uppercase tracking-widest">
                {isEvent ? "Meeting Reminder" : "Reminder"}
              </p>
              <h2 className="text-2xl font-heading font-bold text-white leading-tight">
                {alarm.title}
              </h2>
              {alarm.description && (
                <p className="text-white/80 text-sm mt-1">{alarm.description}</p>
              )}
            </div>

            <div className="flex items-center gap-3 w-full justify-center">
              <div className="flex items-center gap-1.5 bg-white/20 rounded-full px-3 py-1.5">
                <Clock className="w-3.5 h-3.5 text-white/80" />
                <span className="text-sm font-medium text-white">
                  {format(alarm.dueAt, "h:mm a")}
                </span>
              </div>
              {minutesUntil <= 1 ? (
                <div className="flex items-center gap-1.5 bg-amber-400/30 border border-amber-300/40 rounded-full px-3 py-1.5">
                  <AlarmClock className="w-3.5 h-3.5 text-amber-200" />
                  <span className="text-sm font-semibold text-amber-100">
                    {minutesUntil === 0 ? "Starting now" : "In 1 min"}
                  </span>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 bg-white/20 rounded-full px-3 py-1.5">
                  <AlarmClock className="w-3.5 h-3.5 text-white/80" />
                  <span className="text-sm font-medium text-white">
                    In {minutesUntil} min
                  </span>
                </div>
              )}
            </div>

            <div className="w-full flex gap-3 pt-2">
              <Button
                variant="ghost"
                className="flex-1 h-12 rounded-2xl bg-white/20 hover:bg-white/30 text-white border border-white/20 font-semibold text-sm backdrop-blur-sm transition-all"
                onClick={handleSnooze}
                data-testid="btn-alarm-snooze"
              >
                <AlarmClock className="w-4 h-4 mr-2" />
                Snooze 5 min
              </Button>
              <Button
                className="flex-1 h-12 rounded-2xl bg-white text-primary hover:bg-white/90 font-bold text-sm shadow-lg shadow-black/20 transition-all"
                onClick={handleDismiss}
                data-testid="btn-alarm-dismiss"
              >
                <X className="w-4 h-4 mr-2" />
                Dismiss
              </Button>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes alarm-ring {
          0%, 100% { transform: rotate(-12deg); }
          25% { transform: rotate(12deg); }
          50% { transform: rotate(-8deg); }
          75% { transform: rotate(8deg); }
        }
        .alarm-ring {
          animation: alarm-ring 0.5s ease-in-out infinite;
          transform-origin: top center;
        }
      `}</style>
    </div>
  );
}
