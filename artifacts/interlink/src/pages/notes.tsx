import React, { useState } from "react";
import { 
  useListNotes, 
  useCreateNote, 
  useUpdateNote, 
  useDeleteNote, 
  useToggleNotePin,
  getListNotesQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { LoadingSkeleton } from "@/components/ui/loading-skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Pin, Search, Plus, Trash2, Edit3, X, BookText } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { format } from "date-fns";

export default function Notes() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const { data: notes, isLoading } = useListNotes({ search: search || undefined });
  
  const createNote = useCreateNote();
  const updateNote = useUpdateNote();
  const deleteNote = useDeleteNote();
  const togglePin = useToggleNotePin();

  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<Record<string, any> | null>(null);

  // Editor State
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  const handleOpenEditor = (note: Record<string, any> | null = null) => {
    setEditingNote(note);
    setTitle(note?.title || "");
    setContent(note?.content || "");
    setIsEditorOpen(true);
  };

  const handleSave = () => {
    if (!title.trim()) return;
    
    if (editingNote) {
      updateNote.mutate({ id: editingNote.id, data: { title, content } }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListNotesQueryKey() });
          setIsEditorOpen(false);
        }
      });
    } else {
      createNote.mutate({ data: { title, content } }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListNotesQueryKey() });
          setIsEditorOpen(false);
        }
      });
    }
  };

  const handleDelete = (id: number) => {
    deleteNote.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListNotesQueryKey() });
      }
    });
  };

  const handleTogglePin = (id: number) => {
    togglePin.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListNotesQueryKey() });
      }
    });
  };

  if (isLoading && !notes) {
    return <LoadingSkeleton type="list" />;
  }

  const pinnedNotes = notes?.filter(n => n.pinned) || [];
  const otherNotes = notes?.filter(n => !n.pinned) || [];

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-heading font-bold text-foreground">Notes</h1>
          <p className="text-muted-foreground">Capture your thoughts and ideas.</p>
        </div>
        <Button onClick={() => handleOpenEditor()} data-testid="btn-new-note" className="shrink-0 rounded-xl">
          <Plus className="w-4 h-4 mr-2" /> New Note
        </Button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input 
          placeholder="Search notes..." 
          className="pl-9 rounded-xl bg-card/50 backdrop-blur-sm border-border/50"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          data-testid="input-search-notes"
        />
      </div>

      {pinnedNotes.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
            <Pin className="w-4 h-4" /> Pinned
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {pinnedNotes.map(note => (
              <NoteCard 
                key={note.id} 
                note={note} 
                onEdit={() => handleOpenEditor(note)} 
                onDelete={() => handleDelete(note.id)}
                onTogglePin={() => handleTogglePin(note.id)}
              />
            ))}
          </div>
        </div>
      )}

      {otherNotes.length > 0 && (
        <div className="space-y-4">
          {pinnedNotes.length > 0 && (
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mt-8">
              Others
            </h2>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {otherNotes.map(note => (
              <NoteCard 
                key={note.id} 
                note={note} 
                onEdit={() => handleOpenEditor(note)} 
                onDelete={() => handleDelete(note.id)}
                onTogglePin={() => handleTogglePin(note.id)}
              />
            ))}
          </div>
        </div>
      )}

      {(!notes || notes.length === 0) && (
        <div className="text-center py-20 px-4 border border-dashed rounded-2xl bg-card/30">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
            <BookText className="w-8 h-8 text-primary" />
          </div>
          <h3 className="text-xl font-heading font-semibold mb-2">No notes found</h3>
          <p className="text-muted-foreground mb-6 max-w-md mx-auto">
            {search ? "We couldn't find any notes matching your search." : "You haven't created any notes yet. Jot down your first thought!"}
          </p>
          {!search && (
            <Button onClick={() => handleOpenEditor()} data-testid="btn-empty-new-note">
              Create Note
            </Button>
          )}
        </div>
      )}

      <Dialog open={isEditorOpen} onOpenChange={setIsEditorOpen}>
        <DialogContent className="sm:max-w-[600px] rounded-2xl bg-background/95 backdrop-blur-xl">
          <DialogHeader>
            <DialogTitle>{editingNote ? "Edit Note" : "New Note"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Title</Label>
              <Input 
                value={title} 
                onChange={(e) => setTitle(e.target.value)} 
                placeholder="Note Title"
                className="text-lg font-medium"
                data-testid="input-note-title"
              />
            </div>
            <div className="space-y-2">
              <Label>Content</Label>
              <Textarea 
                value={content} 
                onChange={(e) => setContent(e.target.value)} 
                placeholder="Write something..."
                className="min-h-[200px] resize-none"
                data-testid="input-note-content"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditorOpen(false)} data-testid="btn-cancel-note">Cancel</Button>
            <Button onClick={handleSave} disabled={!title.trim() || createNote.isPending || updateNote.isPending} data-testid="btn-save-note">
              {createNote.isPending || updateNote.isPending ? "Saving..." : "Save Note"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function NoteCard({ note, onEdit, onDelete, onTogglePin }: any) {
  return (
    <Card className="group bg-card/60 backdrop-blur-sm border-border/50 hover:bg-card/80 transition-all flex flex-col h-[200px] overflow-hidden">
      <CardContent className="p-5 flex flex-col h-full gap-2 relative">
        <div className="flex items-start justify-between gap-4">
          <h3 className="font-heading font-semibold text-lg line-clamp-1">{note.title}</h3>
          <button 
            onClick={onTogglePin} 
            className="text-muted-foreground hover:text-foreground shrink-0"
            data-testid={`btn-pin-note-${note.id}`}
          >
            <Pin className={`w-4 h-4 ${note.pinned ? 'fill-current text-primary' : ''}`} />
          </button>
        </div>
        
        <p className="text-sm text-muted-foreground line-clamp-4 flex-1 whitespace-pre-wrap">
          {note.content}
        </p>
        
        <div className="flex items-center justify-between mt-auto pt-2 border-t border-border/30">
          <span className="text-xs text-muted-foreground">
            {format(new Date(note.updatedAt), "MMM d, yyyy")}
          </span>
          
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={onEdit} data-testid={`btn-edit-note-${note.id}`}>
              <Edit3 className="w-3.5 h-3.5" />
            </Button>
            <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:text-destructive hover:bg-destructive/10" onClick={onDelete} data-testid={`btn-delete-note-${note.id}`}>
              <Trash2 className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
