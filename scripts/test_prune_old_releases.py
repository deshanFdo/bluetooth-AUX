import unittest

from prune_old_releases import parse_semver_tag, select_tags_to_prune


class PruneOldReleasesTests(unittest.TestCase):
    def test_current_1_4_series_prunes_older_patches_and_keeps_milestones(self) -> None:
        tags = [
            "v1.0.0", "v1.0.1", "v1.0.2",
            "v1.1.0", "v1.1.1", "v1.1.2",
            "v1.2.0", "v1.2.1",
            "v1.3.0", "v1.3.1", "v1.3.2", "v1.3.3",
            "v1.4.0", "v1.4.1",
        ]
        active, kept, to_delete = select_tags_to_prune(tags)

        self.assertEqual((1, 4), active)
        self.assertEqual(
            ["v1.0.0", "v1.1.0", "v1.2.0", "v1.3.0", "v1.4.0", "v1.4.1"],
            kept,
        )
        self.assertEqual(
            ["v1.0.1", "v1.0.2", "v1.1.1", "v1.1.2", "v1.2.1", "v1.3.1", "v1.3.2", "v1.3.3"],
            to_delete,
        )

    def test_moving_to_1_5_prunes_1_4_patches_keeping_only_1_4_0(self) -> None:
        tags = [
            "v1.2.0", "v1.3.0",
            "v1.4.0", "v1.4.1", "v1.4.2",
            "v1.5.0",
        ]
        active, kept, to_delete = select_tags_to_prune(tags)

        self.assertEqual((1, 5), active)
        self.assertEqual(["v1.2.0", "v1.3.0", "v1.4.0", "v1.5.0"], kept)
        self.assertEqual(["v1.4.1", "v1.4.2"], to_delete)

    def test_protected_or_non_semver_tags_are_never_pruned(self) -> None:
        self.assertIsNone(parse_semver_tag("v1.4.0-beta1"))
        tags = ["v1.2.0", "v1.2.1", "v1.3.0", "release-notes"]
        active, kept, to_delete = select_tags_to_prune(tags, protected_tags={"v1.2.1"})

        self.assertEqual((1, 3), active)
        self.assertEqual(["v1.2.0", "v1.2.1", "v1.3.0"], kept)
        self.assertEqual([], to_delete)


if __name__ == "__main__":
    unittest.main()
