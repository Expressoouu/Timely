"use client";

import { Backup } from "@/components/backup";
import { Presets } from "@/components/presets";
import { Sync } from "@/components/sync";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function SettingsPage() {
  return (
    <>
      <Card size="sm">
        <CardHeader>
          <CardTitle>Predefined timers</CardTitle>
          <CardDescription>Shown as cards on the Track page; tap one to start it.</CardDescription>
        </CardHeader>
        <CardContent>
          <Presets />
        </CardContent>
      </Card>
      {process.env.NEXT_PUBLIC_DEXIE_CLOUD_URL && (
        <Card size="sm">
          <CardHeader>
            <CardTitle>Sync</CardTitle>
            <CardDescription>Sign in with the same email on every device.</CardDescription>
          </CardHeader>
          <CardContent>
            <Sync />
          </CardContent>
        </Card>
      )}
      <Card size="sm">
        <CardHeader>
          <CardTitle>Backup</CardTitle>
          <CardDescription>Export regularly; this is also how you restore.</CardDescription>
        </CardHeader>
        <CardContent>
          <Backup />
        </CardContent>
      </Card>
    </>
  );
}
