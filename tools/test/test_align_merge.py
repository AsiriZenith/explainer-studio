"""python -m unittest discover tools/test   (TASK-029: `align --scenes` merges into the existing alignment.json)"""
import importlib.util, os, sys, unittest

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "lib"))
spec = importlib.util.spec_from_file_location("studio_py", os.path.join(HERE, "..", "studio.py"))
studio = importlib.util.module_from_spec(spec)
spec.loader.exec_module(studio)

ORDER = ["S01", "S02", "S03", "S04"]


def sc(i, tag="old"):
    return {"id": i, "title": i, "words": [{"w": tag}], "stats": {}}


class MergeAlignment(unittest.TestCase):
    def test_named_scene_is_replaced_the_rest_is_kept(self):
        old = {"episode": "e", "model": "m", "scenes": [sc("S01"), sc("S03"), sc("S04")], "skipped": []}
        new = {"episode": "e", "model": "m", "scenes": [sc("S03", "new")], "skipped": []}
        doc = studio.merge_alignment(old, new, ORDER, {"S03"})
        self.assertEqual([s["id"] for s in doc["scenes"]], ["S01", "S03", "S04"])
        self.assertEqual(doc["scenes"][1]["words"][0]["w"], "new")
        self.assertEqual(doc["scenes"][0]["words"][0]["w"], "old")

    def test_new_scene_is_inserted_in_script_order(self):
        old = {"episode": "e", "model": "m", "scenes": [sc("S01"), sc("S04")], "skipped": []}
        new = {"episode": "e", "model": "m", "scenes": [sc("S03", "new")], "skipped": []}
        doc = studio.merge_alignment(old, new, ORDER, {"S03"})
        self.assertEqual([s["id"] for s in doc["scenes"]], ["S01", "S03", "S04"])

    def test_skipped_list_follows_the_replaced_scenes(self):
        old = {"episode": "e", "model": "m", "scenes": [sc("S01")], "skipped": [{"id": "S02", "reason": "none"}, {"id": "S03", "reason": "missing"}]}
        new = {"episode": "e", "model": "m", "scenes": [sc("S03", "new")], "skipped": []}
        doc = studio.merge_alignment(old, new, ORDER, {"S03"})
        self.assertEqual([s["id"] for s in doc["skipped"]], ["S02"])      # S03 is aligned now; S02 stays skipped


if __name__ == "__main__":
    unittest.main()
