// GENERATED from react-frontend/src/typing by scripts/sync-typing-scoring.js.
// Do not edit; change the .ts source and run the script.
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.analysePassage = exports.ALGORITHM_VERSION = void 0;
exports.ALGORITHM_VERSION = 2;
const clamp = (value, low, high) => Math.max(0, Math.min(1, (value - low) / (high - low)));
const round = (value) => Math.round(value * 10000) / 10000;
/** A content-based training estimate, never an official paper rating.
 * Prose complexity leads; digits and symbols contribute at most 20 points.
 * Hindi uses conjunct-bearing words rather than English word-length rules:
 * Unicode matras are not physical keystrokes or a reading-grade measure.
 */
function analysePassage(content) {
    const text = String(content || '');
    const words = text.trim().split(/\s+/u).filter(Boolean);
    const letters = text.match(/[A-Za-z]+(?:['-][A-Za-z]+)*/g) || [];
    const chars = Math.max(1, text.replace(/\s/gu, '').length);
    const devanagari = (text.match(/[\u0900-\u097f]/gu) || []).length;
    const latin = (text.match(/[A-Za-z]/g) || []).length;
    const language = devanagari > latin ? 'hindi' : 'english';
    const digitRatio = (text.match(/[0-9०-९]/gu) || []).length / chars;
    const punctuationRatio = (text.match(/[.,;:!?()[\]"'/\-।]/gu) || []).length / chars;
    const shiftedRatio = (text.match(/[A-Z:"?!()@#$%&*+_{}<>]/g) || []).length / chars;
    const avgWordLength = letters.reduce((sum, word) => sum + word.replace(/[^A-Za-z]/g, '').length, 0) / Math.max(1, letters.length);
    const longWordRatio = letters.filter(word => word.length >= 9).length / Math.max(1, letters.length);
    const sentenceCount = Math.max(1, (text.match(/[.!?।](?=\s|$)/gu) || []).length);
    const avgSentenceWords = words.length / sentenceCount;
    const lexicalDiversity = new Set(letters.map(word => word.toLowerCase())).size / Math.max(1, letters.length);
    const hindiWords = words.filter(word => /[\u0900-\u097f]/u.test(word));
    const conjunctWordRatio = hindiWords.filter(word => /्/u.test(word)).length / Math.max(1, hindiWords.length);
    const viramaRatio = (text.match(/्/gu) || []).length / chars;
    const mechanical = .10 * clamp(digitRatio, 0, .025) + .07 * clamp(punctuationRatio, .015, .05) + .03 * clamp(shiftedRatio, .02, .08);
    const lexical = language === 'english'
        ? .30 * clamp(avgWordLength, 4, 6) + .30 * clamp(longWordRatio, .05, .25) + .15 * clamp(avgSentenceWords, 12, 28) + .05 * clamp(lexicalDiversity, .35, .70)
        : .55 * clamp(conjunctWordRatio, .08, .40) + .25 * clamp(viramaRatio, .005, .07);
    const score = Math.round(100 * (mechanical + lexical));
    return {
        algorithmVersion: exports.ALGORITHM_VERSION, language, wordCount: words.length,
        characterCount: text.length, avgWordLength: round(avgWordLength),
        longWordRatio: round(longWordRatio), digitRatio: round(digitRatio),
        punctuationRatio: round(punctuationRatio), shiftedRatio: round(shiftedRatio),
        avgSentenceWords: round(avgSentenceWords), conjunctWordRatio: round(conjunctWordRatio),
        score, difficulty: score < 30 ? 'easy' : score < 55 ? 'medium' : 'hard',
    };
}
exports.analysePassage = analysePassage;
