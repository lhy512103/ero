"""Build integrated plant batches from the same on-disk recipes that feed small machines."""
import json
from collections import Counter
from pathlib import Path
from cracker_recipes import integrated_routes
from polymer_plant_routes import polyolefins, chloralkali

def compile_plants(root):
    root = Path(root)
    recipes = root / "src/main/resources/data/iuce/recipe"
    result = {}
    plants = json.loads((root / "tools/content/plants.json").read_text(encoding="utf8"))
    plants["ethylene_cracker"] = dict(integrated_routes())
    plants["polyolefin_complex"] = dict(polyolefins())
    plants["chlor_alkali_vcm_complex"] = dict(chloralkali())
    for plant, routes in plants.items():
        batches = []
        for name, definition in routes.items():
            if "steps" not in definition:
                # A directly specified batch for a process without a small-machine equivalent.
                batches.append(dict(id=name, inputs=definition.get("inputs", {}), outputs=definition.get("outputs", {}),
                                    fluids=definition.get("fluids", {}), products=definition.get("products", {}),
                                    tools=definition.get("tools", {}), energy=definition["energy"],
                                    time=definition["time"], segments=definition.get("segments", []), **{
                                        key: definition[key] for key in ("height", "utilities", "card", "feeds", "outlets")
                                        if key in definition
                                    }))
                continue
            items, fluids, tools = Counter(), Counter(), {}
            separate_inputs, separate_outputs = Counter(), Counter()
            keep_flows = definition.get("keep_flows", ())
            energy = duration = 0
            for step, count in definition["steps"]:
                recipe = json.loads((recipes / (step + ".json")).read_text(encoding="utf8"))
                if recipe["type"] == "iuce:machine":
                    items[recipe["input"]] -= count * recipe.get("input_count", 1)
                    items[recipe["result"]["id"]] += count * recipe["result"].get("count", 1)
                else:
                    for entry in recipe.get("items", []):
                        ref = entry["item"]
                        if isinstance(ref, dict):
                            ref = ref["items"] + str(sorted(ref["components"].items()))
                        items[ref] -= count * entry.get("count", 1)
                    for entry in recipe.get("results", []):
                        ref = entry["id"]
                        if entry.get("components"):
                            ref += str(sorted(entry["components"].items()))
                        items[ref] += count * entry.get("count", 1)
                    for sign, key in [(-1,"fluids"),(1,"fluid_results")]:
                        for entry in recipe.get(key, []):
                            fluid = entry["fluid"]
                            amount = count * entry["amount"]
                            if fluid in keep_flows:
                                (separate_inputs if sign < 0 else separate_outputs)[fluid] += amount
                            else:
                                fluids[fluid] += sign * amount
                    if "catalyst" in recipe:
                        catalyst = recipe["catalyst"]
                        ref = catalyst["item"]
                        tools[ref] = tools.get(ref,0) + count * catalyst.get("damage",0)
                energy += count * recipe["energy"]
                duration += count * recipe["time"]
            # A coloring run preserves its carrier. Record both sides of that transfer.
            feed = definition.get("carrier")
            inputs = {k:-v for k,v in items.items() if v<0}
            outputs = {k:v for k,v in items.items() if v>0}
            if feed:
                inputs[feed] = outputs[feed] = 25
            batch = dict(id=name, inputs=inputs, outputs=outputs,
                fluids={k:-v for k,v in fluids.items() if v<0} | dict(separate_inputs),
                products={k:v for k,v in fluids.items() if v>0} | dict(separate_outputs),
                tools=tools, energy=energy//2, time=duration, segments=definition.get("segments",[]))
            if "utilities" in definition:
                batch["utilities"] = definition["utilities"]
            if "card" in definition:
                batch["card"] = definition["card"]
            batches.append(batch)
        result[plant] = batches
    return result
