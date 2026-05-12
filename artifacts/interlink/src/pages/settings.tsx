import React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useTheme } from "next-themes";
import { Monitor, Bell, Moon, Sun, Type, User } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Settings() {
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();

  const handleSave = () => {
    toast({
      title: "Settings saved",
      description: "Your preferences have been updated.",
    });
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-10 max-w-3xl">
      <div>
        <h1 className="text-3xl font-heading font-bold text-foreground">Settings</h1>
        <p className="text-muted-foreground">Manage your account and preferences.</p>
      </div>

      <div className="grid gap-6">
        <Card className="bg-card/60 backdrop-blur-sm border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <User className="w-5 h-5 text-primary" /> Profile
            </CardTitle>
            <CardDescription>Update your personal information.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Display Name</Label>
              <Input defaultValue="Daniel" />
            </div>
            <div className="space-y-2">
              <Label>Email Address</Label>
              <Input defaultValue="daniel@example.com" type="email" />
            </div>
            <Button onClick={handleSave} className="mt-2">Update Profile</Button>
          </CardContent>
        </Card>

        <Card className="bg-card/60 backdrop-blur-sm border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Monitor className="w-5 h-5 text-primary" /> Appearance
            </CardTitle>
            <CardDescription>Customize how InterLink looks on your device.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-base">Dark Mode</Label>
                <p className="text-sm text-muted-foreground">Switch between light and dark themes.</p>
              </div>
              <div className="flex items-center gap-2">
                <Sun className="w-4 h-4 text-muted-foreground" />
                <Switch 
                  checked={theme === 'dark'} 
                  onCheckedChange={(c) => setTheme(c ? 'dark' : 'light')} 
                />
                <Moon className="w-4 h-4 text-muted-foreground" />
              </div>
            </div>
            
            <div className="flex items-center justify-between pt-4 border-t border-border/30">
              <div className="space-y-0.5">
                <Label className="text-base">Large Text</Label>
                <p className="text-sm text-muted-foreground">Increase font size for better readability.</p>
              </div>
              <Switch />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card/60 backdrop-blur-sm border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Bell className="w-5 h-5 text-primary" /> Notifications
            </CardTitle>
            <CardDescription>Choose what you want to be notified about.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label className="font-normal cursor-pointer" htmlFor="notif-meds">Medication Reminders</Label>
              <Switch id="notif-meds" defaultChecked />
            </div>
            <div className="flex items-center justify-between">
              <Label className="font-normal cursor-pointer" htmlFor="notif-events">Calendar Events</Label>
              <Switch id="notif-events" defaultChecked />
            </div>
            <div className="flex items-center justify-between">
              <Label className="font-normal cursor-pointer" htmlFor="notif-tasks">Task Deadlines</Label>
              <Switch id="notif-tasks" defaultChecked />
            </div>
            <div className="flex items-center justify-between">
              <Label className="font-normal cursor-pointer" htmlFor="notif-ai">AI Suggestions</Label>
              <Switch id="notif-ai" />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
