#!/usr/bin/env python3
"""Add types to the packaged text-type head without changing what it knows.

The hidden layer and the outputs of the known labels stay as they are; only the outputs of the labels the embeddings
have and the head lacks are fitted, as the mean of one fit per seed. Training all layers again would also move fields that
have nothing to do with the new types.

Usage: python extend_text_type_head.py --embeddings E.jsonl --head text-type-head.json --output trained.json [--seeds 12 13 14]
"""
import argparse
import json
import sys

import numpy as np
import torch

EPOCHS = 30
BATCH = 512
LEARNING_RATE = 1e-2
WEIGHT_DECAY = 1e-4
CLASS_WEIGHT_CAP = 8


def fit(features: torch.Tensor, fixed: torch.Tensor, targets: torch.Tensor, class_weights: torch.Tensor,
        added: int, seed: int) -> tuple[torch.Tensor, torch.Tensor]:
    """Fit the weights and intercepts of the added outputs beside the fixed scores of the known labels."""
    torch.manual_seed(seed)
    layer = torch.nn.Linear(features.shape[1], added)
    optimizer = torch.optim.AdamW(layer.parameters(), lr=LEARNING_RATE, weight_decay=WEIGHT_DECAY)
    for _ in range(EPOCHS):
        permutation = torch.randperm(len(features))
        for start in range(0, len(permutation), BATCH):
            batch = permutation[start: start + BATCH]
            optimizer.zero_grad()
            logits = torch.cat([fixed[batch], layer(features[batch])], dim=1)
            torch.nn.functional.cross_entropy(logits, targets[batch], weight=class_weights).backward()
            optimizer.step()
    return layer.weight.detach(), layer.bias.detach()


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--embeddings", required=True)
    parser.add_argument("--head", required=True)
    parser.add_argument("--output", required=True)
    parser.add_argument("--seeds", type=int, nargs="+", default=[12, 13, 14])
    args = parser.parse_args()

    with open(args.head, encoding="utf8") as handle:
        head = json.load(handle)
    with open(args.embeddings, encoding="utf8") as handle:
        rows = [json.loads(line) for line in handle if line.strip()]
    known = head["labels"]
    added = sorted({row["label"] for row in rows} - set(known))
    if not added:
        raise SystemExit("the embeddings hold no label the head lacks")
    missing = set(known) - {row["label"] for row in rows}
    if missing:
        raise SystemExit(f"the embeddings hold no examples of known labels: {sorted(missing)[:5]}")
    labels = known + added
    index = {label: position for position, label in enumerate(labels)}

    vectors = np.array([row["v"] for row in rows], dtype=np.float32)
    weights, bias = (np.array(head["hidden"][name], dtype=np.float32) for name in ("weights", "bias"))
    hidden = np.maximum(vectors @ weights.T + bias, 0)
    fixed = torch.tensor(hidden @ np.array(head["coef"], dtype=np.float32).T
                         + np.array(head["intercept"], dtype=np.float32))
    features = torch.tensor(hidden)
    targets = torch.tensor([index[row["label"]] for row in rows])
    counts = np.bincount(targets.numpy(), minlength=len(labels))
    class_weights = torch.tensor(np.minimum(CLASS_WEIGHT_CAP, np.sqrt(counts.max() / counts)), dtype=torch.float32)

    fits = [fit(features, fixed, targets, class_weights, len(added), seed) for seed in args.seeds]
    weight, intercept = (torch.stack(parts).mean(0) for parts in zip(*fits))

    with torch.no_grad():
        before = fixed.argmax(1)
        after = torch.cat([fixed, features @ weight.T + intercept], dim=1).argmax(1)
    is_added = targets >= len(known)
    rounded = lambda matrix: [[round(float(value), 7) for value in row] for row in matrix]
    trained = {
        "model": head.get("model"),
        "dim": int(vectors.shape[1]),
        "labels": labels,
        "hidden": head["hidden"],
        "coef": head["coef"] + rounded(weight.numpy()),
        "intercept": head["intercept"] + [round(float(value), 7) for value in intercept.numpy()],
    }
    with open(args.output, "w", encoding="utf8") as handle:
        json.dump(trained, handle)
    print(json.dumps({
        "level": "INFO", "event": "extend_text_type_head.done", "added": added, "rows": len(rows),
        "addedRecall": round((after[is_added] == targets[is_added]).float().mean().item(), 4),
        "knownMoved": round((after[~is_added] != before[~is_added]).float().mean().item(), 5),
    }), file=sys.stderr)


if __name__ == "__main__":
    main()
