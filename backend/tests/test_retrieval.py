from app.retrieval import hashed_embedding, cosine_similarity, retrieve_top_k

def test_hashed_embedding_has_384_dimensions_and_unit_norm():
    vector = hashed_embedding("autonomy startup build")
    assert len(vector) == 384
    assert abs(sum(x*x for x in vector) ** 0.5 - 1.0) < 1e-8

def test_cosine_similarity_is_bounded():
    a = hashed_embedding("build a software startup")
    b = hashed_embedding("build a software startup")
    score = cosine_similarity(a, b)
    assert 0.0 <= score <= 1.0
    assert score == 1.0

def test_retrieval_returns_top_k():
    logs = [
        {"id": "a", "dilemma": "startup build software", "choice": "built MVP", "outcome": "prototype shipped", "lesson": "iterate", "tags": ["build"]},
        {"id": "b", "dilemma": "music practice", "choice": "practiced", "outcome": "improved", "lesson": "repetition", "tags": ["music"]},
    ]
    results = retrieve_top_k("startup build software", logs, 3)
    assert len(results) == 2
    assert results[0]["id"] == "a"
