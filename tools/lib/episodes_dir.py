"""Episodes-dir resolver (TASK-006). Episode CONTENT lives outside git, in a folder next to the repo.

  episodes root :  env EXPLAINER_EPISODES_DIR, else <repo>/../explainer-episodes
  one episode   :  <root>/<episode id>            (e.g. ep01-load-balancer)

Legacy EP01 scripts also honour EXPLAINER_EPISODE_DIR (one episode's full path); regen.py sets it from --episode-dir so
every sub-script reads and writes the same episode. Fails with a clear message if the folder is missing.
Mirror of tools/lib/episodes-dir.mjs (used by packages/studio) - keep the two in step.
"""
import os

REPO = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))


def episodes_root():
    root = os.environ.get("EXPLAINER_EPISODES_DIR") or os.path.join(REPO, "..", "explainer-episodes")
    root = os.path.normpath(os.path.abspath(root))
    if not os.path.isdir(root):
        raise SystemExit(f"Episodes folder not found: {root}\n"
                         f"Create it, or point EXPLAINER_EPISODES_DIR at it (default: <repo>/../explainer-episodes).")
    return root


def episode_dir(episode_id=None):
    """Full path of one episode folder. `episode_id` may also already be a path to an existing folder."""
    explicit = os.environ.get("EXPLAINER_EPISODE_DIR")
    if episode_id is None and explicit:
        return os.path.normpath(os.path.abspath(explicit))
    eid = episode_id or "ep01-load-balancer"
    if os.path.isdir(eid):
        return os.path.normpath(os.path.abspath(eid))
    d = os.path.join(episodes_root(), eid)
    if not os.path.isdir(d):
        raise SystemExit(f"Episode folder not found: {d}")
    return d


def legacy_dir(episode_id=None):
    """EP01's legacy data folder: narration.txt, frags.md, vo.json, timing*.json, sim*.json, scenarios.json."""
    return os.path.join(episode_dir(episode_id), "legacy")
