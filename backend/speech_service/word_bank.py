"""Shared word bank, Indian English phoneme equivalence map, and articulation tip library."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Dict, FrozenSet, List, Optional, Tuple


@dataclass(frozen=True)
class WordEntry:
    id: str
    word: str
    level: int
    theme: str
    syllables: List[str]
    target_ipa: str
    starter_set: bool


WORD_BANK: List[WordEntry] = [
    # Level 1 (Early sounds: m, b, p, n, h, w, d, t, k, g) - 30 words, first 12 starter_set=True
    WordEntry("l1-mom", "mom", 1, "Family", ["mom"], "mɑm", True),
    WordEntry("l1-dad", "dad", 1, "Family", ["dad"], "dæd", True),
    WordEntry("l1-baby", "baby", 1, "Family", ["ba", "by"], "beɪbi", True),
    WordEntry("l1-boy", "boy", 1, "People", ["boy"], "bɔɪ", True),
    WordEntry("l1-hand", "hand", 1, "Body", ["hand"], "hænd", True),
    WordEntry("l1-head", "head", 1, "Body", ["head"], "hɛd", True),
    WordEntry("l1-nose", "nose", 1, "Body", ["nose"], "noʊz", True),
    WordEntry("l1-mouth", "mouth", 1, "Body", ["mouth"], "maʊθ", True),
    WordEntry("l1-dog", "dog", 1, "Animals", ["dog"], "dɔɡ", True),
    WordEntry("l1-cat", "cat", 1, "Animals", ["cat"], "kæt", True),
    WordEntry("l1-pig", "pig", 1, "Animals", ["pig"], "pɪɡ", True),
    WordEntry("l1-duck", "duck", 1, "Animals", ["duck"], "dʌk", True),
    WordEntry("l1-bug", "bug", 1, "Animals", ["bug"], "bʌɡ", False),
    WordEntry("l1-milk", "milk", 1, "Food", ["milk"], "mɪlk", False),
    WordEntry("l1-cup", "cup", 1, "Objects", ["cup"], "kʌp", False),
    WordEntry("l1-egg", "egg", 1, "Food", ["egg"], "ɛɡ", False),
    WordEntry("l1-pea", "pea", 1, "Food", ["pea"], "piː", False),
    WordEntry("l1-ball", "ball", 1, "Play", ["ball"], "bɔːl", False),
    WordEntry("l1-bed", "bed", 1, "Home", ["bed"], "bɛd", False),
    WordEntry("l1-book", "book", 1, "School", ["book"], "bʊk", False),
    WordEntry("l1-door", "door", 1, "Home", ["door"], "dɔːr", False),
    WordEntry("l1-bag", "bag", 1, "School", ["bag"], "bæɡ", False),
    WordEntry("l1-hat", "hat", 1, "Clothes", ["hat"], "hæt", False),
    WordEntry("l1-cap", "cap", 1, "Clothes", ["cap"], "kæp", False),
    WordEntry("l1-mop", "mop", 1, "Home", ["mop"], "mɑp", False),
    WordEntry("l1-go", "go", 1, "Actions", ["go"], "ɡoʊ", False),
    WordEntry("l1-up", "up", 1, "Actions", ["up"], "ʌp", False),
    WordEntry("l1-hop", "hop", 1, "Actions", ["hop"], "hɑp", False),
    WordEntry("l1-hug", "hug", 1, "Actions", ["hug"], "hʌɡ", False),
    WordEntry("l1-nap", "nap", 1, "Actions", ["nap"], "næp", False),

    # Level 2 (Growing sounds: f, v, s, z, l, sh, ch, j, y) - 37 words, first 12 starter_set=True
    WordEntry("l2-sister", "sister", 2, "Family", ["sis", "ter"], "sɪstər", True),
    WordEntry("l2-friend", "friend", 2, "People", ["friend"], "frɛnd", True),
    WordEntry("l2-teacher", "teacher", 2, "School", ["tea", "cher"], "tiːtʃər", True),
    WordEntry("l2-doctor", "doctor", 2, "People", ["doc", "tor"], "dɑktər", True),
    WordEntry("l2-foot", "foot", 2, "Body", ["foot"], "fʊt", True),
    WordEntry("l2-finger", "finger", 2, "Body", ["fin", "ger"], "fɪŋɡər", True),
    WordEntry("l2-face", "face", 2, "Body", ["face"], "feɪs", True),
    WordEntry("l2-lip", "lip", 2, "Body", ["lip"], "lɪp", True),
    WordEntry("l2-chin", "chin", 2, "Body", ["chin"], "tʃɪn", True),
    WordEntry("l2-shoulder", "shoulder", 2, "Body", ["shoul", "der"], "ʃoʊldər", True),
    WordEntry("l2-fish", "fish", 2, "Animals", ["fish"], "fɪʃ", True),
    WordEntry("l2-frog", "frog", 2, "Animals", ["frog"], "frɔɡ", True),
    WordEntry("l2-sheep", "sheep", 2, "Animals", ["sheep"], "ʃiːp", False),
    WordEntry("l2-lion", "lion", 2, "Animals", ["li", "on"], "laɪən", False),
    WordEntry("l2-zebra", "zebra", 2, "Animals", ["ze", "bra"], "ziːbrə", False),
    WordEntry("l2-horse", "horse", 2, "Animals", ["horse"], "hɔːrs", False),
    WordEntry("l2-juice", "juice", 2, "Food", ["juice"], "dʒuːs", False),
    WordEntry("l2-cheese", "cheese", 2, "Food", ["cheese"], "tʃiːz", False),
    WordEntry("l2-soup", "soup", 2, "Food", ["soup"], "suːp", False),
    WordEntry("l2-apple", "apple", 2, "Food", ["ap", "ple"], "æpəl", False),
    WordEntry("l2-banana", "banana", 2, "Food", ["ba", "na", "na"], "bənænə", False),
    WordEntry("l2-lunch", "lunch", 2, "Food", ["lunch"], "lʌntʃ", False),
    WordEntry("l2-chair", "chair", 2, "Home", ["chair"], "tʃɛr", False),
    WordEntry("l2-shoe", "shoe", 2, "Clothes", ["shoe"], "ʃuː", False),
    WordEntry("l2-soap", "soap", 2, "Home", ["soap"], "soʊp", False),
    WordEntry("l2-light", "light", 2, "Home", ["light"], "laɪt", False),
    WordEntry("l2-window", "window", 2, "Home", ["win", "dow"], "wɪndoʊ", False),
    WordEntry("l2-yellow", "yellow", 2, "Colors", ["yel", "low"], "jɛloʊ", False),
    WordEntry("l2-green", "green", 2, "Colors", ["green"], "ɡriːn", False),
    WordEntry("l2-blue", "blue", 2, "Colors", ["blue"], "bluː", False),
    WordEntry("l2-circle", "circle", 2, "Shapes", ["cir", "cle"], "sɜːrkəl", False),
    WordEntry("l2-sit", "sit", 2, "Actions", ["sit"], "sɪt", False),
    WordEntry("l2-jump", "jump", 2, "Actions", ["jump"], "dʒʌmp", False),
    WordEntry("l2-shake", "shake", 2, "Actions", ["shake"], "ʃeɪk", False),
    WordEntry("l2-laugh", "laugh", 2, "Actions", ["laugh"], "læf", False),
    WordEntry("l2-sleep", "sleep", 2, "Actions", ["sleep"], "sliːp", False),
    WordEntry("l2-wash", "wash", 2, "Actions", ["wash"], "wɑʃ", False),

    # Level 3 (Harder sounds & blends: r, th, st, sp, sk, bl, br, tr, pl, gr, str) - 37 words, first 12 starter_set=True
    WordEntry("l3-brother", "brother", 3, "Family", ["broth", "er"], "brʌðər", True),
    WordEntry("l3-grandma", "grandma", 3, "Family", ["grand", "ma"], "ɡrænmɑː", True),
    WordEntry("l3-grandpa", "grandpa", 3, "Family", ["grand", "pa"], "ɡrænpɑː", True),
    WordEntry("l3-mother", "mother", 3, "Family", ["moth", "er"], "mʌðər", True),
    WordEntry("l3-father", "father", 3, "Family", ["fa", "ther"], "fɑːðər", True),
    WordEntry("l3-throat", "throat", 3, "Body", ["throat"], "θroʊt", True),
    WordEntry("l3-teeth", "teeth", 3, "Body", ["teeth"], "tiːθ", True),
    WordEntry("l3-brain", "brain", 3, "Body", ["brain"], "breɪn", True),
    WordEntry("l3-rabbit", "rabbit", 3, "Animals", ["rab", "bit"], "ræbɪt", True),
    WordEntry("l3-tiger", "tiger", 3, "Animals", ["ti", "ger"], "taɪɡər", True),
    WordEntry("l3-spider", "spider", 3, "Animals", ["spi", "der"], "spaɪdər", True),
    WordEntry("l3-snake", "snake", 3, "Animals", ["snake"], "sneɪk", True),
    WordEntry("l3-bird", "bird", 3, "Animals", ["bird"], "bɜːrd", False),
    WordEntry("l3-turtle", "turtle", 3, "Animals", ["tur", "tle"], "tɜːrtəl", False),
    WordEntry("l3-bread", "bread", 3, "Food", ["bread"], "brɛd", False),
    WordEntry("l3-grapes", "grapes", 3, "Food", ["grapes"], "ɡreɪps", False),
    WordEntry("l3-strawberry", "strawberry", 3, "Food", ["straw", "ber", "ry"], "strɔːbɛri", False),
    WordEntry("l3-sandwich", "sandwich", 3, "Food", ["sand", "wich"], "sændwɪtʃ", False),
    WordEntry("l3-orange", "orange", 3, "Food", ["or", "ange"], "ɔːrɪndʒ", False),
    WordEntry("l3-brush", "brush", 3, "Objects", ["brush"], "brʌʃ", False),
    WordEntry("l3-train", "train", 3, "Travel", ["train"], "treɪn", False),
    WordEntry("l3-truck", "truck", 3, "Travel", ["truck"], "trʌk", False),
    WordEntry("l3-star", "star", 3, "Nature", ["star"], "stɑːr", False),
    WordEntry("l3-three", "three", 3, "Numbers", ["three"], "θriː", False),
    WordEntry("l3-clock", "clock", 3, "Objects", ["clock"], "klɑk", False),
    WordEntry("l3-plate", "plate", 3, "Kitchen", ["plate"], "pleɪt", False),
    WordEntry("l3-spoon", "spoon", 3, "Kitchen", ["spoon"], "spuːn", False),
    WordEntry("l3-run", "run", 3, "Actions", ["run"], "rʌn", False),
    WordEntry("l3-read", "read", 3, "Actions", ["read"], "riːd", False),
    WordEntry("l3-draw", "draw", 3, "Actions", ["draw"], "drɔː", False),
    WordEntry("l3-climb", "climb", 3, "Actions", ["climb"], "klaɪm", False),
    WordEntry("l3-throw", "throw", 3, "Actions", ["throw"], "θroʊ", False),
    WordEntry("l3-smile", "smile", 3, "Actions", ["smile"], "smaɪl", False),
    WordEntry("l3-rain", "rain", 3, "Nature", ["rain"], "reɪn", False),
    WordEntry("l3-snow", "snow", 3, "Nature", ["snow"], "snoʊ", False),
    WordEntry("l3-cloud", "cloud", 3, "Nature", ["cloud"], "klaʊd", False),
    WordEntry("l3-thursday", "Thursday", 3, "Days", ["Thurs", "day"], "θɜːrzdeɪ", False),

    # Level 4 (Multi-syllable & complex) - 26 words, first 12 starter_set=True
    WordEntry("l4-hospital", "hospital", 4, "Places", ["hos", "pi", "tal"], "hɑspɪtəl", True),
    WordEntry("l4-library", "library", 4, "Places", ["li", "brar", "y"], "laɪbrɛri", True),
    WordEntry("l4-neighbor", "neighbor", 4, "People", ["neigh", "bor"], "neɪbər", True),
    WordEntry("l4-birthday", "birthday", 4, "Events", ["birth", "day"], "bɜːrθdeɪ", True),
    WordEntry("l4-elephant", "elephant", 4, "Animals", ["el", "e", "phant"], "ɛlɪfənt", True),
    WordEntry("l4-butterfly", "butterfly", 4, "Animals", ["but", "ter", "fly"], "bʌtərflaɪ", True),
    WordEntry("l4-crocodile", "crocodile", 4, "Animals", ["croc", "o", "dile"], "krɑkədaɪl", True),
    WordEntry("l4-dinosaur", "dinosaur", 4, "Animals", ["di", "no", "saur"], "daɪnəsɔːr", True),
    WordEntry("l4-kangaroo", "kangaroo", 4, "Animals", ["kan", "ga", "roo"], "kæŋɡəruː", True),
    WordEntry("l4-vegetable", "vegetable", 4, "Food", ["veg", "e", "ta", "ble"], "vɛdʒtəbəl", True),
    WordEntry("l4-chocolate", "chocolate", 4, "Food", ["choc", "o", "late"], "tʃɑklət", True),
    WordEntry("l4-breakfast", "breakfast", 4, "Food", ["break", "fast"], "brɛkfəst", True),
    WordEntry("l4-spaghetti", "spaghetti", 4, "Food", ["spa", "ghet", "ti"], "spəɡɛti", False),
    WordEntry("l4-watermelon", "watermelon", 4, "Food", ["wa", "ter", "mel", "on"], "wɔːtərmɛlən", False),
    WordEntry("l4-umbrella", "umbrella", 4, "Objects", ["um", "brel", "la"], "ʌmbrɛlə", False),
    WordEntry("l4-computer", "computer", 4, "Tech", ["com", "pu", "ter"], "kəmpjuːtər", False),
    WordEntry("l4-television", "television", 4, "Tech", ["tel", "e", "vi", "sion"], "tɛlɪvɪʒən", False),
    WordEntry("l4-telephone", "telephone", 4, "Tech", ["tel", "e", "phone"], "tɛlɪfoʊn", False),
    WordEntry("l4-bicycle", "bicycle", 4, "Travel", ["bi", "cy", "cle"], "baɪsɪkəl", False),
    WordEntry("l4-refrigerator", "refrigerator", 4, "Home", ["re", "frig", "er", "a", "tor"], "rɪfrɪdʒəreɪtər", False),
    WordEntry("l4-together", "together", 4, "Words", ["to", "geth", "er"], "təɡɛðər", False),
    WordEntry("l4-remember", "remember", 4, "Words", ["re", "mem", "ber"], "rɪmɛmbər", False),
    WordEntry("l4-because", "because", 4, "Words", ["be", "cause"], "bɪkɔːz", False),
    WordEntry("l4-different", "different", 4, "Words", ["dif", "fer", "ent"], "dɪfərənt", False),
    WordEntry("l4-beautiful", "beautiful", 4, "Words", ["beau", "ti", "ful"], "bjuːtɪfəl", False),
    WordEntry("l4-important", "important", 4, "Words", ["im", "por", "tant"], "ɪmpɔːrtənt", False),
]

WORD_LOOKUP: Dict[str, WordEntry] = {entry.word.lower(): entry for entry in WORD_BANK}


# Indian English Phoneme Equivalence Map
# Valid Indian English variants that should NOT be penalized.
INDIAN_ENGLISH_EQUIVALENCE: Dict[str, FrozenSet[str]] = {
    "θ": frozenset({"θ", "t̪", "t", "tʰ"}),
    "ð": frozenset({"ð", "d̪", "d"}),
    "t": frozenset({"t", "ʈ", "t̪", "tʰ"}),
    "d": frozenset({"d", "ɖ", "d̪"}),
    "v": frozenset({"v", "w", "ʋ"}),
    "w": frozenset({"w", "v", "ʋ"}),
    "r": frozenset({"r", "ɾ", "ɹ", "ɻ"}),
    "ɹ": frozenset({"ɹ", "ɾ", "r", "ɻ"}),
    "ɾ": frozenset({"ɾ", "r", "ɹ", "ɻ"}),
    "oʊ": frozenset({"oʊ", "oː", "o"}),
    "eɪ": frozenset({"eɪ", "eː", "e"}),
    "ɑ": frozenset({"ɑ", "a", "ɑː", "ɔ"}),
    "ɔ": frozenset({"ɔ", "ɑ", "o", "ɔː"}),
    "ə": frozenset({"ə", "ʌ", "ɪ", "a"}),
    "ʌ": frozenset({"ʌ", "ə", "a"}),
}


# Rule-based Articulation Tip Library (warm, child-friendly, SLP-aligned)
ARTICULATION_TIPS: Dict[Tuple[str, str], str] = {
    ("r", "w"): "Try curling the tip of your tongue up slightly without rounding your lips—like a gentle growl.",
    ("ɹ", "w"): "Try curling the tip of your tongue up slightly without rounding your lips—like a gentle growl.",
    ("r", "l"): "Lift the sides of your tongue gently toward your back teeth, keeping the tip off the roof.",
    ("ɹ", "l"): "Lift the sides of your tongue gently toward your back teeth, keeping the tip off the roof.",
    ("θ", "s"): "Place the tip of your tongue gently between your front teeth and blow a soft stream of air.",
    ("ð", "z"): "Place your tongue tip lightly between your teeth and turn your voice on gently.",
    ("ʃ", "s"): "Round your lips just a little, like saying 'shhh' to a sleeping baby.",
    ("s", "ʃ"): "Smile slightly and keep your tongue behind your front teeth for a crisp 's' sound.",
    ("tʃ", "ʃ"): "Start with a quick 't' tap behind your teeth, then push the 'sh' air out.",
    ("dʒ", "z"): "Tap your tongue behind your top teeth with your voice on, like starting 'jump'.",
    ("l", "w"): "Lift the tip of your tongue up to touch the bumpy spot right behind your top front teeth.",
    ("f", "p"): "Rest your top teeth gently on your bottom lip and blow air out softly.",
    ("s", ""): "Remember to add the gentle snake sound 'sss' at the end or start of the word.",
    ("t", ""): "Give a light, crisp 't' tap with your tongue tip at the end of the word.",
    ("d", ""): "Give a gentle 'd' tap with your tongue tip at the end of the word.",
    ("k", ""): "Lift the back of your tongue up softly for the 'k' sound at the end.",
}


def get_articulation_tip(expected: str, actual: Optional[str]) -> str:
    """Return a warm, child-friendly articulation tip for a phoneme difference."""
    norm_exp = expected.strip()
    norm_act = (actual or "").strip()
    if (norm_exp, norm_act) in ARTICULATION_TIPS:
        return ARTICULATION_TIPS[(norm_exp, norm_act)]
    if (norm_exp, "") in ARTICULATION_TIPS and not norm_act:
        return ARTICULATION_TIPS[(norm_exp, "")]
    if norm_exp in {"r", "ɹ", "ɾ"}:
        return "Curl the tip of your tongue up gently without touching the roof of your mouth."
    if norm_exp in {"ʃ"}:
        return "Round your lips slightly and blow a soft 'shhh' sound."
    if norm_exp in {"s", "z"}:
        return "Keep your tongue behind your front teeth and let a thin stream of air flow out."
    if norm_exp in {"l"}:
        return "Touch the tip of your tongue to the bumpy spot right behind your top front teeth."
    return "Listen to the word slowly once more and try saying each part at a calm, steady pace."
