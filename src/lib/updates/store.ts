import { create } from "zustand";
import { persist } from "zustand/middleware";
import { APP_VERSION, TEST_CHANNEL } from "./channel";
import { obtainiumHref, parseRepo, pickRelease, type GhRelease, type PickedRelease } from "./github";

type UpdateState = {
  repo: string | null;
  includePrerelease: boolean;
  checkedAt: number | null;
  release: PickedRelease | null;
  error: string | null;
  dismissedTag: string | null;
  busy: boolean;
  setRepo: (repo: string | null) => void;
  dismiss: (tag: string) => void;
  check: (force?: boolean) => Promise<string>;
};

const MIN_GAP = 30 * 60 * 1000;

export const useUpdates = create<UpdateState>()(
  persist(
    (set, get) => ({
      repo: null,
      includePrerelease: true,
      checkedAt: null,
      release: null,
      error: null,
      dismissedTag: null,
      busy: false,
      setRepo: (repo) => set({ repo, release: null, error: null, dismissedTag: null }),
      dismiss: (dismissedTag) => set({ dismissedTag }),
      check: async (force) => {
        if (!TEST_CHANNEL) return "This build does not check GitHub releases.";
        const repo = get().repo;
        const parsed = repo ? parseRepo(repo) : null;
        if (!parsed) return "Say updates from owner/repo. I don't have a GitHub releases page yet.";
        if (get().busy) return "Already checking.";
        const checkedAt = get().checkedAt;
        if (!force && checkedAt && Date.now() - checkedAt < MIN_GAP && get().release) {
          return `Still ${get().release?.tag}. I checked a few minutes ago.`;
        }
        set({ busy: true, error: null });
        try {
          const res = await fetch(`https://api.github.com/repos/${parsed.owner}/${parsed.name}/releases?per_page=10`, {
            headers: {
              Accept: "application/vnd.github+json",
              "User-Agent": "hermes-secretary-test",
            },
          });
          if (res.status === 404) {
            set({ busy: false, error: "That repository has no public releases page.", checkedAt: Date.now() });
            return "That repository was not found, or it is private. I don't use a token.";
          }
          if (res.status === 403) {
            set({ busy: false, error: "GitHub rate limit. No token is stored.", checkedAt: Date.now() });
            return "GitHub rate limit. Nothing is stored to get around it.";
          }
          if (!res.ok) {
            set({ busy: false, error: `GitHub answered ${res.status}.`, checkedAt: Date.now() });
            return `GitHub answered ${res.status}.`;
          }
          const body = (await res.json()) as GhRelease[];
          const release = pickRelease(Array.isArray(body) ? body : [], get().includePrerelease);
          set({ busy: false, release, checkedAt: Date.now(), error: release ? null : "No release matched." });
          if (!release) return "No public release on that page yet.";
          const apk = release.apkUrl ? ` Install file: ${release.apkName}.` : " No hermes-secretary install file is attached yet.";
          return `${release.tag}${release.prerelease ? " (prerelease)" : ""}.${apk} Web build here is ${APP_VERSION}.`;
        } catch {
          set({ busy: false, error: "Couldn't reach GitHub.", checkedAt: Date.now() });
          return "Couldn't reach GitHub.";
        }
      },
    }),
    {
      name: "hermes-updates-v1",
      partialize: (state) => ({
        repo: state.repo,
        includePrerelease: state.includePrerelease,
        checkedAt: state.checkedAt,
        release: state.release,
        dismissedTag: state.dismissedTag,
      }),
    },
  ),
);

export function obtainiumLink() {
  const repo = useUpdates.getState().repo;
  const parsed = repo ? parseRepo(repo) : null;
  if (!parsed) return null;
  return obtainiumHref(parsed.owner, parsed.name);
}
