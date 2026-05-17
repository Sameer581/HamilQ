from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from scorer import score_resume

app = FastAPI(
    title="HamilQ AI Scoring Service",
    description="NLP microservice — scores resumes against job descriptions using semantic similarity",
    version="1.0.0",
)


class ScoringRequest(BaseModel):
    resumeText: str
    jobDescription: str
    requiredSkills: str


class ScoringResponse(BaseModel):
    matchScore: float
    matchedSkills: str
    missingSkills: str


@app.get("/health")
def health_check():
    return {"status": "HamilQ AI Scoring Service is running"}


@app.post("/score", response_model=ScoringResponse)
def score(request: ScoringRequest):
    if not request.resumeText or not request.jobDescription:
        raise HTTPException(status_code=400, detail="resumeText and jobDescription are required")

    result = score_resume(
        resume_text=request.resumeText,
        job_description=request.jobDescription,
        required_skills=request.requiredSkills,
    )
    return ScoringResponse(**result)


# Run with: uvicorn main:app --reload --port 8000
