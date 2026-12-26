"""Episodes-dir resolver (TASK-006, TASK-037). Episode CONTENT lives outside git, in a folder next to the repo.

  episodes root :  env EXPLAINER_EPISODES_DIR, else <repo>/../explainer-episodes
  epNN-slug                 :  <root>/system-design/epNN-slug
  claude-course-MM-LL-slug  :  <root>/ai/claude-course/claude-course-MM-LL-slug
  short-NN-slug             :  <root>/shorts/short-NN-slug      (TASK-038: vertical shorts, 1080 x 1920)
  a course                  :  course_dir("claude-developer") = <root>/ai/claude-course/_full-course

Legacy EP01 scripts also honour EXPLAINER_EPISODE_DIR (one episode's full path); regen.py sets it from --episode-dir so
every sub-script reads and writes the same episode. Fails with a clear message if the folder is missing.
Mirror of tools/lib/episode-place.mjs + episodes-dir.mjs (Node, also used by packages/studio) - keep them in step.
"""
import os, re

REPO = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))

EPISODE_ID = re.compile(r"^ep\d{2,}-([a-z0-9]+(?:-[a-z0-9]+)*)$")
LESSON_ID = re.compile(r"^claude-course-(\d{2})-(\d{2})-([a-z0-9]+(?:-[a-z0-9]+)*)$")   # AI course: module, lesson, topic
SHORT_ID = re.compile(r"^short-(\d{2})-([a-z0-9]+(?:-[a-z0-9]+)*)$")   # vertical short: number, topic
PLACES = [(("system-design",), EPISODE_ID), (("ai", "claude-course"), LESSON_ID), (("shorts",), SHORT_ID)]
LOOK = [(), ("system-design",), ("ai",), ("ai", "claude-course"), ("shorts",)]      # an episode must not be in any of these, unless PLACES says so (() = the old top level)
COURSES = {"claude-developer": ("ai", "claude-course", "_full-course")}
ID_HELP = ("an id looks like ep02-caching (epNN-slug), claude-course-02-01-life-of-one-request "
           "(claude-course-MM-LL-slug: module, lesson, topic) or short-01-one-waiter (short-NN-slug), lowercase, hyphens.")


def episodes_root():
    root = os.environ.get("EXPLAINER_EPISODES_DIR") or os.path.join(REPO, "..", "explainer-episodes")
    root = os.path.normpath(os.path.abspath(root))
    if not os.path.isdir(root):
        raise SystemExit(f"Episodes folder not found: {root}\n"
                         f"Create it, or point EXPLAINER_EPISODES_DIR at it (default: <repo>/../explainer-episodes).")
    return root


def episode_home(eid):
    """the folder where this id belongs (it may not exist yet)"""
    for place, rule in PLACES:
        if rule.match(eid):
            return os.path.join(episodes_root(), *place, eid)
    raise SystemExit(f'No folder rule for "{eid}": {ID_HELP}')


def episode_copies(eid):
    """every existing folder with this id, in the right place or not"""
    return [p for d in LOOK if os.path.isdir(p := os.path.join(episodes_root(), *d, eid))]


def find_episode(eid):
    """the existing folder of this id; stops when it is missing, in the wrong place, or there twice"""
    home, found = episode_home(eid), episode_copies(eid)
    if len(found) > 1:
        raise SystemExit(f"Episode {eid} exists in {len(found)} places, keep only {home}:\n  " + "\n  ".join(found))
    if not found:
        raise SystemExit(f"Episode folder not found: {home}")
    if found[0] != home:
        raise SystemExit(f"Episode {eid} is in the wrong place: {found[0]}\nMove it to {home}")
    return home


def episode_dir(episode_id=None):
    """Full path of one episode folder. `episode_id` may also already be a path to an existing folder."""
    explicit = os.environ.get("EXPLAINER_EPISODE_DIR")
    if episode_id is None and explicit:
        return os.path.normpath(os.path.abspath(explicit))
    eid = episode_id or "ep01-load-balancer"
    if os.path.isdir(eid):
        return os.path.normpath(os.path.abspath(eid))
    return find_episode(eid)


def course_dir(course_id):
    """the folder of a course's joined video: course.yaml, final/, queue-log.md"""
    if course_id not in COURSES:
        raise SystemExit(f'Unknown course "{course_id}" (known: {", ".join(COURSES)})')
    return os.path.join(episodes_root(), *COURSES[course_id])


def legacy_dir(episode_id=None):
    """EP01's legacy data folder: script.md, narration.txt, frags.md (history only)."""
    return os.path.join(episode_dir(episode_id), "legacy")
