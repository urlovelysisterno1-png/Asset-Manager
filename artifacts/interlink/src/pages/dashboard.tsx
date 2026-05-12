import React from "react";
import { Link } from "wouter";
import { useGetDashboardSummary, useGetUpcomingItems, getGetDashboardSummaryQueryKey, getGetUpcomingItemsQueryKey } from "@workspace/api-client-react";
import { LoadingSkeleton } from "@/components/ui/loading-skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BookText, CheckSquare, Bell, Pill, CalendarDays, BotMessageSquare, ChevronRight, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Dashboard() {
  const { data: summary, isLoading: isLoadingSummary } = useGetDashboardSummary({ query: { queryKey: getGetDashboardSummaryQueryKey() } });
  const { data: upcoming, isLoading: isLoadingUpcoming } = useGetUpcomingItems({ query: { queryKey: getGetUpcomingItemsQueryKey() } });

  if (isLoadingSummary || isLoadingUpcoming) {
    return <LoadingSkeleton type="dashboard" />;
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-10">
      <section className="space-y-2">
        <h1 className="text-3xl md:text-4xl font-heading font-bold text-foreground">Good Morning, Daniel</h1>
        <p className="text-muted-foreground text-lg">Here's what's happening today.</p>
      </section>

      {/* Summary Stats */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard 
          icon={BookText} 
          label="Notes" 
          value={summary?.totalNotes || 0} 
          subtext={`${summary?.pinnedNotes || 0} pinned`}
          color="bg-primary/10 text-primary"
          href="/notes"
        />
        <StatCard 
          icon={CheckSquare} 
          label="Tasks" 
          value={summary?.pendingTasks || 0} 
          subtext={`${summary?.completedTasks || 0} completed`}
          color="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
          href="/tasks"
        />
        <StatCard 
          icon={Bell} 
          label="Reminders" 
          value={summary?.activeReminders || 0} 
          subtext="Active now"
          color="bg-amber-500/10 text-amber-600 dark:text-amber-400"
          href="/reminders"
        />
        <StatCard 
          icon={Pill} 
          label="Meds" 
          value={summary?.activeMedications || 0} 
          subtext="Daily active"
          color="bg-accent/10 text-accent"
          href="/medications"
        />
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Quick Actions */}
        <section className="lg:col-span-1 space-y-4">
          <h2 className="text-xl font-heading font-semibold flex items-center gap-2">
            <BotMessageSquare className="w-5 h-5 text-accent" />
            Quick Actions
          </h2>
          <div className="grid gap-3">
            <QuickActionCard 
              icon={BotMessageSquare} 
              label="Chat with Assistant" 
              desc="Ask questions or organize your day"
              href="/ai"
              primary
            />
            <QuickActionCard 
              icon={BookText} 
              label="New Note" 
              desc="Jot down a quick thought"
              href="/notes?new=true"
            />
            <QuickActionCard 
              icon={CheckSquare} 
              label="Add Task" 
              desc="Create a new to-do item"
              href="/tasks?new=true"
            />
          </div>
        </section>

        {/* Upcoming Feed */}
        <section className="lg:col-span-2 space-y-4">
          <h2 className="text-xl font-heading font-semibold flex items-center gap-2">
            <Clock className="w-5 h-5 text-primary" />
            Upcoming Next 24 Hours
          </h2>
          
          <Card className="bg-card/50 backdrop-blur-md border-border/50 shadow-sm overflow-hidden">
            <CardContent className="p-0 divide-y divide-border/30">
              {(!upcoming?.reminders?.length && !upcoming?.events?.length && !upcoming?.medications?.length) ? (
                <div className="p-8 text-center text-muted-foreground">
                  <p>Nothing upcoming in the next 24 hours.</p>
                  <p className="text-sm mt-1">Enjoy your free time!</p>
                </div>
              ) : (
                <>
                  {upcoming?.events?.map(event => (
                    <div key={`evt-${event.id}`} className="p-4 flex items-center justify-between hover:bg-muted/20 transition-colors">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                          <CalendarDays className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium">{event.title}</p>
                          <p className="text-sm text-muted-foreground">
                            {new Date(event.startAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            {event.location ? ` • ${event.location}` : ''}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                  
                  {upcoming?.reminders?.map(rem => (
                    <div key={`rem-${rem.id}`} className="p-4 flex items-center justify-between hover:bg-muted/20 transition-colors">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-full bg-amber-500/10 flex items-center justify-center shrink-0">
                          <Bell className="w-5 h-5 text-amber-500" />
                        </div>
                        <div>
                          <p className="font-medium">{rem.title}</p>
                          <p className="text-sm text-muted-foreground">
                            {new Date(rem.dueAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}

                  {upcoming?.medications?.map(med => (
                    <div key={`med-${med.id}`} className="p-4 flex items-center justify-between hover:bg-muted/20 transition-colors">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center shrink-0">
                          <Pill className="w-5 h-5 text-accent" />
                        </div>
                        <div>
                          <p className="font-medium">{med.name} • {med.dosage}</p>
                          <p className="text-sm text-muted-foreground">Scheduled today</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </>
              )}
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, subtext, color, href }: any) {
  return (
    <Link href={href}>
      <Card className="bg-card/60 backdrop-blur-sm border-border/50 hover:bg-muted/30 hover:border-primary/30 transition-all cursor-pointer group">
        <CardContent className="p-5 flex flex-col gap-3">
          <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", color)}>
            <Icon className="w-5 h-5" />
          </div>
          <div>
            <p className="text-3xl font-heading font-bold">{value}</p>
            <p className="text-sm font-medium text-foreground">{label}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{subtext}</p>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

function QuickActionCard({ icon: Icon, label, desc, href, primary = false }: any) {
  return (
    <Link href={href}>
      <div className={cn(
        "flex items-center justify-between p-4 rounded-2xl border transition-all cursor-pointer group",
        primary 
          ? "bg-gradient-to-r from-primary/10 to-accent/10 border-primary/20 hover:border-primary/40" 
          : "bg-card/50 backdrop-blur-sm border-border/50 hover:bg-muted/50 hover:border-border"
      )}>
        <div className="flex items-center gap-3">
          <div className={cn(
            "p-2 rounded-lg",
            primary ? "bg-background/50 shadow-sm" : "bg-muted"
          )}>
            <Icon className={cn("w-5 h-5", primary ? "text-primary" : "text-foreground")} />
          </div>
          <div>
            <p className="font-medium text-sm md:text-base">{label}</p>
            <p className="text-xs text-muted-foreground hidden md:block">{desc}</p>
          </div>
        </div>
        <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-foreground group-hover:translate-x-1 transition-all" />
      </div>
    </Link>
  );
}
