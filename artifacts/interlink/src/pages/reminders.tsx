import React, { useState } from "react";
import { 
  useListReminders, 
  useCreateReminder, 
  useUpdateReminder, 
  useDeleteReminder, 
  useDismissReminder,
  getListRemindersQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { LoadingSkeleton } from "@/components/ui/loading-skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Bell, Plus, Trash2, Edit3, CheckCircle2, Clock } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { format } from "date-fns";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function Reminders() {
  const queryClient = useQueryClient();
  const { data: reminders, isLoading } = useListReminders({});
  
  const createReminder = useCreateReminder();
  const updateReminder = useUpdateReminder();
  const deleteReminder = useDeleteReminder();
  const dismissReminder = useDismissReminder();

  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Record<string, any> | null>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueAt, setDueAt] = useState("");
  const [repeat, setRepeat] = useState<"none"|"daily"|"weekly"|"monthly">("none");

  const handleOpenEditor = (item: Record<string, any> | null = null) => {
    setEditingItem(item);
    setTitle(item?.title || "");
    setDescription(item?.description || "");
    
    if (item?.dueAt) {
      const d = new Date(item.dueAt);
      setDueAt(d.toISOString().slice(0, 16));
    } else {
      const now = new Date();
      now.setMinutes(now.getMinutes() + 30);
      setDueAt(now.toISOString().slice(0, 16));
    }
    
    setRepeat(item?.repeat || "none");
    setIsEditorOpen(true);
  };

  const handleSave = () => {
    if (!title.trim() || !dueAt) return;
    
    if (editingItem) {
      updateReminder.mutate({ id: editingItem.id, data: { title, description, dueAt: new Date(dueAt).toISOString(), repeat } }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListRemindersQueryKey() });
          setIsEditorOpen(false);
        }
      });
    } else {
      createReminder.mutate({ data: { title, description, dueAt: new Date(dueAt).toISOString(), repeat } }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListRemindersQueryKey() });
          setIsEditorOpen(false);
        }
      });
    }
  };

  const handleDismiss = (item: any) => {
    dismissReminder.mutate({ id: item.id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListRemindersQueryKey() });
      }
    });
  };

  const handleDelete = (id: number) => {
    deleteReminder.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListRemindersQueryKey() });
      }
    });
  };

  if (isLoading) {
    return <LoadingSkeleton type="list" />;
  }

  const activeReminders = reminders?.filter(r => !r.dismissed) || [];
  const dismissedReminders = reminders?.filter(r => r.dismissed) || [];

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-heading font-bold text-foreground">Reminders</h1>
          <p className="text-muted-foreground">Never forget the important things.</p>
        </div>
        <Button onClick={() => handleOpenEditor()} data-testid="btn-new-reminder" className="shrink-0 rounded-xl bg-amber-500 hover:bg-amber-600 text-white">
          <Plus className="w-4 h-4 mr-2" /> New Reminder
        </Button>
      </div>

      <div className="space-y-4">
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
          <Bell className="w-4 h-4" /> Active
        </h2>
        
        {activeReminders.length === 0 ? (
          <div className="text-center py-10 px-4 border border-dashed rounded-2xl bg-card/30">
            <p className="text-muted-foreground">No active reminders.</p>
          </div>
        ) : (
          <div className="grid gap-3">
            {activeReminders.map(reminder => (
              <ReminderCard 
                key={reminder.id} 
                reminder={reminder} 
                onEdit={() => handleOpenEditor(reminder)}
                onDelete={() => handleDelete(reminder.id)}
                onToggle={() => handleDismiss(reminder)}
              />
            ))}
          </div>
        )}
      </div>

      {dismissedReminders.length > 0 && (
        <div className="space-y-4 mt-8 opacity-70 hover:opacity-100 transition-opacity">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" /> Dismissed
          </h2>
          <div className="grid gap-3">
            {dismissedReminders.map(reminder => (
              <ReminderCard 
                key={reminder.id} 
                reminder={reminder} 
                onEdit={() => handleOpenEditor(reminder)}
                onDelete={() => handleDelete(reminder.id)}
                onToggle={() => handleDismiss(reminder)}
              />
            ))}
          </div>
        </div>
      )}

      <Dialog open={isEditorOpen} onOpenChange={setIsEditorOpen}>
        <DialogContent className="sm:max-w-[425px] rounded-2xl bg-background/95 backdrop-blur-xl">
          <DialogHeader>
            <DialogTitle>{editingItem ? "Edit Reminder" : "New Reminder"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Title</Label>
              <Input 
                value={title} 
                onChange={(e) => setTitle(e.target.value)} 
                placeholder="What to remember?"
                data-testid="input-reminder-title"
              />
            </div>
            <div className="space-y-2">
              <Label>Description (Optional)</Label>
              <Input 
                value={description} 
                onChange={(e) => setDescription(e.target.value)} 
                placeholder="Additional details..."
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Date & Time</Label>
                <Input 
                  type="datetime-local" 
                  value={dueAt} 
                  onChange={(e) => setDueAt(e.target.value)} 
                  data-testid="input-reminder-date"
                />
              </div>
              <div className="space-y-2">
                <Label>Repeat</Label>
                <Select value={repeat} onValueChange={(v: any) => setRepeat(v)}>
                  <SelectTrigger data-testid="select-reminder-repeat">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None</SelectItem>
                    <SelectItem value="daily">Daily</SelectItem>
                    <SelectItem value="weekly">Weekly</SelectItem>
                    <SelectItem value="monthly">Monthly</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditorOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} className="bg-amber-500 hover:bg-amber-600 text-white" disabled={!title.trim() || !dueAt || createReminder.isPending || updateReminder.isPending} data-testid="btn-save-reminder">
              {createReminder.isPending || updateReminder.isPending ? "Saving..." : "Save Reminder"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function ReminderCard({ reminder, onEdit, onDelete, onToggle }: any) {
  const isOverdue = !reminder.dismissed && new Date(reminder.dueAt) < new Date();

  return (
    <Card className={`group transition-all ${reminder.dismissed ? 'bg-muted/30 border-transparent' : 'bg-card/60 backdrop-blur-sm border-border/50 hover:bg-card/80'} ${isOverdue ? 'border-destructive/50 shadow-sm shadow-destructive/10' : ''}`}>
      <CardContent className="p-4 flex items-center gap-4">
        <button 
          onClick={onToggle}
          className={`shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${reminder.dismissed ? 'bg-muted-foreground border-muted-foreground' : isOverdue ? 'border-destructive text-destructive' : 'border-amber-500 text-amber-500 hover:bg-amber-500/10'}`}
          data-testid={`btn-toggle-reminder-${reminder.id}`}
        >
          {reminder.dismissed && <CheckCircle2 className="w-4 h-4 text-white" />}
        </button>
        
        <div className={`flex-1 min-w-0 ${reminder.dismissed ? 'opacity-60 line-through' : ''}`}>
          <p className="font-medium truncate">{reminder.title}</p>
          <div className="flex items-center gap-3 text-xs mt-1">
            <span className={`flex items-center gap-1 ${isOverdue ? 'text-destructive font-medium' : 'text-muted-foreground'}`}>
              <Clock className="w-3.5 h-3.5" />
              {format(new Date(reminder.dueAt), "MMM d, h:mm a")}
            </span>
            {reminder.repeat !== 'none' && (
              <span className="text-muted-foreground capitalize">
                • Reapeats {reminder.repeat}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onEdit} data-testid={`btn-edit-reminder-${reminder.id}`}>
            <Edit3 className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10" onClick={onDelete} data-testid={`btn-delete-reminder-${reminder.id}`}>
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
