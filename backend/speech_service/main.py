"""FastAPI Speech Recognition Microservice for Siddhi Pronunciation Practice.

DPDP Act 2023 Compliance:
- Never persists raw minor audio files to disk or database.
- Processes audio ephemerally in memory and returns structured phoneme feedback.
"""

from __future__ import annotations

import logging
import subprocess
from typing import Any, Dict, List, Optional, Tuple

import numpy as np
from fastapi import FastAPI, File, Form, UploadFile

from word_bank import (
    INDIAN_ENGLISH_EQUIVALENCE,
    WORD_LOOKUP,
    get_articulation_tip,
)

logger = logging.getLogger("siddhi.speech_service")
logging.basicConfig(level=logging.INFO)

app = FastAPI(title="Siddhi Speech Service", version="0.1.0")

MODEL_ID = "facebook/wav2vec2-lv-60-espeak-cv-ft"
SAMPLE_RATE = 16000
MIN_DURATION_SEC = 0.25
MAX_DURATION_SEC = 8.0
MIN_RMS_ENERGY = 0.015
MIN_PEAK_AMPLITUDE = 0.04
CONFIDENCE_THRESHOLD = 0.45

_processor = None
_model = None


def _get_model() -> Tuple[Any, Any]:
    """Lazy-load CPU singleton for wav2vec2-lv-60-espeak-cv-ft."""
    global _processor, _model
    if _processor is None or _model is None:
        from transformers import Wav2Vec2ForCTC, Wav2Vec2Processor

        logger.info("Loading %s on CPU...", MODEL_ID)
        _processor = Wav2Vec2Processor.from_pretrained(MODEL_ID)
        _model = Wav2Vec2ForCTC.from_pretrained(MODEL_ID)
        _model.eval()
    return _processor, _model


def _decode_audio_in_memory(raw_bytes: bytes) -> np.ndarray:
    """Convert incoming .webm/.wav bytes to 16 kHz mono float32 waveform in memory."""
    proc = subprocess.run(
        [
            "ffmpeg",
            "-hide_banner",
            "-loglevel",
            "error",
            "-i",
            "pipe:0",
            "-f",
            "f32le",
            "-acodec",
            "pcm_f32le",
            "-ac",
            "1",
            "-ar",
            str(SAMPLE_RATE),
            "pipe:1",
        ],
        input=raw_bytes,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        check=True,
    )
    return np.frombuffer(proc.stdout, dtype=np.float32)


def _phonemize_target(word: str) -> str:
    """Return target IPA using word-bank overrides or espeak-ng via phonemizer."""
    entry = WORD_LOOKUP.get(word.strip().lower())
    if entry:
        return entry.target_ipa
    try:
        from phonemizer import phonemize

        ipa = phonemize(
            word.strip(),
            language="en-us",
            backend="espeak",
            strip=True,
            preserve_punctuation=False,
        )
        return ipa.replace(" ", "")
    except Exception as exc:
        logger.warning("Phonemizer fallback for %s: %s", word, exc)
        return word.strip().lower()


def _tokenize_ipa(ipa: str) -> List[str]:
    """Split IPA string into phoneme tokens, keeping common digraphs together."""
    digraphs = ("tʃ", "dʒ", "oʊ", "eɪ", "aɪ", "aʊ", "ɔɪ", "t̪", "d̪")
    tokens: List[str] = []
    i = 0
    cleaned = ipa.replace("ˈ", "").replace("ˌ", "").replace("ː", "").strip()
    while i < len(cleaned):
        if i + 2 <= len(cleaned) and cleaned[i : i + 2] in digraphs:
            tokens.append(cleaned[i : i + 2])
            i += 2
        elif cleaned[i].strip():
            tokens.append(cleaned[i])
            i += 1
        else:
            i += 1
    return tokens


def _is_equivalent(expected: str, actual: str, leniency: str = "indian_english") -> bool:
    if expected == actual:
        return True
    if leniency == "strict":
        return False
    return actual in INDIAN_ENGLISH_EQUIVALENCE.get(expected, frozenset())


def _align_phonemes(
    target: List[str],
    recognized: List[str],
    leniency: str = "indian_english",
) -> Tuple[int, List[Dict[str, Any]]]:
    """Compare target vs recognized phoneme sequences via weighted edit distance."""
    n, m = len(target), len(recognized)
    dp = [[0.0] * (m + 1) for _ in range(n + 1)]
    back: List[List[Optional[str]]] = [[None] * (m + 1) for _ in range(n + 1)]

    for i in range(1, n + 1):
        dp[i][0] = float(i)
        back[i][0] = "del"
    for j in range(1, m + 1):
        dp[0][j] = float(j) * 0.7
        back[0][j] = "ins"

    for i in range(1, n + 1):
        for j in range(1, m + 1):
            sub_cost = 0.0 if _is_equivalent(target[i - 1], recognized[j - 1], leniency) else 1.0
            choices = [
                (dp[i - 1][j - 1] + sub_cost, "match" if sub_cost == 0.0 else "sub"),
                (dp[i - 1][j] + 1.0, "del"),
                (dp[i][j - 1] + 0.7, "ins"),
            ]
            best_cost, best_op = min(choices, key=lambda item: item[0])
            dp[i][j] = best_cost
            back[i][j] = best_op

    diffs: List[Dict[str, Any]] = []
    i, j = n, m
    while i > 0 or j > 0:
        op = back[i][j]
        if op in ("match", "sub"):
            diffs.append(
                {
                    "expected": target[i - 1],
                    "actual": recognized[j - 1],
                    "status": "ok" if op == "match" else "off",
                }
            )
            i -= 1
            j -= 1
        elif op == "del":
            diffs.append({"expected": target[i - 1], "actual": None, "status": "missing"})
            i -= 1
        else:
            j -= 1

    diffs.reverse()
    if n == 0:
        return 100, diffs
    matched = sum(1 for d in diffs if d["status"] == "ok")
    score = max(0, min(100, round((matched / n) * 100)))
    return score, diffs


@app.get("/health")
def health() -> Dict[str, str]:
    return {"status": "ok", "service": "siddhi-speech-service"}


@app.post("/analyze")
async def analyze(
    audio: UploadFile = File(...),
    word: str = Form(...),
    leniency: str = Form("indian_english"),
) -> Dict[str, Any]:
    raw_bytes = await audio.read()
    if not raw_bytes:
        return {
            "status": "retry_audio",
            "word": word,
            "target_phonemes": _phonemize_target(word),
            "recognized_phonemes": "",
            "score": 0,
            "grade_label": "Let's try again",
            "phoneme_diffs": [],
            "primary_tip": "We didn't catch any sound. Tap the mic and speak clearly!",
            "encouraging_message": "No worries—let's try saying the word one more time.",
        }

    try:
        waveform = _decode_audio_in_memory(raw_bytes)
    except Exception as exc:
        logger.warning("Audio decode failed: %s", exc)
        return {
            "status": "retry_audio",
            "word": word,
            "target_phonemes": _phonemize_target(word),
            "recognized_phonemes": "",
            "score": 0,
            "grade_label": "Let's try again",
            "phoneme_diffs": [],
            "primary_tip": "Could not hear that clearly. Please try recording again.",
            "encouraging_message": "Let's give it another go!",
        }

    duration = len(waveform) / SAMPLE_RATE
    rms = float(np.sqrt(np.mean(np.square(waveform)))) if len(waveform) > 0 else 0.0
    peak = float(np.max(np.abs(waveform))) if len(waveform) > 0 else 0.0
    if duration < MIN_DURATION_SEC or duration > MAX_DURATION_SEC or rms < MIN_RMS_ENERGY or peak < MIN_PEAK_AMPLITUDE:
        return {
            "status": "retry_audio",
            "word": word,
            "target_phonemes": _phonemize_target(word),
            "recognized_phonemes": "",
            "score": 0,
            "grade_label": "Speak a little louder",
            "phoneme_diffs": [],
            "primary_tip": "Try speaking a bit closer to the microphone in a quiet spot.",
            "encouraging_message": "Almost! Let's record that one more time.",
        }

    import torch

    processor, model = _get_model()
    inputs = processor(waveform, sampling_rate=SAMPLE_RATE, return_tensors="pt", padding=True)
    with torch.no_grad():
        logits = model(inputs.input_values).logits
    probs = torch.softmax(logits, dim=-1)
    max_probs, pred_ids = torch.max(probs, dim=-1)
    mean_confidence = float(max_probs.mean().item())
    recognized_ipa = processor.batch_decode(pred_ids)[0].replace(" ", "").strip()

    target_ipa = _phonemize_target(word)
    target_tokens = _tokenize_ipa(target_ipa)
    recognized_tokens = _tokenize_ipa(recognized_ipa)
    if not recognized_tokens:
        return {
            "status": "retry_audio",
            "word": word,
            "target_phonemes": target_ipa,
            "recognized_phonemes": "",
            "score": 0,
            "grade_label": "Let's try again",
            "phoneme_diffs": [],
            "primary_tip": "We only heard background noise. Tap the mic and say the word clearly.",
            "encouraging_message": "No worries—let's try saying the word one more time.",
        }
    score, diffs = _align_phonemes(target_tokens, recognized_tokens, leniency=leniency)

    # Mark a sound off only when model confidence exceeds threshold
    if mean_confidence < CONFIDENCE_THRESHOLD and score < 70:
        for d in diffs:
            if d["status"] == "off":
                d["status"] = "uncertain"

    first_issue = next((d for d in diffs if d["status"] in ("off", "missing")), None)
    if score >= 85:
        grade_label = "Awesome job!"
        encouraging_message = f"You said '{word}' so clearly!"
        primary_tip = "Great clarity! Keep practicing at this steady pace."
    elif score >= 60:
        grade_label = "Great try!"
        encouraging_message = f"You're very close on '{word}'!"
        primary_tip = (
            get_articulation_tip(first_issue["expected"], first_issue.get("actual"))
            if first_issue
            else "Listen closely once more and try again."
        )
    else:
        grade_label = "Nice effort!"
        encouraging_message = f"Good try! Let's listen to '{word}' slowly together."
        primary_tip = (
            get_articulation_tip(first_issue["expected"], first_issue.get("actual"))
            if first_issue
            else "Tap 'Hear Slowly' and try one syllable at a time."
        )

    return {
        "status": "ok",
        "word": word,
        "target_phonemes": target_ipa,
        "recognized_phonemes": recognized_ipa,
        "score": score,
        "grade_label": grade_label,
        "phoneme_diffs": diffs,
        "primary_tip": primary_tip,
        "encouraging_message": encouraging_message,
    }
