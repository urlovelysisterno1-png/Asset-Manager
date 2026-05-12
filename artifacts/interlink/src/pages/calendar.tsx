import React, { useState } from "react";
import { 
  useListEvents, 
  useCreateEvent, 
  useUpdateEvent, 
  useDeleteEvent,
  getListEventsQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { LoadingSkeleton } from "@/components/ui/loading-skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CalendarDays, Plus, Trash2, Edit3, MapPin } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { format } from "date-fns";

export default function Calendar() {
  const queryClient = useQueryClient();
  const { data: events, isLoading } = useListEvents({});
  
  const createEvent = useCreateEvent();
  const updateEvent = useUpdateEvent();
  const deleteEvent = useDeleteEvent();

  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Record<string, any> | null>(null);

  const [title, setTitle] = useState("");
  const [location, setLocation] = useState("");
  const [category, setCategory] = useState<"work"|"personal"|"health"|"social"|"other">("personal");
  const [startAt, setStartAt] = useState("");
  const [endAt, setEndAt] = useState("");

  const handleOpenEditor = (item: Record<string, any> | null = null) => {
    setEditingItem(item);
    setTitle(item?.title || "");
    setLocation(item?.location || "");
    setCategory((item?.category as "work"|"personal"|"health"|"social"|"other") || "personal");
    
    if (item?.startAt) {
      setStartAt(new Date(item.startAt).toISOString().slice(0, 16));
      setEndAt(new Date(item.endAt).toISOString().slice(0, 16));
    } else {
      const now = new Date();
      now.setMinutes(now.getMinutes() + 30 - (now.getMinutes() % 30));
      setStartAt(now.toISOString().slice(0, 16));
      now.setHours(now.getHours() + 1);
      setEndAt(now.toISOString().slice(0, 16));
    }
    
    setIsEditorOpen(true);
  };

  const handleSave = () => {
    if (!title.trim() || !startAt || !endAt) return;
    
    const data = { 
      title, 
      location, 
      category, 
      startAt: new Date(startAt).toISOString(), 
      endAt: new Date(endAt).toISOString(),
      allDay: false 
    };
    
    if (editingItem) {
      updateEvent.mutate({ id: editingItem.id, data }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListEventsQueryKey() });
          setIsEditorOpen(false);
        }
      });
    } else {
      createEvent.mutate({ data }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListEventsQueryKey() });
          setIsEditorOpen(false);
        }
      });
    }
  };

  const handleDelete = (id: number) => {
    deleteEvent.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListEventsQueryKey() });
      }
    });
  };

  if (isLoading) return <LoadingSkeleton type="list" />;

  const categoryColors = {
    work: "bg-blue-500/10 text-blue-600 border-blue-500/20",
    personal: "bg-primary/10 text-primary border-primary/20",
    health: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
    social: "bg-amber-500/10 text-amber-600 border-amber-500/20",
    other: "bg-muted text-foreground border-border",
  };

  // Sort events by date
  const sortedEvents = [...(events || [])].sort((a, b) => new Date(a.startAt).getTime() - new Date(b.startAt).getTime());

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-heading font-bold text-foreground">Calendar</h1>
          <p className="text-muted-foreground">Manage your schedule and appointments.</p>
        </div>
        <Button onClick={() => handleOpenEditor()} data-testid="btn-new-event" className="shrink-0 rounded-xl">
          <Plus className="w-4 h-4 mr-2" /> New Event
        </Button>
      </div>

      <div className="space-y-4">
        {sortedEvents.length === 0 ? (
          <div className="text-center py-20 px-4 border border-dashed rounded-2xl bg-card/30">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <CalendarDays className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-xl font-heading font-semibold mb-2">Your calendar is clear</h3>
            <p className="text-muted-foreground mb-6">No upcoming events scheduled.</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {sortedEvents.map(event => (
              <Card key={event.id} className="group bg-card/60 backdrop-blur-sm border-border/50 hover:bg-card/80 transition-all overflow-hidden">
                <div className={`w-1 h-full absolute left-0 top-0 ${categoryColors[event.category as keyof typeof categoryColors].split(' ')[0].replace('/10', '')}`} />
                <CardContent className="p-4 pl-6 flex flex-col md:flex-row gap-4 md:items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium uppercase border ${categoryColors[event.category as keyof typeof categoryColors]}`}>
                        {event.category}
                      </span>
                      <span className="text-sm font-medium text-foreground">
                        {format(new Date(event.startAt), "MMM d, yyyy")}
                      </span>
                    </div>
                    <h3 className="font-heading font-semibold text-lg">{event.title}</h3>
                    <div className="flex flex-col sm:flex-row gap-1 sm:gap-4 mt-1 text-sm text-muted-foreground">
                      <span>{format(new Date(event.startAt), "h:mm a")} - {format(new Date(event.endAt), "h:mm a")}</span>
                      {event.location && (
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5" /> {event.location}
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 justify-end">
                    <Button variant="outline" size="sm" onClick={() => handleOpenEditor(event)} data-testid={`btn-edit-event-${event.id}`}>
                      <Edit3 className="w-4 h-4 mr-2" /> Edit
                    </Button>
                    <Button variant="outline" size="sm" className="text-destructive hover:bg-destructive/10" onClick={() => handleDelete(event.id)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      <Dialog open={isEditorOpen} onOpenChange={setIsEditorOpen}>
        <DialogContent className="sm:max-w-[425px] rounded-2xl bg-background/95 backdrop-blur-xl">
          <DialogHeader><DialogTitle>{editingItem ? "Edit Event" : "New Event"}</DialogTitle></DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Event Title</Label>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="What's happening?" data-testid="input-event-title" />
            </div>
            <div className="space-y-2">
              <Label>Location (Optional)</Label>
              <Input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Where is it?" />
            </div>
            <div className="space-y-2">
              <Label>Category</Label>
              <Select value={category} onValueChange={(v) => setCategory(v as "work"|"personal"|"health"|"social"|"other")}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="work">Work</SelectItem>
                  <SelectItem value="personal">Personal</SelectItem>
                  <SelectItem value="health">Health</SelectItem>
                  <SelectItem value="social">Social</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Start</Label>
                <Input type="datetime-local" value={startAt} onChange={(e) => setStartAt(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>End</Label>
                <Input type="datetime-local" value={endAt} onChange={(e) => setEndAt(e.target.value)} />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditorOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={!title || !startAt || !endAt || createEvent.isPending || updateEvent.isPending} data-testid="btn-save-event">
              Save Event
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
