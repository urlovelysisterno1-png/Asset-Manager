import React, { useState } from "react";
import { 
  useListMedications, 
  useCreateMedication, 
  useUpdateMedication, 
  useDeleteMedication,
  useLogMedicationDose,
  getListMedicationsQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { LoadingSkeleton } from "@/components/ui/loading-skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Pill, Plus, Trash2, Edit3, Check } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

export default function Medications() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { data: medications, isLoading } = useListMedications({});
  
  const createMed = useCreateMedication();
  const updateMed = useUpdateMedication();
  const deleteMed = useDeleteMedication();
  const logDose = useLogMedicationDose();

  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Record<string, any> | null>(null);

  const [name, setName] = useState("");
  const [dosage, setDosage] = useState("");
  const [frequency, setFrequency] = useState<"daily"|"twice_daily"|"three_times_daily"|"weekly"|"as_needed">("daily");
  const [times, setTimes] = useState("08:00");

  const handleOpenEditor = (item: Record<string, any> | null = null) => {
    setEditingItem(item);
    setName(item?.name || "");
    setDosage(item?.dosage || "");
    setFrequency((item?.frequency as "daily"|"twice_daily"|"three_times_daily"|"weekly"|"as_needed") || "daily");
    setTimes(item?.times || "08:00");
    setIsEditorOpen(true);
  };

  const handleSave = () => {
    if (!name.trim() || !dosage.trim() || !times.trim()) return;
    
    const data = { name, dosage, frequency, times };
    
    if (editingItem) {
      updateMed.mutate({ id: editingItem.id, data }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListMedicationsQueryKey() });
          setIsEditorOpen(false);
        }
      });
    } else {
      createMed.mutate({ data }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListMedicationsQueryKey() });
          setIsEditorOpen(false);
        }
      });
    }
  };

  const handleDelete = (id: number) => {
    deleteMed.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListMedicationsQueryKey() });
      }
    });
  };

  const handleLogDose = (id: number) => {
    logDose.mutate({ id, data: { takenAt: new Date().toISOString() } }, {
      onSuccess: () => {
        toast({ title: "Dose logged successfully", description: "Your medication has been tracked." });
      }
    });
  };

  if (isLoading) return <LoadingSkeleton type="list" />;

  const activeMeds = medications?.filter(m => m.active) || [];

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-heading font-bold text-foreground">Medications</h1>
          <p className="text-muted-foreground">Track your prescriptions and supplements.</p>
        </div>
        <Button onClick={() => handleOpenEditor()} data-testid="btn-new-med" className="shrink-0 rounded-xl bg-accent hover:bg-accent/90 text-white">
          <Plus className="w-4 h-4 mr-2" /> Add Medication
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {activeMeds.length === 0 ? (
          <div className="col-span-full text-center py-20 px-4 border border-dashed rounded-2xl bg-card/30">
            <div className="w-16 h-16 rounded-full bg-accent/10 flex items-center justify-center mx-auto mb-4">
              <Pill className="w-8 h-8 text-accent" />
            </div>
            <h3 className="text-xl font-heading font-semibold mb-2">No medications added</h3>
            <p className="text-muted-foreground mb-6">Keep track of your health safely in one place.</p>
            <Button onClick={() => handleOpenEditor()} className="bg-accent hover:bg-accent/90 text-white">Add First Medication</Button>
          </div>
        ) : (
          activeMeds.map(med => (
            <Card key={med.id} className="group bg-card/60 backdrop-blur-sm border-border/50 hover:bg-card/80 transition-all">
              <CardContent className="p-5 flex flex-col gap-4">
                <div className="flex justify-between items-start">
                  <div className="flex gap-3">
                    <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center shrink-0">
                      <Pill className="w-5 h-5 text-accent" />
                    </div>
                    <div>
                      <h3 className="font-heading font-semibold text-lg">{med.name}</h3>
                      <p className="text-sm font-medium text-muted-foreground">{med.dosage} • {med.frequency.replace('_', ' ')}</p>
                      <p className="text-xs text-muted-foreground mt-1">Scheduled: {med.times.split(',').join(', ')}</p>
                    </div>
                  </div>
                  <div className="flex opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleOpenEditor(med)}><Edit3 className="w-4 h-4" /></Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-destructive/10" onClick={() => handleDelete(med.id)}><Trash2 className="w-4 h-4" /></Button>
                  </div>
                </div>
                <Button onClick={() => handleLogDose(med.id)} className="w-full bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20 border border-emerald-500/20">
                  <Check className="w-4 h-4 mr-2" /> Log Dose Taken
                </Button>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <Dialog open={isEditorOpen} onOpenChange={setIsEditorOpen}>
        <DialogContent className="sm:max-w-[425px] rounded-2xl bg-background/95 backdrop-blur-xl">
          <DialogHeader><DialogTitle>{editingItem ? "Edit Medication" : "Add Medication"}</DialogTitle></DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Name</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Vitamin C" data-testid="input-med-name" />
            </div>
            <div className="space-y-2">
              <Label>Dosage</Label>
              <Input value={dosage} onChange={(e) => setDosage(e.target.value)} placeholder="e.g. 500mg" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Frequency</Label>
                <Select value={frequency} onValueChange={(v) => setFrequency(v as "daily"|"twice_daily"|"three_times_daily"|"weekly"|"as_needed")}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="daily">Daily</SelectItem>
                    <SelectItem value="twice_daily">Twice Daily</SelectItem>
                    <SelectItem value="three_times_daily">Three Times Daily</SelectItem>
                    <SelectItem value="weekly">Weekly</SelectItem>
                    <SelectItem value="as_needed">As Needed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Times</Label>
                <Input value={times} onChange={(e) => setTimes(e.target.value)} placeholder="08:00,20:00" />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditorOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} className="bg-accent hover:bg-accent/90 text-white" disabled={!name || !dosage || !times || createMed.isPending || updateMed.isPending} data-testid="btn-save-med">
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
