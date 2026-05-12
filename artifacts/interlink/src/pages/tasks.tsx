import React, { useState } from "react";
import { 
  useListTasks, 
  useCreateTask, 
  useUpdateTask, 
  useDeleteTask,
  useCompleteTask,
  getListTasksQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { LoadingSkeleton } from "@/components/ui/loading-skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CheckSquare, Plus, Trash2, Edit3, Check } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function Tasks() {
  const queryClient = useQueryClient();
  const { data: tasks, isLoading } = useListTasks({});
  
  const createTask = useCreateTask();
  const updateTask = useUpdateTask();
  const deleteTask = useDeleteTask();
  const completeTask = useCompleteTask();

  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Record<string, any> | null>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<"low"|"medium"|"high">("medium");

  const handleOpenEditor = (item: Record<string, any> | null = null) => {
    setEditingItem(item);
    setTitle(item?.title || "");
    setDescription(item?.description || "");
    setPriority(item?.priority || "medium");
    setIsEditorOpen(true);
  };

  const handleSave = () => {
    if (!title.trim()) return;
    
    if (editingItem) {
      updateTask.mutate({ id: editingItem.id, data: { title, description, priority } }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListTasksQueryKey() });
          setIsEditorOpen(false);
        }
      });
    } else {
      createTask.mutate({ data: { title, description, priority } }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListTasksQueryKey() });
          setIsEditorOpen(false);
        }
      });
    }
  };

  const handleToggle = (item: any) => {
    completeTask.mutate({ id: item.id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListTasksQueryKey() });
      }
    });
  };

  const handleDelete = (id: number) => {
    deleteTask.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListTasksQueryKey() });
      }
    });
  };

  if (isLoading) return <LoadingSkeleton type="list" />;

  const pendingTasks = tasks?.filter(t => !t.completed) || [];
  const completedTasks = tasks?.filter(t => t.completed) || [];

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-heading font-bold text-foreground">Tasks</h1>
          <p className="text-muted-foreground">Stay organized and get things done.</p>
        </div>
        <Button onClick={() => handleOpenEditor()} data-testid="btn-new-task" className="shrink-0 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white">
          <Plus className="w-4 h-4 mr-2" /> New Task
        </Button>
      </div>

      <div className="space-y-4">
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Pending</h2>
        {pendingTasks.length === 0 ? (
          <div className="text-center py-10 px-4 border border-dashed rounded-2xl bg-card/30">
            <p className="text-muted-foreground">No pending tasks. You're all caught up!</p>
          </div>
        ) : (
          <div className="grid gap-3">
            {pendingTasks.map(task => (
              <TaskCard key={task.id} task={task} onEdit={() => handleOpenEditor(task)} onDelete={() => handleDelete(task.id)} onToggle={() => handleToggle(task)} />
            ))}
          </div>
        )}
      </div>

      {completedTasks.length > 0 && (
        <div className="space-y-4 mt-8 opacity-70 hover:opacity-100 transition-opacity">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Completed</h2>
          <div className="grid gap-3">
            {completedTasks.map(task => (
              <TaskCard key={task.id} task={task} onEdit={() => handleOpenEditor(task)} onDelete={() => handleDelete(task.id)} onToggle={() => handleToggle(task)} />
            ))}
          </div>
        </div>
      )}

      <Dialog open={isEditorOpen} onOpenChange={setIsEditorOpen}>
        <DialogContent className="sm:max-w-[425px] rounded-2xl bg-background/95 backdrop-blur-xl">
          <DialogHeader>
            <DialogTitle>{editingItem ? "Edit Task" : "New Task"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Task Title</Label>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="What needs to be done?" data-testid="input-task-title" />
            </div>
            <div className="space-y-2">
              <Label>Description (Optional)</Label>
              <Input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Add details..." />
            </div>
            <div className="space-y-2">
              <Label>Priority</Label>
              <Select value={priority} onValueChange={(v: any) => setPriority(v)}>
                <SelectTrigger data-testid="select-task-priority"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditorOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} className="bg-emerald-600 hover:bg-emerald-700 text-white" disabled={!title.trim() || createTask.isPending || updateTask.isPending} data-testid="btn-save-task">
              {createTask.isPending || updateTask.isPending ? "Saving..." : "Save Task"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function TaskCard({ task, onEdit, onDelete, onToggle }: any) {
  const priorityColors = {
    low: "bg-blue-500/10 text-blue-600",
    medium: "bg-amber-500/10 text-amber-600",
    high: "bg-destructive/10 text-destructive",
  };

  return (
    <Card className={`group transition-all ${task.completed ? 'bg-muted/30 border-transparent' : 'bg-card/60 backdrop-blur-sm border-border/50 hover:bg-card/80'}`}>
      <CardContent className="p-4 flex items-center gap-4">
        <button onClick={onToggle} className={`shrink-0 w-6 h-6 rounded border-2 flex items-center justify-center transition-colors ${task.completed ? 'bg-muted-foreground border-muted-foreground' : 'border-emerald-500 text-emerald-500 hover:bg-emerald-500/10'}`} data-testid={`btn-toggle-task-${task.id}`}>
          {task.completed && <Check className="w-4 h-4 text-white" />}
        </button>
        
        <div className={`flex-1 min-w-0 ${task.completed ? 'opacity-60 line-through' : ''}`}>
          <div className="flex items-center gap-2">
            <p className="font-medium truncate">{task.title}</p>
            {!task.completed && (
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium uppercase ${priorityColors[task.priority as keyof typeof priorityColors]}`}>
                {task.priority}
              </span>
            )}
          </div>
          {task.description && <p className="text-xs text-muted-foreground truncate mt-0.5">{task.description}</p>}
        </div>

        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onEdit} data-testid={`btn-edit-task-${task.id}`}><Edit3 className="w-4 h-4" /></Button>
          <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-destructive/10" onClick={onDelete} data-testid={`btn-delete-task-${task.id}`}><Trash2 className="w-4 h-4" /></Button>
        </div>
      </CardContent>
    </Card>
  );
}
