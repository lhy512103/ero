"""Pack rating and order products by the case, then put 64 matching cases on a pallet."""
import json
from pathlib import Path

from polymer_recipes import batch


def recipes(root):
    tags = Path(root) / "src/main/resources/data/iuce/tags/item/rating"
    products = dict.fromkeys(ref for tier in (3, 4)
                             for ref in json.loads((tags / f"star_{tier}.json").read_text(encoding="utf8"))["values"])
    for product in products:
        variant = {"minecraft:custom_data": {"Product": product}}
        suffix = product.split(":", 1)[1]
        case_name, case = batch("case_packer", suffix, 40, 48,
                                inputs=((product, 64), ("crate", 1)), outputs=(("packed_case", 1),))
        case["items"][1]["item"] = {
            "neoforge:ingredient_type": "neoforge:compound",
            "children": [
                {"neoforge:ingredient_type": "neoforge:components", "items": "iuce:crate",
                 "components": {"!minecraft:container": {}}},
                {"neoforge:ingredient_type": "neoforge:components", "items": "iuce:crate",
                 "components": {"minecraft:container": []}},
            ],
        }
        case["results"][0]["components"] = variant
        yield case_name, case
        pallet_name, pallet = batch("palletizer", suffix, 100, 192,
                                   inputs=(("packed_case", 64), ("plastic_tray", 1), ("stretch_wrap", 1)),
                                   outputs=(("packed_pallet", 1),), utilities=("air",))
        pallet["items"][0]["item"] = {
            "neoforge:ingredient_type": "neoforge:components", "items": "iuce:packed_case", "components": variant,
        }
        pallet["results"][0]["components"] = variant
        yield pallet_name, pallet
