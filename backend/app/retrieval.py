from __future__ import annotations
import hashlib
import math
import os
import re
from typing import Any

DIMENSIONS = 384
_MODEL = None

def _tokens(text: str) -> list[str]:
    words = re.findall(r"[a-z0-9]+", text.lower())
    return words + [f"{a}_{b}" for a, b in zip(words, words[1:])]

def hashed_embedding(text: str) -> list[float]:
    """Deterministic non-negative 384-dim hashed n-gram vector; local/offline fallback."""
    vector = [0.0] * DIMENSIONS
    for token in _tokens(text):
        digest = hashlib.sha256(token.encode("utf-8")).digest()
        vector[int.from_bytes(digest[:4], "big") % DIMENSIONS] += 1.0
    norm = math.sqrt(sum(value * value for value in vector)) or 1.0
    return [value / norm for value in vector]

def _minilm_embeddings(texts: list[str]) -> list[list[float]] | None:
    global _MODEL
    if os.getenv("SYNAPSE_USE_MINILM", "0") != "1":
        return None
    try:
        from sentence_transformers import SentenceTransformer
        if _MODEL is None:
            _MODEL = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")
        vectors = _MODEL.encode(texts, normalize_embeddings=True)
        return [list(map(float, vector)) for vector in vectors]
    except Exception:
        return None

def embed_many(texts: list[str]) -> list[list[float]]:
    vectors = _minilm_embeddings(texts)
    return vectors if vectors is not None else [hashed_embedding(text) for text in texts]

def cosine_similarity(left: list[float], right: list[float]) -> float:
    if len(left) != DIMENSIONS or len(right) != DIMENSIONS:
        raise ValueError(f"Expected {DIMENSIONS}-dimensional vectors.")
    dot = sum(a * b for a, b in zip(left, right))
    norm_l = math.sqrt(sum(a * a for a in left))
    norm_r = math.sqrt(sum(b * b for b in right))
    if not norm_l or not norm_r:
        return 0.0
    # Clamp ordinary cosine similarity into [0, 1]; do not shift unrelated vectors above 0.5.
    return max(0.0, min(1.0, dot / (norm_l * norm_r)))

def log_text(log: dict[str, Any]) -> str:
    return " ".join(str(log.get(key, "")) for key in ("dilemma", "choice", "outcome", "lesson", "tags"))

def retrieve_top_k(dilemma: str, logs: list[dict[str, Any]], k: int = 3) -> list[dict[str, Any]]:
    if not logs:
        return []
    vectors = embed_many([dilemma] + [log_text(log) for log in logs])
    query_vector = vectors[0]
    results = []
    for log, vector in zip(logs, vectors[1:]):
        result = dict(log)
        result["similarityScore"] = round(cosine_similarity(query_vector, vector), 4)
        results.append(result)
    return sorted(results, key=lambda item: item["similarityScore"], reverse=True)[:k]
