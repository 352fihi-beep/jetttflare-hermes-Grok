import { useEffect, useState } from "react";
import { downloadBackup, restoreBackup } from "@/lib/desk/backup";
import { CHROMEBOOK_APK, PHONE_APK, apkOnThisHost, apkUrl, thisMachine, type MachineKind } from "@/lib/desk/machine";
import { routeLine, useRoute } from "@/lib/desk/route";
import { APP_VERSION, TEST_CHANNEL } from "@/lib/updates/channel";
import { obtainiumDirectHref } from "@/lib/updates/github";

export function DeskCare() {
  const route = useRoute((s) => s.route);
  const [kind, setKind] = useState<MachineKind>("desktop");
  const [hosted, setHosted] = useState(false);
  const [restoreError, setRestoreError] = useState("");
  useEffect(() => {
    setKind(thisMachine());
    setHosted(apkOnThisHost());
  }, []);
  return (
    <section className="flex flex-col gap-3">
      <h3 className="font-sans text-lg">Answers</h3>
      <p className="text-sm leading-6">{routeLine(route)}</p>
      <p className="text-sm leading-6 text-muted">Words is a normal chat. Scene is the moving picture. The screen stays awake only while a reminder is on and this tab is open. This page cannot start a virtual machine.</p>
      <h3 className="font-sans text-lg">Save this desk</h3>
      <button type="button" className="min-h-11 self-start rounded-full bg-primary px-4 text-sm text-bg" onClick={downloadBackup}>
        Save a copy
      </button>
      <label className="text-sm">
        Put a copy back
        <input
          type="file"
          accept="application/json,.json"
          className="mt-1 block w-full text-sm"
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (!file) return;
            void file.text().then((text) => {
              try {
                restoreBackup(text);
              } catch {
                setRestoreError("That file is not a desk backup. Nothing was replaced.");
              }
            });
          }}
        />
      </label>
      {restoreError && <p className="text-sm text-accent">{restoreError}</p>}
      <p className="text-sm text-muted">The copy keeps chats, notes, and reminders on this browser. Secret values are names only.</p>
      {TEST_CHANNEL && (
        <>
          <h3 className="font-sans text-lg">Add it to a phone or a Chromebook</h3>
          <p className="text-sm leading-6">
            {kind === "chromebook"
              ? "You are on a Chromebook. Use the Chromebook button. It is the same app as the phone button."
              : kind === "android"
                ? "You are on a phone. Use the phone button. The Chromebook button is the same app."
                : "Use Phone on a phone and Chromebook on a Chromebook. They are the same app."}
            {" "}The first time it opens, paste this desk’s address. It does not start a virtual machine.
          </p>
          {hosted ? (
            <p className="text-sm leading-6">After it is installed, Keep it updated watches this file and replaces it when the file changes.</p>
          ) : (
            <p className="text-sm leading-6">This address is only on this computer. A phone or Chromebook cannot install from it. Open the published desk, then use the same two buttons.</p>
          )}
          <div className="flex flex-wrap gap-2">
            <a className="inline-flex min-h-11 items-center rounded-full bg-primary px-4 text-sm text-bg" href={`/${PHONE_APK}`} download={PHONE_APK}>
              Phone
            </a>
            <a className="inline-flex min-h-11 items-center rounded-full border border-line px-4 text-sm" href={`/${CHROMEBOOK_APK}`} download={CHROMEBOOK_APK}>
              Chromebook
            </a>
            {hosted && (
              <a className="inline-flex min-h-11 items-center rounded-full border border-line px-4 text-sm" href={obtainiumDirectHref(apkUrl())}>
                Keep it updated
              </a>
            )}
          </div>
          <p className="text-sm text-muted">Test build {APP_VERSION}. These files come off before a public store listing.</p>
        </>
      )}
    </section>
  );
}
