import { TEST_CHANNEL, APP_VERSION } from "@/lib/updates/channel";
import { BUILD_NOTES } from "@/lib/updates/build-notes";
import { compareVersions } from "@/lib/updates/github";
import { obtainiumLink, useUpdates } from "@/lib/updates/store";
import { useWorkspace } from "@/lib/workspace/store";

export function UpdatesPane() {
  const repo = useUpdates((s) => s.repo);
  const release = useUpdates((s) => s.release);
  const error = useUpdates((s) => s.error);
  const busy = useUpdates((s) => s.busy);
  const check = useUpdates((s) => s.check);
  const dismiss = useUpdates((s) => s.dismiss);
  const link = repo ? obtainiumLink() : null;
  if (!TEST_CHANNEL) return null;
  const newer = release ? compareVersions(release.tag, APP_VERSION) > 0 : false;
  return (
    <div className="flex flex-col gap-3 px-4 py-4">
      <p className="text-sm text-primary">Test build {APP_VERSION}. Remove this screen before the Play Store.</p>
      <p className="whitespace-pre-wrap text-sm leading-6">{BUILD_NOTES}</p>
      <p className="text-sm leading-6">{repo ? `Releases: ${repo}` : "No GitHub repository yet. Say updates from owner/repo."}</p>
      {error && <p className="text-sm text-accent">{error}</p>}
      {release && (
        <article className="rounded-2xl bg-surface px-4 py-3">
          <h3 className="text-base">{release.title}</h3>
          <p className="text-sm text-muted">
            {release.tag}
            {release.prerelease ? " · prerelease" : ""}
            {release.publishedAt ? ` · ${new Date(release.publishedAt).toLocaleString()}` : ""}
          </p>
          <p className="mt-2 whitespace-pre-wrap text-sm leading-6">{release.notes || "This release has no notes."}</p>
          <p className="mt-2 text-sm">{release.apkUrl ? `Install file: ${release.apkName}` : "No hermes-secretary install file on this release yet."}</p>
          {newer && <p className="mt-2 text-sm text-primary">This tag is newer than the web build on this page.</p>}
          <div className="mt-2 flex flex-wrap gap-2">
            {release.htmlUrl && (
              <a className="inline-flex min-h-11 items-center text-sm text-primary" href={release.htmlUrl}>
                Open the release
              </a>
            )}
            {release.apkUrl && (
              <a className="inline-flex min-h-11 items-center text-sm text-primary" href={release.apkUrl}>
                Download the APK
              </a>
            )}
            <button type="button" className="min-h-11 rounded-full px-3 text-sm text-muted" onClick={() => dismiss(release.tag)}>
              Hide this tag
            </button>
          </div>
        </article>
      )}
      <div className="flex flex-wrap gap-2">
        <button type="button" className="min-h-11 rounded-full bg-primary px-4 text-sm text-bg disabled:opacity-50" disabled={busy || !repo} onClick={() => void check(true)}>
          {busy ? "Checking" : "Check releases"}
        </button>
        {link && (
          <a className="inline-flex min-h-11 items-center rounded-full border border-line px-4 text-sm" href={link}>
            Add in Obtainium
          </a>
        )}
      </div>
      <p className="text-sm text-muted">Obtainium installs the file. Android still checks the signature. This page never holds a GitHub token. The same install file, for Android and Chromebook, is also under Connections.</p>
    </div>
  );
}

export function UpdateBanner() {
  const release = useUpdates((s) => s.release);
  const dismissed = useUpdates((s) => s.dismissedTag);
  const setRail = useWorkspace((s) => s.setRail);
  const setShell = useWorkspace((s) => s.setShell);
  if (!TEST_CHANNEL || !release || release.tag === dismissed) return null;
  if (compareVersions(release.tag, APP_VERSION) <= 0) return null;
  return (
    <button
      type="button"
      className="mx-4 mb-2 min-h-11 rounded-2xl bg-surface px-4 text-left text-sm"
      onClick={() => {
        setShell("redesign");
        setRail("updates");
      }}
    >
      Test release {release.tag} is newer than this page. Open updates.
    </button>
  );
}
