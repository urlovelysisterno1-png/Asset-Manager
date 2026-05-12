import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Layout } from "@/components/layout";
import { ThemeProvider } from "next-themes";
import { AlarmModal } from "@/components/alarm-modal";
import { useAlarmManager } from "@/hooks/use-alarm-manager";
import { resumeAudioContext } from "@/lib/ringtone";
import NotFound from "@/pages/not-found";

import Dashboard from "@/pages/dashboard";
import Notes from "@/pages/notes";
import Reminders from "@/pages/reminders";
import Medications from "@/pages/medications";
import Tasks from "@/pages/tasks";
import Calendar from "@/pages/calendar";
import AiAssistant from "@/pages/ai-assistant";
import Settings from "@/pages/settings";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: false,
    },
  },
});

function AlarmController() {
  const { activeAlarm, dismiss, snooze } = useAlarmManager();

  if (!activeAlarm) return null;
  return <AlarmModal alarm={activeAlarm} onDismiss={dismiss} onSnooze={snooze} />;
}

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/notes" component={Notes} />
        <Route path="/reminders" component={Reminders} />
        <Route path="/medications" component={Medications} />
        <Route path="/tasks" component={Tasks} />
        <Route path="/calendar" component={Calendar} />
        <Route path="/ai" component={AiAssistant} />
        <Route path="/settings" component={Settings} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
            <AlarmController />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;
