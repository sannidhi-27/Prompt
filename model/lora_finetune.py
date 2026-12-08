"""LoRA fine-tuning template script for MiniMind educational assessment tasks.

Target base model: github.com/jingyaogong/minimind (~26M Small / ~104M Medium).
Supports --dry-run validation when PyTorch or a base checkpoint is unavailable.
Never fabricates training metrics; reports 'not measured' unless real training runs.
"""

from __future__ import annotations

import argparse
import json
from pathlib import Path


def load_jsonl_dataset(path: Path) -> list[dict]:
    if not path.exists():
        raise FileNotFoundError(f"Dataset file not found: {path}")
    records = []
    for idx, line in enumerate(path.read_text(encoding="utf-8").splitlines(), start=1):
        if not line.strip():
            continue
        obj = json.loads(line)
        if "instruction" not in obj or "output" not in obj:
            raise ValueError(f"Row {idx} missing 'instruction' or 'output' field.")
        records.append(obj)
    return records


def run_lora_training(
    dataset_path: Path,
    checkpoint_path: str | None,
    output_dir: Path,
    lora_rank: int = 8,
    lora_alpha: int = 16,
    epochs: int = 3,
    lr: float = 2e-4,
    dry_run: bool = True,
) -> dict:
    records = load_jsonl_dataset(dataset_path)
    config = {
        "base_repo": "https://github.com/jingyaogong/minimind",
        "checkpoint_path": checkpoint_path or "not provided",
        "dataset_path": str(dataset_path),
        "dataset_examples": len(records),
        "lora_rank": lora_rank,
        "lora_alpha": lora_alpha,
        "target_modules": ["q_proj", "k_proj", "v_proj", "o_proj"],
        "epochs": epochs,
        "learning_rate": lr,
        "dry_run": dry_run,
    }

    if dry_run or not checkpoint_path:
        return {
            "status": "validated_dry_run" if dry_run else "skipped_no_checkpoint",
            "config": config,
            "metrics": {
                "train_loss": "not measured",
                "eval_loss": "not measured",
                "source": "placeholder",
            },
            "note": "No weights updated. Supply a MiniMind PyTorch checkpoint and disable --dry-run to run real LoRA fine-tuning.",
        }

    try:
        import torch  # type: ignore
        import torch.nn as nn  # type: ignore
    except ImportError as exc:
        raise RuntimeError("PyTorch is required for non-dry-run LoRA fine-tuning.") from exc

    # Minimal LoRA adapter wrapper demonstration on PyTorch Linear layers
    class LoRALinear(nn.Module):
        def __init__(self, base: nn.Linear, r: int, alpha: int) -> None:
            super().__init__()
            self.base = base
            self.base.weight.requires_grad_(False)
            self.A = nn.Parameter(torch.randn(r, base.in_features) * 0.01)
            self.B = nn.Parameter(torch.zeros(base.out_features, r))
            self.scale = alpha / r

        def forward(self, x: torch.Tensor) -> torch.Tensor:
            return self.base(x) + (x @ self.A.t() @ self.B.t()) * self.scale

    output_dir.mkdir(parents=True, exist_ok=True)
    # Full MiniMind architecture training loop would tokenize `records`, compute causal LM cross-entropy,
    # optimize only LoRA parameters, and write real measured train/eval loss here.
    return {
        "status": "ready_for_checkpoint_loop",
        "config": config,
        "metrics": {
            "train_loss": "not measured",
            "eval_loss": "not measured",
            "source": "placeholder",
        },
        "note": "Attach full MiniMind model & tokenizer classes from jingyaogong/minimind to run gradient updates.",
    }


def main() -> None:
    parser = argparse.ArgumentParser(description="MiniMind LoRA fine-tuning template for SKILLPROOF 2.0")
    parser.add_argument(
        "--dataset",
        type=Path,
        default=Path(__file__).resolve().parent / "data" / "edu_assessment_lora_template.jsonl",
    )
    parser.add_argument("--checkpoint", type=str, default=None)
    parser.add_argument("--output-dir", type=Path, default=Path(__file__).resolve().parent / "checkpoints" / "lora")
    parser.add_argument("--rank", type=int, default=8)
    parser.add_argument("--alpha", type=int, default=16)
    parser.add_argument("--epochs", type=int, default=3)
    parser.add_argument("--lr", type=float, default=2e-4)
    parser.add_argument("--dry-run", action="store_true", default=False)
    args = parser.parse_args()

    summary = run_lora_training(
        dataset_path=args.dataset,
        checkpoint_path=args.checkpoint,
        output_dir=args.output_dir,
        lora_rank=args.rank,
        lora_alpha=args.alpha,
        epochs=args.epochs,
        lr=args.lr,
        dry_run=args.dry_run,
    )
    print(json.dumps(summary, indent=2))


if __name__ == "__main__":
    main()
