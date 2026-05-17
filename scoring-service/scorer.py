from sentence_transformers import SentenceTransformer
from sklearn.metrics.pairwise import cosine_similarity
import numpy as np
import re

# Load model once at startup — uses all-MiniLM-L6-v2 (fast, 80MB)
model = SentenceTransformer("all-MiniLM-L6-v2")


def extract_skills(text: str, skills_str: str) -> tuple[list[str], list[str]]:
    """
    Checks which required skills appear in the resume text.
    Returns (matched_skills, missing_skills).
    """
    text_lower = text.lower()
    skills = [s.strip() for s in re.split(r"[,\n]+", skills_str) if s.strip()]

    matched = [s for s in skills if s.lower() in text_lower]
    missing = [s for s in skills if s.lower() not in text_lower]
    return matched, missing


def compute_semantic_score(resume_text: str, job_description: str) -> float:
    """
    Uses sentence-transformers to compute cosine similarity
    between resume and job description embeddings.
    Returns a 0–100 score.
    """
    embeddings = model.encode([resume_text, job_description])
    similarity = cosine_similarity([embeddings[0]], [embeddings[1]])[0][0]
    # Cosine similarity is -1 to 1; convert to 0–100
    score = float(np.clip((similarity + 1) / 2 * 100, 0, 100))
    return round(score, 2)


def score_resume(resume_text: str, job_description: str, required_skills: str) -> dict:
    """
    Main scoring function combining semantic similarity + keyword skill matching.
    Weights: 60% semantic, 40% skill keyword match.
    """
    # Semantic score
    semantic_score = compute_semantic_score(resume_text, job_description)

    # Skill match score
    matched, missing = extract_skills(resume_text, required_skills)
    total_skills = len(matched) + len(missing)
    skill_score = (len(matched) / total_skills * 100) if total_skills > 0 else 0.0

    # Weighted final score
    final_score = round(0.6 * semantic_score + 0.4 * skill_score, 2)

    return {
        "matchScore": final_score,
        "matchedSkills": ", ".join(matched),
        "missingSkills": ", ".join(missing),
    }
