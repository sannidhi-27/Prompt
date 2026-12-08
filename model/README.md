# MiniMind Inference & LoRA Fine-Tuning Service (`/model`)

Wraps a pretrained **MiniMind** checkpoint ([github.com/jingyaogong/minimind](https://github.com/jingyaogong/minimind)) behind a dedicated FastAPI service (default port `8001`).

## Operating Modes
1. **`CONNECTED`**: PyTorch is installed and `MINIMIND_CHECKPOINT_PATH` points to a valid MiniMind `.pth` checkpoint. Real token generation runs on CPU/GPU.
2. **`SIMULATED`**: No checkpoint is loaded (or `MINIMIND_MODE=simulated`). The service returns deterministic educational templates and explicitly marks every response with `"model_mode": "SIMULATED"`.
3. **`UNAVAILABLE`**: Explicitly disabled (`MINIMIND_MODE=unavailable`) or unreachable by the backend proxy.

## Honest Capability Note (~26M–100M Parameters)
A 26M–100M parameter MiniMind model is lightweight and fast on consumer hardware, but produces **weak structured JSON** reliably only after task-specific fine-tuning. Therefore:
- Every generation call from `/backend` validates output against strict Pydantic JSON schemas.
- Invalid or truncated outputs automatically fall back to the vetted challenge/rubric bank and tag `fallback_used: true`.
- Training metrics, accuracy, and latency are reported as `"not measured"` (with `source: "placeholder"`) until an actual run or live benchmark produces `source: "measured"` values.

## Running Standalone
```bash
cd model
uvicorn app:app --host 127.0.0.1 --port 8001 --reload
```

## LoRA Fine-Tuning Template
```bash
python model/lora_finetune.py --dataset model/data/edu_assessment_lora_template.jsonl --epochs 3 --dry-run
```
