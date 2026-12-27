# Command Harness - Model Configuration

This harness provides a unified interface for selecting and using multiple AI models.

## Setting 3 Models to Use

To configure the harness to use exactly 3 models, define the model list in the harness configuration:

```yaml
models:
  - id: "liquid/lfm-2.5-2.6b:free"
    weight: 0.2
  - id: "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free"
    weight: 0.2
  - id: "thinkingmachines/inkling-small:free"
    weight: 0.2
  - id: "google/gemma-4-31b-it:free"
    weight: 0.2
  - id: "inception/mercury-decide:free"
    weight: 0.2
```

### How to Set 3 Models

1. **Identify available models** - The harness supports models referenced in the `candidateEfforts()` function (see `eval/references/candidates.md`)
2. **Configure weights** - Assign weights that sum to 1.0 (e.g., 0.35, 0.35, 0.30 for three models)
3. **Activate the harness** - The harness will route requests to the selected models based on priority/weight

### Available Model References

See `eval/references/candidates.md` for the complete list of supported models and their capabilities.

### Usage

Once configured, the harness will:
- Prioritize models based on assigned weights
- Fall back to lower-weight models if higher-priority ones are unavailable
- Log model selection decisions for transparency
