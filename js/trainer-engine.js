(function () {
'use strict';

const CHORDS = [{"id": "c_maj", "name": "C", "family": "maior", "category": "Maiores", "formula": "1 - 3M - 5J", "frets": [-1, 3, 2, 0, 1, 0], "fingers": [0, 3, 2, 0, 1, 0], "notes": ["-", "C", "E", "G", "C", "E"], "rootString": 5, "startFret": 1, "pitchClasses": [0, 4, 7]}, {"id": "d_maj", "name": "D", "family": "maior", "category": "Maiores", "formula": "1 - 3M - 5J", "frets": [-1, -1, 0, 2, 3, 2], "fingers": [0, 0, 0, 1, 3, 2], "notes": ["-", "-", "D", "A", "D", "F#"], "rootString": 4, "startFret": 1, "pitchClasses": [2, 6, 9]}, {"id": "e_maj", "name": "E", "family": "maior", "category": "Maiores", "formula": "1 - 3M - 5J", "frets": [0, 2, 2, 1, 0, 0], "fingers": [0, 2, 3, 1, 0, 0], "notes": ["E", "B", "E", "G#", "B", "E"], "rootString": 6, "startFret": 1, "pitchClasses": [4, 8, 11]}, {"id": "f_maj", "name": "F", "family": "maior", "category": "Maiores", "formula": "1 - 3M - 5J", "frets": [1, 3, 3, 2, 1, 1], "fingers": [1, 3, 4, 2, 1, 1], "barre": {"fret": 1, "start": 0, "end": 5}, "notes": ["F", "C", "F", "A", "C", "F"], "rootString": 6, "startFret": 1, "pitchClasses": [5, 9, 0]}, {"id": "g_maj", "name": "G", "family": "maior", "category": "Maiores", "formula": "1 - 3M - 5J", "frets": [3, 2, 0, 0, 3, 3], "fingers": [2, 1, 0, 0, 3, 4], "notes": ["G", "B", "D", "G", "D", "G"], "rootString": 6, "startFret": 1, "pitchClasses": [7, 11, 2]}, {"id": "a_maj", "name": "A", "family": "maior", "category": "Maiores", "formula": "1 - 3M - 5J", "frets": [-1, 0, 2, 2, 2, 0], "fingers": [0, 0, 1, 2, 3, 0], "notes": ["-", "A", "E", "A", "C#", "E"], "rootString": 5, "startFret": 1, "pitchClasses": [9, 1, 4]}, {"id": "b_maj", "name": "B", "family": "maior", "category": "Maiores", "formula": "1 - 3M - 5J", "frets": [-1, 2, 4, 4, 4, 2], "fingers": [0, 1, 2, 3, 4, 1], "barre": {"fret": 2, "start": 1, "end": 5}, "notes": ["-", "B", "F#", "B", "D#", "F#"], "rootString": 5, "startFret": 2, "pitchClasses": [11, 3, 6]}, {"id": "cs_maj", "name": "C# ou Db", "family": "maior", "category": "Maiores", "formula": "1 - 3M - 5J", "frets": [-1, 4, 3, 1, 2, 1], "fingers": [0, 4, 3, 1, 2, 1], "barre": {"fret": 1, "start": 3, "end": 5}, "notes": ["-", "C#", "F", "G#", "C#", "F"], "rootString": 5, "startFret": 1, "pitchClasses": [1, 5, 8]}, {"id": "ds_maj", "name": "D# ou Eb", "family": "maior", "category": "Maiores", "formula": "1 - 3M - 5J", "frets": [-1, -1, 1, 3, 4, 3], "fingers": [0, 0, 1, 2, 4, 3], "notes": ["-", "-", "D#", "A#", "D#", "G"], "rootString": 4, "startFret": 1, "pitchClasses": [3, 7, 10]}, {"id": "fs_maj", "name": "F# ou Gb", "family": "maior", "category": "Maiores", "formula": "1 - 3M - 5J", "frets": [2, 4, 4, 3, 2, 2], "fingers": [1, 3, 4, 2, 1, 1], "barre": {"fret": 2, "start": 0, "end": 5}, "notes": ["F#", "C#", "F#", "A#", "C#", "F#"], "rootString": 6, "startFret": 2, "pitchClasses": [6, 10, 1]}, {"id": "gs_maj", "name": "G# ou Ab", "family": "maior", "category": "Maiores", "formula": "1 - 3M - 5J", "frets": [4, 6, 6, 5, 4, 4], "fingers": [1, 3, 4, 2, 1, 1], "barre": {"fret": 1, "start": 0, "end": 5}, "startFret": 4, "fretLabel": "4\u00aa", "notes": ["G#", "D#", "G#", "C", "D#", "G#"], "rootString": 6, "pitchClasses": [8, 0, 3]}, {"id": "as_maj", "name": "A# ou Bb", "family": "maior", "category": "Maiores", "formula": "1 - 3M - 5J", "frets": [-1, 1, 3, 3, 3, 1], "fingers": [0, 1, 2, 3, 4, 1], "barre": {"fret": 1, "start": 1, "end": 5}, "notes": ["-", "A#", "F", "A#", "D", "F"], "rootString": 5, "startFret": 1, "pitchClasses": [10, 2, 5]}, {"id": "c_min", "name": "Cm", "family": "menor", "category": "Menores", "formula": "1 - 3m - 5J", "frets": [-1, 3, 5, 5, 4, 3], "fingers": [0, 1, 3, 4, 2, 1], "barre": {"fret": 3, "start": 1, "end": 5}, "notes": ["-", "C", "G", "C", "Eb", "G"], "rootString": 5, "startFret": 3, "pitchClasses": [0, 3, 7]}, {"id": "d_min", "name": "Dm", "family": "menor", "category": "Menores", "formula": "1 - 3m - 5J", "frets": [-1, -1, 0, 2, 3, 1], "fingers": [0, 0, 0, 2, 3, 1], "notes": ["-", "-", "D", "A", "D", "F"], "rootString": 4, "startFret": 1, "pitchClasses": [2, 5, 9]}, {"id": "e_min", "name": "Em", "family": "menor", "category": "Menores", "formula": "1 - 3m - 5J", "frets": [0, 2, 2, 0, 0, 0], "fingers": [0, 1, 2, 0, 0, 0], "notes": ["E", "B", "E", "G", "B", "E"], "rootString": 6, "startFret": 1, "pitchClasses": [4, 7, 11]}, {"id": "f_min", "name": "Fm", "family": "menor", "category": "Menores", "formula": "1 - 3m - 5J", "frets": [1, 3, 3, 1, 1, 1], "fingers": [1, 3, 4, 1, 1, 1], "barre": {"fret": 1, "start": 0, "end": 5}, "notes": ["F", "C", "F", "Ab", "C", "F"], "rootString": 6, "startFret": 1, "pitchClasses": [5, 8, 0]}, {"id": "g_min", "name": "Gm", "family": "menor", "category": "Menores", "formula": "1 - 3m - 5J", "frets": [3, 5, 5, 3, 3, 3], "fingers": [1, 3, 4, 1, 1, 1], "barre": {"fret": 3, "start": 0, "end": 5}, "notes": ["G", "D", "G", "Bb", "D", "G"], "rootString": 6, "startFret": 3, "pitchClasses": [7, 10, 2]}, {"id": "a_min", "name": "Am", "family": "menor", "category": "Menores", "formula": "1 - 3m - 5J", "frets": [-1, 0, 2, 2, 1, 0], "fingers": [0, 0, 2, 3, 1, 0], "notes": ["-", "A", "E", "A", "C", "E"], "rootString": 5, "startFret": 1, "pitchClasses": [9, 0, 4]}, {"id": "b_min", "name": "Bm", "family": "menor", "category": "Menores", "formula": "1 - 3m - 5J", "frets": [-1, 2, 4, 4, 3, 2], "fingers": [0, 1, 3, 4, 2, 1], "barre": {"fret": 2, "start": 1, "end": 5}, "notes": ["-", "B", "F#", "B", "D", "F#"], "rootString": 5, "startFret": 2, "pitchClasses": [11, 2, 6]}, {"id": "cs_min", "name": "C#m ou Dbm", "family": "menor", "category": "Menores", "formula": "1 - 3m - 5J", "frets": [-1, 4, 6, 6, 5, 4], "fingers": [0, 1, 3, 4, 2, 1], "barre": {"fret": 1, "start": 1, "end": 5}, "startFret": 4, "fretLabel": "4\u00aa", "notes": ["-", "C#", "G#", "C#", "E", "G#"], "rootString": 5, "pitchClasses": [1, 4, 8]}, {"id": "ds_min", "name": "D#m ou Ebm", "family": "menor", "category": "Menores", "formula": "1 - 3m - 5J", "frets": [-1, -1, 1, 3, 4, 2], "fingers": [0, 0, 1, 3, 4, 2], "notes": ["-", "-", "D#", "A#", "D#", "F#"], "rootString": 4, "startFret": 1, "pitchClasses": [3, 6, 10]}, {"id": "fs_min", "name": "F#m ou Gbm", "family": "menor", "category": "Menores", "formula": "1 - 3m - 5J", "frets": [2, 4, 4, 2, 2, 2], "fingers": [1, 3, 4, 1, 1, 1], "barre": {"fret": 2, "start": 0, "end": 5}, "notes": ["F#", "C#", "F#", "A", "C#", "F#"], "rootString": 6, "startFret": 2, "pitchClasses": [6, 9, 1]}, {"id": "gs_min", "name": "G#m ou Abm", "family": "menor", "category": "Menores", "formula": "1 - 3m - 5J", "frets": [4, 6, 6, 4, 4, 4], "fingers": [1, 3, 4, 1, 1, 1], "barre": {"fret": 1, "start": 0, "end": 5}, "startFret": 4, "fretLabel": "4\u00aa", "notes": ["G#", "D#", "G#", "B", "D#", "G#"], "rootString": 6, "pitchClasses": [8, 11, 3]}, {"id": "as_min", "name": "A#m ou Bbm", "family": "menor", "category": "Menores", "formula": "1 - 3m - 5J", "frets": [-1, 1, 3, 3, 2, 1], "fingers": [0, 1, 3, 4, 2, 1], "barre": {"fret": 1, "start": 1, "end": 5}, "notes": ["-", "A#", "F", "A#", "C#", "F"], "rootString": 5, "startFret": 1, "pitchClasses": [10, 1, 5]}, {"id": "c_aug", "name": "C(#5)", "family": "aumentado", "category": "Aumentados", "formula": "1 - 3M - 5A (#5)", "frets": [-1, 3, 2, 1, 1, 1], "fingers": [0, 4, 3, 0, 1, 2], "notes": ["-", "C", "E", "G#", "C", "E"], "rootString": 5, "startFret": 1, "pitchClasses": [0, 4, 8]}, {"id": "d_aug", "name": "D(#5)", "family": "aumentado", "category": "Aumentados", "formula": "1 - 3M - 5A (#5)", "frets": [-1, -1, 0, 3, 3, 2], "fingers": [0, 0, 0, 3, 4, 2], "notes": ["-", "-", "D", "A#", "D", "F#"], "rootString": 4, "startFret": 1, "pitchClasses": [2, 6, 10]}, {"id": "e_aug", "name": "E(#5)", "family": "aumentado", "category": "Aumentados", "formula": "1 - 3M - 5A (#5)", "frets": [0, -1, 2, 1, 1, 0], "fingers": [0, 0, 3, 0, 1, 2], "notes": ["E", "-", "E", "G#", "C", "E"], "rootString": 6, "startFret": 1, "pitchClasses": [4, 8, 0]}, {"id": "f_aug", "name": "F(#5)", "family": "aumentado", "category": "Aumentados", "formula": "1 - 3M - 5A (#5)", "frets": [1, 3, -1, 2, 2, -1], "fingers": [1, 4, 0, 2, 3, 0], "barre": {"fret": 1, "start": 0, "end": 5}, "notes": ["F", "C#", "-", "A", "C#", "-"], "rootString": 6, "startFret": 1, "pitchClasses": [5, 9, 1]}, {"id": "g_aug", "name": "G(#5)", "family": "aumentado", "category": "Aumentados", "formula": "1 - 3M - 5A (#5)", "frets": [3, 2, 1, 0, 0, 3], "fingers": [3, 2, 1, 0, 0, 4], "notes": ["G", "B", "D#", "G", "B", "G"], "rootString": 6, "startFret": 1, "pitchClasses": [7, 11, 3]}, {"id": "a_aug", "name": "A(#5)", "family": "aumentado", "category": "Aumentados", "formula": "1 - 3M - 5A (#5)", "frets": [-1, 0, 3, 2, 2, 1], "fingers": [0, 0, 4, 2, 3, 1], "notes": ["-", "A", "F", "A", "C#", "F"], "rootString": 5, "startFret": 1, "pitchClasses": [9, 1, 5]}, {"id": "b_aug", "name": "B(#5)", "family": "aumentado", "category": "Aumentados", "formula": "1 - 3M - 5A (#5)", "frets": [-1, 2, 5, 4, 4, 2], "fingers": [0, 1, 0, 3, 4, 2], "barre": {"fret": 2, "start": 1, "end": 5}, "notes": ["-", "B", "G", "B", "D#", "G"], "rootString": 5, "startFret": 2, "pitchClasses": [11, 3, 7]}, {"id": "cs_aug", "name": "C#(#5)", "family": "aumentado", "category": "Aumentados", "formula": "1 - 3M - 5A (#5)", "frets": [-1, 4, 3, 2, 2, 1], "fingers": [0, 4, 3, 1, 2, 1], "notes": ["-", "C#", "F", "A", "C#", "F"], "rootString": 5, "startFret": 1, "pitchClasses": [1, 5, 9]}, {"id": "eb_aug", "name": "Eb(#5)", "family": "aumentado", "category": "Aumentados", "formula": "1 - 3M - 5A (#5)", "frets": [-1, 6, 5, 4, 4, 3], "fingers": [0, 3, 4, 1, 0, 2], "notes": ["-", "Eb", "G", "B", "Eb", "G"], "rootString": 5, "startFret": 1, "pitchClasses": [3, 7, 11]}, {"id": "fs_aug", "name": "F#(#5)", "family": "aumentado", "category": "Aumentados", "formula": "1 - 3M - 5A (#5)", "frets": [2, 4, -1, 3, 3, -1], "fingers": [1, 4, 0, 2, 3, 0], "barre": {"fret": 2, "start": 0, "end": 5}, "notes": ["F#", "D", "-", "A#", "D", "-"], "rootString": 6, "startFret": 2, "pitchClasses": [6, 10, 2]}, {"id": "ab_aug", "name": "Ab(#5)", "family": "aumentado", "category": "Aumentados", "formula": "1 - 3M - 5A (#5)", "frets": [4, 6, -1, 5, 5, -1], "fingers": [1, 4, 0, 2, 3, 0], "barre": {"fret": 1, "start": 0, "end": 5}, "startFret": 4, "fretLabel": "4\u00aa", "notes": ["Ab", "E", "-", "C", "E", "-"], "rootString": 6, "pitchClasses": [8, 0, 4]}, {"id": "bb_aug", "name": "Bb(#5)", "family": "aumentado", "category": "Aumentados", "formula": "1 - 3M - 5A (#5)", "frets": [-1, 1, 4, 3, 3, 2], "fingers": [0, 1, 0, 3, 4, 2], "barre": {"fret": 1, "start": 1, "end": 5}, "notes": ["-", "Bb", "F#", "Bb", "D", "F#"], "rootString": 5, "startFret": 1, "pitchClasses": [10, 2, 6]}, {"id": "c_pwr", "name": "C5", "family": "power", "category": "Power Chords", "formula": "1 - 5J - 8J", "frets": [-1, 3, 5, 5, -1, -1], "fingers": [0, 1, 3, 4, 0, 0], "notes": ["-", "C", "G", "C", "-", "-"], "rootString": 5, "startFret": 1, "pitchClasses": [0, 7]}, {"id": "d_pwr", "name": "D5", "family": "power", "category": "Power Chords", "formula": "1 - 5J - 8J", "frets": [-1, 1, 3, 3, -1, -1], "fingers": [0, 1, 3, 4, 0, 0], "startFret": 5, "fretLabel": "5\u00aa", "notes": ["-", "D", "A", "D", "-", "-"], "rootString": 5, "pitchClasses": [2, 9]}, {"id": "e_pwr", "name": "E5", "family": "power", "category": "Power Chords", "formula": "1 - 5J - 8J", "frets": [-1, -1, 2, 4, 5, -1], "fingers": [0, 0, 1, 3, 4, 0], "notes": ["-", "-", "E", "B", "E", "-"], "rootString": 4, "startFret": 1, "pitchClasses": [4, 11]}, {"id": "f_pwr", "name": "F5", "family": "power", "category": "Power Chords", "formula": "1 - 5J - 8J", "frets": [1, 3, 3, -1, -1, -1], "fingers": [1, 3, 4, 0, 0, 0], "notes": ["F", "C", "F", "-", "-", "-"], "rootString": 6, "startFret": 1, "pitchClasses": [5, 0]}, {"id": "g_pwr", "name": "G5", "family": "power", "category": "Power Chords", "formula": "1 - 5J - 8J", "frets": [3, 5, 5, -1, -1, -1], "fingers": [1, 3, 4, 0, 0, 0], "notes": ["G", "D", "G", "-", "-", "-"], "rootString": 6, "startFret": 1, "pitchClasses": [7, 2]}, {"id": "a_pwr", "name": "A5", "family": "power", "category": "Power Chords", "formula": "1 - 5J - 8J", "frets": [1, 3, 3, -1, -1, -1], "fingers": [1, 3, 4, 0, 0, 0], "startFret": 5, "fretLabel": "5\u00aa", "notes": ["A", "E", "A", "-", "-", "-"], "rootString": 6, "pitchClasses": [9, 4]}, {"id": "b_pwr", "name": "B5", "family": "power", "category": "Power Chords", "formula": "1 - 5J - 8J", "frets": [-1, 2, 4, 4, -1, -1], "fingers": [0, 1, 3, 4, 0, 0], "notes": ["-", "B", "F#", "B", "-", "-"], "rootString": 5, "startFret": 1, "pitchClasses": [11, 6]}, {"id": "cs_pwr", "name": "C#5 ou Db5", "family": "power", "category": "Power Chords", "formula": "1 - 5J - 8J", "frets": [-1, 1, 3, 3, -1, -1], "fingers": [0, 1, 3, 4, 0, 0], "startFret": 4, "fretLabel": "4\u00aa", "notes": ["-", "C#", "G#", "C#", "-", "-"], "rootString": 5, "pitchClasses": [1, 8]}, {"id": "ds_pwr", "name": "D#5 ou Eb5", "family": "power", "category": "Power Chords", "formula": "1 - 5J - 8J", "frets": [-1, -1, 1, 3, 4, -1], "fingers": [0, 0, 1, 3, 4, 0], "notes": ["-", "-", "D#", "A#", "D#", "-"], "rootString": 4, "startFret": 1, "pitchClasses": [3, 10]}, {"id": "fs_pwr", "name": "F#5 ou Gb5", "family": "power", "category": "Power Chords", "formula": "1 - 5J - 8J", "frets": [2, 4, 4, -1, -1, -1], "fingers": [1, 3, 4, 0, 0, 0], "notes": ["F#", "C#", "F#", "-", "-", "-"], "rootString": 6, "startFret": 1, "pitchClasses": [6, 1]}, {"id": "gs_pwr", "name": "G#5 ou Ab5", "family": "power", "category": "Power Chords", "formula": "1 - 5J - 8J", "frets": [1, 3, 3, -1, -1, -1], "fingers": [1, 3, 4, 0, 0, 0], "startFret": 4, "fretLabel": "4\u00aa", "notes": ["G#", "D#", "G#", "-", "-", "-"], "rootString": 6, "pitchClasses": [8, 3]}, {"id": "as_pwr", "name": "A#5 ou Bb5", "family": "power", "category": "Power Chords", "formula": "1 - 5J - 8J", "frets": [-1, 1, 3, 3, -1, -1], "fingers": [0, 1, 3, 4, 0, 0], "notes": ["-", "A#", "F", "A#", "-", "-"], "rootString": 5, "startFret": 1, "pitchClasses": [10, 5]}, {"id": "c_7", "name": "C7", "family": "setima", "category": "Com 7ª", "formula": "1 - 3M - 5J - 7m", "frets": [-1, 3, 2, 3, 1, 0], "fingers": [0, 3, 2, 4, 1, 0], "notes": ["-", "C", "E", "Bb", "C", "E"], "rootString": 5, "startFret": 1, "pitchClasses": [0, 4, 7, 10]}, {"id": "d_7", "name": "D7", "family": "setima", "category": "Com 7ª", "formula": "1 - 3M - 5J - 7m", "frets": [-1, -1, 0, 2, 1, 2], "fingers": [0, 0, 0, 2, 1, 3], "notes": ["-", "-", "D", "A", "C", "F#"], "rootString": 4, "startFret": 1, "pitchClasses": [2, 6, 9, 0]}, {"id": "e_7", "name": "E7", "family": "setima", "category": "Com 7ª", "formula": "1 - 3M - 5J - 7m", "frets": [0, 2, 0, 1, 0, 0], "fingers": [0, 2, 0, 1, 0, 0], "notes": ["E", "B", "D", "G#", "B", "E"], "rootString": 6, "startFret": 1, "pitchClasses": [4, 8, 11, 2]}, {"id": "g_7", "name": "G7", "family": "setima", "category": "Com 7ª", "formula": "1 - 3M - 5J - 7m", "frets": [3, 2, 0, 0, 0, 1], "fingers": [3, 2, 0, 0, 0, 1], "notes": ["G", "B", "D", "G", "B", "F"], "rootString": 6, "startFret": 1, "pitchClasses": [7, 11, 2, 5]}, {"id": "a_7", "name": "A7", "family": "setima", "category": "Com 7ª", "formula": "1 - 3M - 5J - 7m", "frets": [-1, 0, 2, 0, 2, 0], "fingers": [0, 0, 1, 0, 2, 0], "notes": ["-", "A", "E", "G", "C#", "E"], "rootString": 5, "startFret": 1, "pitchClasses": [9, 1, 4, 7]}, {"id": "b_7", "name": "B7", "family": "setima", "category": "Com 7ª", "formula": "1 - 3M - 5J - 7m", "frets": [-1, 2, 1, 2, 0, 2], "fingers": [0, 2, 1, 3, 0, 4], "notes": ["-", "B", "D#", "A", "B", "F#"], "rootString": 5, "startFret": 1, "pitchClasses": [11, 3, 6, 9]}];
let currentChord = CHORDS[0];
let currentFilter = 'all';
let isListening = false;
let audioCtx = null;
let analyser = null;
let synthAnalyser = null;
let synthAnimFrame = null;
let micStream = null;
let animFrameId = null;
let micGainNode = null;
let currentMicGainValue = 2.5;
let selectedAudioDeviceId = null;

let noiseFloor = 0.003;
let prevRms = 0.003;
let strumAttackCooldown = 0;
let strumWindowFrames = 0;

let detectionMode = 'strum'; // 'strum' or 'single'
let strumSuccessDebounce = false;

let quizActive = false;
let quizScore = 0;
let quizTotal = 0;

let stringVerifications = [false, false, false, false, false, false];

const NOTE_STRINGS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const NOTE_NAME_TO_CLASS = {
  'C': 0, 'B#': 0,
  'C#': 1, 'Db': 1,
  'D': 2,
  'D#': 3, 'Eb': 3,
  'E': 4, 'Fb': 4,
  'F': 5, 'E#': 5,
  'F#': 6, 'Gb': 6,
  'G': 7,
  'G#': 8, 'Ab': 8,
  'A': 9,
  'A#': 10, 'Bb': 10,
  'B': 11, 'Cb': 11
};
const STRING_BASE_FREQS = [82.41, 110.00, 146.83, 196.00, 246.94, 329.63];
const STRING_NAMES = ['6ª (Mi grave)', '5ª (Lá)', '4ª (Ré)', '3ª (Sol)', '2ª (Si)', '1ª (Mi aguda)'];

function initTrainer() {
  renderChordList();
  const diagEl = document.getElementById('lab-diag');
  if (diagEl && !diagEl.dataset.mounted && window.GPListener) { diagEl.dataset.mounted = '1'; window.GPListener.mountDiagPanel(diagEl, 'lab', 5); }
  if (CHORDS && CHORDS.length > 0) {
    if (!currentChord) currentChord = CHORDS[0];
    selectChord(currentChord.id || CHORDS[0].id);
  }
  drawRestingVisualizer();
}

if (document.readyState === 'loading') {
  window.addEventListener('DOMContentLoaded', initTrainer);
} else {
  initTrainer();
}

function renderChordList() {
  const container = document.getElementById('chord-list');
  if (!container) return;
  container.innerHTML = '';
  const searchEl = document.getElementById('search-input');
  const search = searchEl ? searchEl.value.toLowerCase().trim() : '';

  CHORDS.forEach(chord => {
    if (currentFilter !== 'all' && chord.category !== currentFilter) return;
    if (search && !chord.name.toLowerCase().includes(search)) return;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `chord-chip ${currentChord && chord.id === currentChord.id ? 'active' : ''}`;
    btn.textContent = chord.name;
    btn.setAttribute('data-id', chord.id);
    btn.onclick = () => selectChord(chord.id);
    container.appendChild(btn);
  });
}

function filterCategory(cat, btn) {
  currentFilter = cat;
  document.querySelectorAll('#treinador .filter-tabs .tab-btn').forEach(b => b.classList.remove('active'));
  if (btn) {
    btn.classList.add('active');
  } else {
    const matchingBtn = Array.from(document.querySelectorAll('#treinador .filter-tabs .tab-btn')).find(b => {
      const onclickAttr = b.getAttribute('onclick') || '';
      return onclickAttr.includes(`'${cat}'`);
    });
    if (matchingBtn) matchingBtn.classList.add('active');
  }
  renderChordList();
}

function filterChords() {
  renderChordList();
}

function selectChord(id) {
  const found = CHORDS.find(c => c.id === id);
  if (!found) return;
  currentChord = found;
  resetChordVerification();

  const nameEl = document.getElementById('view-name');
  if (nameEl) nameEl.textContent = found.name;
  const catEl = document.getElementById('view-category');
  if (catEl) catEl.textContent = found.category;
  const formulaEl = document.getElementById('view-formula');
  if (formulaEl) formulaEl.textContent = `Fórmula: ${found.formula}`;

  renderChordSVG(found);
  renderStringsTable(found);

  document.querySelectorAll('#treinador .chord-chip').forEach(c => {
    const cid = c.getAttribute('data-id');
    c.classList.toggle('active', cid ? cid === found.id : c.textContent.trim() === found.name.trim());
  });

  if (isListening) {
    updateStatus('listening', `Escutando... toque o acorde ${found.name} no violão/guitarra!`);
  }
  labSyncExpectation();
}

function setDetectionMode(mode) {
  detectionMode = mode;
  const btnStrum = document.getElementById('btn-mode-strum');
  const btnSingle = document.getElementById('btn-mode-single');
  if (btnStrum) btnStrum.classList.toggle('active', mode === 'strum');
  if (btnSingle) btnSingle.classList.toggle('active', mode === 'single');
  const tip = document.getElementById('detection-tip');
  if (tip) {
    if (mode === 'strum') {
      tip.innerHTML = '<i class="fa-solid fa-circle-info" style="color: var(--primary);"></i> <strong>Modo Batida:</strong> Toque todas as cordas necessárias de uma vez só com palheta ou polegar.';
    } else {
      tip.innerHTML = '<i class="fa-solid fa-circle-info" style="color: var(--accent);"></i> <strong>Modo Corda a Corda:</strong> Toque uma corda por vez (da mais grave para a aguda) para conferir a digitação de cada dedo.';
    }
  }
  labSyncExpectation();
}

function resetChordVerification() {
  stringVerifications = [false, false, false, false, false, false];
  strumSuccessDebounce = false;
  strumAttackCooldown = 0;
  strumWindowFrames = 0;
  if (currentChord && currentChord.frets) {
    currentChord.frets.forEach((fret, i) => {
      const badge = document.getElementById(`verify-badge-${i}`);
      if (badge) {
        if (fret === -1) {
          badge.className = 'verified-badge';
          badge.innerHTML = 'Não toca';
        } else {
          badge.className = 'verified-badge';
          badge.innerHTML = '○ Aguardando som';
        }
      }
    });
  }
  if (isListening && currentChord) {
    updateStatus('listening', `Escutando... toque o acorde ${currentChord.name} no instrumento!`);
  }
}

function renderChordSVG(chord) {
  const container = document.getElementById('svg-container');
  if (!container || !chord || !chord.frets) return;
  container.innerHTML = chordSVGMarkup(chord);
}

function chordSVGMarkup(chord) {
  if (!chord || !chord.frets) return '';
  const width = 160;
  const height = 195;
  const padLeft = 32;
  const padTop = 32;
  const gridW = 100;
  const gridH = 125;
  const numStrings = 6;
  const numFrets = 5;
  const dx = gridW / (numStrings - 1);
  const dy = gridH / numFrets;

  let svg = [];
  svg.push(`<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">`);

  if (chord.fretLabel) {
    svg.push(`<text x="${padLeft - 6}" y="${padTop + dy * 0.75}" font-family="sans-serif" font-size="12" font-weight="bold" fill="#00c6ff" text-anchor="end">${chord.fretLabel}</text>`);
  }

  const nutStroke = (chord.startFret === 1 && !chord.fretLabel) ? '4' : '1.5';
  svg.push(`<line x1="${padLeft}" y1="${padTop}" x2="${padLeft + gridW}" y2="${padTop}" stroke="#ffffff" stroke-width="${nutStroke}" stroke-linecap="round"/>`);

  for (let f = 1; f <= numFrets; f++) {
    const y = padTop + f * dy;
    svg.push(`<line x1="${padLeft}" y1="${y}" x2="${padLeft + gridW}" y2="${y}" stroke="rgba(255,255,255,0.2)" stroke-width="1"/>`);
  }

  for (let s = 0; s < numStrings; s++) {
    const x = padLeft + s * dx;
    svg.push(`<line x1="${x}" y1="${padTop}" x2="${x}" y2="${padTop + gridH}" stroke="#8e8e99" stroke-width="1.2"/>`);
  }

  if (chord.barre) {
    const f = chord.barre.fret;
    const x1 = padLeft + chord.barre.start * dx - 4;
    const x2 = padLeft + chord.barre.end * dx + 4;
    const y = padTop + (f - 0.5) * dy;
    svg.push(`<rect x="${Math.min(x1, x2)}" y="${y - 4.5}" width="${Math.abs(x2 - x1)}" height="9" rx="4.5" fill="#007aff" stroke="#00c6ff" stroke-width="1" opacity="0.95"/>`);
  }

  chord.frets.forEach((fret, sIdx) => {
    const x = padLeft + sIdx * dx;
    if (fret === -1) {
      svg.push(`<text x="${x}" y="${padTop - 8}" font-family="sans-serif" font-size="13" font-weight="bold" fill="#8e8e99" text-anchor="middle">×</text>`);
    } else if (fret === 0) {
      svg.push(`<circle cx="${x}" cy="${padTop - 10}" r="3.8" fill="none" stroke="#8e8e99" stroke-width="1.3"/>`);
    } else {
      const y = padTop + (fret - 0.5) * dy;
      const finger = chord.fingers ? chord.fingers[sIdx] : 0;
      svg.push(`<circle cx="${x}" cy="${y}" r="7.5" fill="#007aff" stroke="#00c6ff" stroke-width="1.5"/>`);
      if (finger > 0) {
        svg.push(`<text x="${x}" y="${y + 4}" font-family="sans-serif" font-size="10" font-weight="bold" fill="#ffffff" text-anchor="middle">${finger}</text>`);
      }
    }
  });

  svg.push(`</svg>`);
  return svg.join('');
}

function renderStringsTable(chord) {
  const tbody = document.getElementById('strings-tbody');
  if (!tbody || !chord || !chord.frets) return;
  tbody.innerHTML = '';

  for (let i = 0; i < 6; i++) {
    const fret = chord.frets[i];
    const finger = (chord.fingers && chord.fingers[i]) || 0;
    const note = (chord.notes && chord.notes[i]) || '-';
    const isVerified = stringVerifications[i];

    let fretDesc = '';
    if (fret === -1) {
      fretDesc = '<span style="color: #999;">Abafada (Não tocar)</span>';
    } else if (fret === 0) {
      fretDesc = 'Corda Solta (0)';
    } else {
      fretDesc = `Casa ${fret} (Dedo ${finger || '1'})`;
    }

    const tr = document.createElement('tr');
    tr.id = `string-row-${i}`;
    tr.innerHTML = `
      <td><span class="string-pill">${STRING_NAMES[i]}</span></td>
      <td>${fretDesc}</td>
      <td><span class="note-pill">${note !== '-' ? note : '—'}</span></td>
      <td>
        <span class="verified-badge ${isVerified ? 'active' : ''}" id="verify-badge-${i}">
          ${fret === -1 ? 'Não toca' : (isVerified ? '✓ Identificada' : '○ Aguardando som')}
        </span>
      </td>
    `;
    tbody.appendChild(tr);
  }
}

function getAudioContext() {
  if (!audioCtx) {
    const AudioCtxClass = window.AudioContext || window.webkitAudioContext;
    if (AudioCtxClass) {
      audioCtx = new AudioCtxClass();
      synthAnalyser = audioCtx.createAnalyser();
      synthAnalyser.fftSize = 2048;
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

function getNoteFrequency(stringIndex, fret) {
  if (fret < 0) return 0;
  const baseFreq = STRING_BASE_FREQS[stringIndex];
  return baseFreq * Math.pow(2, fret / 12);
}

function playGuitarString(freq, time, duration = 1.8) {
  if (freq <= 0) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const filter = ctx.createBiquadFilter();

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(freq, time);

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(freq * 5, time);
  filter.frequency.exponentialRampToValueAtTime(freq * 1.2, time + 0.3);

  gain.gain.setValueAtTime(0, time);
  gain.gain.linearRampToValueAtTime(0.28, time + 0.005);
  gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  if (synthAnalyser) {
    gain.connect(synthAnalyser);
  }

  osc.start(time);
  osc.stop(time + duration);
}

function playChordStrum() {
  const ctx = getAudioContext();
  if (!ctx) return;

  const play = () => {
    const now = ctx.currentTime;
    const strumSpeed = 0.035;

    if (currentChord && currentChord.frets) {
      currentChord.frets.forEach((fret, i) => {
        if (fret >= 0) {
          const freq = getNoteFrequency(i, fret);
          playGuitarString(freq, now + i * strumSpeed, 2.0);
        }
      });
    }
    startSynthVisualizerLoop(2.2);
  };

  if (ctx.state === 'suspended') {
    ctx.resume().then(play).catch(play);
  } else {
    play();
  }
}

function playChordArpeggio() {
  const ctx = getAudioContext();
  if (!ctx) return;

  const play = () => {
    const now = ctx.currentTime;
    const arpeggioInterval = 0.28;

    let activeIdx = 0;
    if (currentChord && currentChord.frets) {
      currentChord.frets.forEach((fret, i) => {
        if (fret >= 0) {
          const freq = getNoteFrequency(i, fret);
          const playTime = now + activeIdx * arpeggioInterval;
          playGuitarString(freq, playTime, 2.2);

          setTimeout(() => {
            const row = document.getElementById(`string-row-${i}`);
            if (row) {
              row.style.background = 'rgba(0, 198, 255, 0.22)';
              setTimeout(() => row.style.background = '', 300);
            }
          }, activeIdx * arpeggioInterval * 1000);

          activeIdx++;
        }
      });
    }
    startSynthVisualizerLoop(activeIdx * arpeggioInterval + 1.8);
  };

  if (ctx.state === 'suspended') {
    ctx.resume().then(play).catch(play);
  } else {
    play();
  }
}

function startSynthVisualizerLoop(durationSec = 2.5) {
  if (isListening) return;
  const canvas = document.getElementById('visualizer');
  if (!canvas || !synthAnalyser) return;
  const canvasCtx = canvas.getContext('2d');
  if (!canvasCtx) return;
  canvas.width = canvas.clientWidth || 600;
  canvas.height = canvas.clientHeight || 60;
  const buf = new Float32Array(synthAnalyser.fftSize);

  if (synthAnimFrame && typeof cancelAnimationFrame === 'function') {
    cancelAnimationFrame(synthAnimFrame);
  }
  const now = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
  const endTime = now + durationSec * 1000;

  function synthLoop() {
    if (isListening) return;
    synthAnalyser.getFloatTimeDomainData(buf);

    canvasCtx.fillStyle = '#09090b';
    canvasCtx.fillRect(0, 0, canvas.width, canvas.height);
    canvasCtx.lineWidth = 2.5;
    canvasCtx.strokeStyle = '#00c6ff';
    canvasCtx.shadowColor = 'rgba(0, 198, 255, 0.8)';
    canvasCtx.shadowBlur = 8;
    canvasCtx.beginPath();
    const sliceWidth = canvas.width / buf.length;
    let x = 0;
    for (let i = 0; i < buf.length; i++) {
      const v = buf[i] * 40;
      const y = canvas.height / 2 + v;
      if (i === 0) canvasCtx.moveTo(x, y);
      else canvasCtx.lineTo(x, y);
      x += sliceWidth;
    }
    canvasCtx.stroke();
    canvasCtx.shadowBlur = 0;

    const currentNow = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
    if (currentNow < endTime) {
      if (typeof requestAnimationFrame === 'function') {
        synthAnimFrame = requestAnimationFrame(synthLoop);
      }
    } else {
      drawRestingVisualizer();
    }
  }
  synthLoop();
}

function drawRestingVisualizer() {
  const canvas = document.getElementById('visualizer');
  if (!canvas) return;
  const canvasCtx = canvas.getContext('2d');
  if (!canvasCtx) return;
  canvas.width = canvas.clientWidth || 600;
  canvas.height = canvas.clientHeight || 60;
  canvasCtx.fillStyle = '#09090b';
  canvasCtx.fillRect(0, 0, canvas.width, canvas.height);
  canvasCtx.lineWidth = 1.5;
  canvasCtx.strokeStyle = 'rgba(0, 198, 255, 0.35)';
  canvasCtx.beginPath();
  canvasCtx.moveTo(0, canvas.height / 2);
  canvasCtx.lineTo(canvas.width, canvas.height / 2);
  canvasCtx.stroke();
}

function setMicGain(val) {
  currentMicGainValue = parseFloat(val);
  const label = document.getElementById('gain-val');
  if (label) label.textContent = `${currentMicGainValue.toFixed(1)}x`;
  if (micGainNode && audioCtx) {
    micGainNode.gain.setTargetAtTime(currentMicGainValue, audioCtx.currentTime, 0.05);
  }
}

function applyGainPreset(val, btn) {
  setMicGain(val);
  const slider = document.getElementById('mic-gain-slider');
  if (slider) slider.value = val;
  document.querySelectorAll('#treinador .preset-btn').forEach(b => b.classList.remove('active'));
  if (btn) {
    btn.classList.add('active');
  } else {
    const found = Array.from(document.querySelectorAll('#treinador .preset-btn')).find(b => {
      const onclickAttr = b.getAttribute('onclick') || '';
      return onclickAttr.includes(String(val));
    });
    if (found) found.classList.add('active');
  }
}

async function updateAudioDeviceList() {
  try {
    if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) return;
    const devices = await navigator.mediaDevices.enumerateDevices();
    const audioInputs = devices.filter(d => d.kind === 'audioinput');
    const select = document.getElementById('audio-device-select');
    const container = document.getElementById('device-select-container');
    if (!select) return;
    select.innerHTML = '';
    audioInputs.forEach((device, index) => {
      const opt = document.createElement('option');
      opt.value = device.deviceId;
      opt.textContent = device.label || `Microfone ${index + 1}`;
      if (device.deviceId === selectedAudioDeviceId) opt.selected = true;
      select.appendChild(opt);
    });
    if (audioInputs.length > 1 && container) {
      container.style.display = 'flex';
    }
  } catch (e) {
    console.warn('Dispositivos de áudio:', e);
  }
}

async function onAudioDeviceChange(deviceId) {
  selectedAudioDeviceId = deviceId;
  if (isListening) {
    stopListening();
    await startListening();
  }
}

async function toggleListening() {
  if (isListening) {
    stopListening();
  } else {
    await startListening();
  }
}

async function startListening() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    alert('Seu navegador não suporta captura de microfone ou a conexão não está em HTTPS seguro.');
    return;
  }
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const constraints = {
      audio: {
        echoCancellation: false,
        noiseSuppression: false,
        autoGainControl: false,
        voiceIsolation: false
      }
    };
    if (selectedAudioDeviceId) {
      constraints.audio.deviceId = { exact: selectedAudioDeviceId };
    }

    micStream = await navigator.mediaDevices.getUserMedia(constraints);

    const source = ctx.createMediaStreamSource(micStream);
    micGainNode = ctx.createGain();
    micGainNode.gain.value = currentMicGainValue;
    analyser = ctx.createAnalyser();
    analyser.fftSize = 2048;
    source.connect(micGainNode);
    micGainNode.connect(analyser);

    isListening = true;
    const btnToggle = document.getElementById('btn-listen-toggle');
    if (btnToggle) btnToggle.classList.add('active');
    const micLabel = document.getElementById('mic-label');
    if (micLabel) micLabel.textContent = 'Desativar Microfone';
    updateStatus('listening', 'Microfone ativo! Toque o acorde no seu instrumento...');

    updateAudioDeviceList();
    startAudioLoop();
    bindLabListener();
    labActivateListener();
  } catch (err) {
    alert('Não foi possível acessar o microfone. Verifique as permissões do navegador: ' + err.message);
    stopListening();
  }
}

function stopListening() {
  isListening = false;
  if (animFrameId && typeof cancelAnimationFrame === 'function') {
    cancelAnimationFrame(animFrameId);
  }
  if (micStream) {
    micStream.getTracks().forEach(t => t.stop());
    micStream = null;
  }
  const btnToggle = document.getElementById('btn-listen-toggle');
  if (btnToggle) btnToggle.classList.remove('active');
  const micLabel = document.getElementById('mic-label');
  if (micLabel) micLabel.textContent = 'Ativar Microfone';
  updateStatus('standby', 'Microfone inativo. Clique em "Ativar Microfone" para avaliar seu acorde.');
  resetDetectionDisplays();

  strumAttackCooldown = 0;
  strumWindowFrames = 0;
  noiseFloor = 0.003;
  prevRms = 0.003;

  const vuBar = document.getElementById('vu-bar-fill');
  if (vuBar) vuBar.style.width = '0%';
  const vuPct = document.getElementById('vu-meter-pct');
  if (vuPct) vuPct.textContent = '0%';
}

function resetDetectionDisplays() {
  const freq = document.getElementById('det-freq');
  if (freq) freq.textContent = '-- Hz';
  const note = document.getElementById('det-note');
  if (note) note.textContent = '--';
  const cents = document.getElementById('det-cents');
  if (cents) cents.textContent = '--';
  const match = document.getElementById('det-chord-match');
  if (match) match.textContent = '--';
}

function updateStatus(type, message) {
  const banner = document.getElementById('status-banner');
  if (!banner) return;
  banner.className = `status-banner status-${type}`;
  let icon = '&#9898;';
  if (type === 'listening') icon = '&#128066;';
  if (type === 'correct') icon = '&#9989;';
  if (type === 'error') icon = '&#9888;';
  banner.innerHTML = `<span>${icon}</span> ${message}`;
}

function noteFromMidi(midi) {
  return { pitchClass: midi % 12, fullName: `${NOTE_STRINGS[midi % 12]}${Math.floor(midi / 12) - 1}` };
}

// Laço visual do Laboratório: osciloscópio + VU. A ESCUTA das cordas é feita pelo
// StringListener (js/string-listener.js), o mesmo motor da Jornada.
function startAudioLoop() {
  const canvas = document.getElementById('visualizer');
  if (!canvas || !analyser) return;
  const canvasCtx = canvas.getContext('2d');
  if (!canvasCtx) return;
  canvas.width = canvas.clientWidth || 600;
  canvas.height = canvas.clientHeight || 60;
  const buf = new Float32Array(analyser.fftSize);

  function loop() {
    if (!isListening) return;
    analyser.getFloatTimeDomainData(buf);
    canvasCtx.fillStyle = '#09090b';
    canvasCtx.fillRect(0, 0, canvas.width, canvas.height);
    canvasCtx.lineWidth = 2.5;
    canvasCtx.strokeStyle = '#00c6ff';
    canvasCtx.shadowColor = 'rgba(0, 198, 255, 0.8)';
    canvasCtx.shadowBlur = 8;
    canvasCtx.beginPath();
    const sliceWidth = canvas.width / buf.length;
    let x = 0, rms = 0;
    for (let i = 0; i < buf.length; i++) {
      const y = canvas.height / 2 + buf[i] * 65;
      if (i === 0) canvasCtx.moveTo(x, y); else canvasCtx.lineTo(x, y);
      x += sliceWidth;
      rms += buf[i] * buf[i];
    }
    canvasCtx.stroke();
    canvasCtx.shadowBlur = 0;
    rms = Math.sqrt(rms / buf.length);
    const vuPct = Math.min(100, Math.round(rms * 900));
    const vuBar = document.getElementById('vu-bar-fill');
    if (vuBar) {
      vuBar.style.width = `${vuPct}%`;
      vuBar.style.background = vuPct > 70 ? 'linear-gradient(90deg, #30d158 0%, #ffd60a 70%, #ff453a 100%)'
        : vuPct > 20 ? 'linear-gradient(90deg, #00c6ff 0%, #30d158 100%)' : '#00c6ff';
    }
    const vuPctLabel = document.getElementById('vu-meter-pct');
    if (vuPctLabel) vuPctLabel.textContent = `${vuPct}%`;
    if (typeof requestAnimationFrame === 'function') animFrameId = requestAnimationFrame(loop);
  }
  loop();
}

// ---------- Escuta do Laboratório via StringListener ----------
function labIsActive() {
  const sec = document.getElementById('treinador');
  const lab = document.getElementById('trainer-lab');
  return !!(sec && sec.classList.contains('active') && lab && lab.classList.contains('active'));
}

function labSyncExpectation() {
  const GL = window.GPListener;
  if (!GL || GL.getOwner() !== 'lab') return;
  if (detectionMode === 'strum' && currentChord) GL.expectChord(currentChord);
  else GL.clearExpectation(); // corda a corda: escuta livre, cada nota é conferida contra o acorde
}

async function labActivateListener() {
  const GL = window.GPListener;
  if (!GL || !isListening || !labIsActive()) return;
  await GL.start('lab');
  labSyncExpectation();
}

let labHooksBound = false;
function bindLabListener() {
  const GL = window.GPListener;
  if (!GL || labHooksBound) return;
  labHooksBound = true;
  GL.on('note', d => { if (d.owner === 'lab' && isListening) labOnNote(d); });
  GL.on('chord', d => { if (d.owner === 'lab' && isListening) labOnChord(d); });
  GL.on('reject', d => {
    if (d.owner !== 'lab' || !isListening) return;
    const matchEl = document.getElementById('det-chord-match');
    if (matchEl) matchEl.textContent = `Ignorado: ${d.reason}`;
  });
}

function markStringVerified(index) {
  if (!stringVerifications[index]) {
    stringVerifications[index] = true;
    const badge = document.getElementById(`verify-badge-${index}`);
    if (badge) {
      badge.className = 'verified-badge active';
      badge.innerHTML = '&#10003; Identificada!';
    }
  }
}

function labOnNote(d) {
  const info = noteFromMidi(d.midi);
  const freqEl = document.getElementById('det-freq');
  if (freqEl) freqEl.textContent = `${d.freq.toFixed(1)} Hz`;
  const noteEl = document.getElementById('det-note');
  if (noteEl) noteEl.textContent = info.fullName;
  const centsEl = document.getElementById('det-cents');
  if (centsEl) { const c = Math.round(d.cents); centsEl.textContent = `${c > 0 ? '+' : ''}${c} cents`; }
  if (!currentChord || !currentChord.frets) return;

  // qual corda do acorde produz exatamente esta nota? (tolerância de oitava para microfones sem graves)
  const BASE = [40, 45, 50, 55, 59, 64];
  const exact = [], octave = [];
  currentChord.frets.forEach((fret, i) => {
    if (fret < 0) return;
    const m = BASE[i] + fret;
    // nota da corda mesmo desafinada (até 70¢): conta, e o aluno é avisado para afinar
    if (m === d.midi || (d.mf != null && Math.abs(d.mf - m) <= 0.7)) exact.push(i);
    else if (m < 52 && d.midi === m + 12) octave.push(i); // corda grave ouvida uma oitava acima (microfone pequeno)
  });
  const cands = exact.length ? exact : octave;
  const matchEl = document.getElementById('det-chord-match');
  if (!cands.length) {
    if (matchEl) matchEl.textContent = `${info.fullName} (fora do acorde)`;
    if (detectionMode === 'single') updateStatus('error', `A nota ${info.fullName} não pertence ao acorde ${currentChord.name}. Confira a casa e o dedo.`);
    return;
  }
  const dev = d.mf != null ? Math.round((d.mf - Math.round(d.mf)) * 100) : 0;
  if (matchEl) matchEl.textContent = `${info.fullName} (nota do acorde!)${Math.abs(dev) > 25 ? ` · corda desafinada ${dev > 0 ? '+' : ''}${dev}¢` : ''}`;
  const idx = cands.find(i => !stringVerifications[i]);
  markStringVerified(idx !== undefined ? idx : cands[0]);
  checkAllStringsCompletion();
}

function labOnChord(d) {
  const matchEl = document.getElementById('det-chord-match');
  if (d.match) {
    currentChord.frets.forEach((fret, i) => { if (fret >= 0) markStringVerified(i); });
    if (matchEl) matchEl.textContent = `${currentChord.name} (batida identificada!)`;
    checkAllStringsCompletion();
  } else {
    if (matchEl) matchEl.textContent = d.heard ? `Soou como ${d.heard}` : 'Acorde diferente';
    updateStatus('error', `Ouvi um acorde diferente de ${currentChord.name}${d.heard ? ` (parece ${d.heard})` : ''}. Confira cada dedo no diagrama e toque de novo.`);
  }
}

function checkAllStringsCompletion() {
  if (!currentChord || !currentChord.frets) return;
  const totalActive = currentChord.frets.filter(f => f >= 0).length;
  const verifiedCount = stringVerifications.filter((v, i) => currentChord.frets[i] >= 0 && v).length;

  if (verifiedCount === totalActive && !strumSuccessDebounce) {
    strumSuccessDebounce = true;
    updateStatus('correct', `&#127881; Acorde ${currentChord.name} tocado com perfeição! Todas as notas corretas!`);
    playSuccessSound();
    if (quizActive) {
      handleQuizSuccess();
    }
    setTimeout(() => {
      strumSuccessDebounce = false;
      if (!quizActive && isListening) {
        resetChordVerification();
      }
    }, 3000);
  } else if (verifiedCount > 0 && verifiedCount < totalActive) {
    updateStatus('listening', `Boa! ${verifiedCount} de ${totalActive} notas do acorde ${currentChord.name} identificadas...`);
  }
}

function toggleQuizMode() {
  quizActive = !quizActive;
  const panel = document.getElementById('quiz-panel');
  if (panel) panel.classList.toggle('active', quizActive);
  const btn = document.getElementById('btn-quiz');
  if (btn) {
    btn.style.background = quizActive ? 'var(--primary)' : '';
    btn.style.color = quizActive ? '#fff' : '';
  }

  if (quizActive) {
    quizScore = 0;
    quizTotal = 0;
    updateQuizScore();
    nextQuizChord();
  }
}

function nextQuizChord() {
  const rand = CHORDS[Math.floor(Math.random() * CHORDS.length)];
  selectChord(rand.id);
  quizTotal++;
  updateQuizScore();
  updateStatus('listening', `Desafio: Toque o acorde ${rand.name}!`);
}

function handleQuizSuccess() {
  quizScore++;
  updateQuizScore();
  playSuccessSound();
  setTimeout(() => {
    if (quizActive) nextQuizChord();
  }, 1600);
}

function updateQuizScore() {
  const el = document.getElementById('quiz-score');
  if (el) el.textContent = `Pontos: ${quizScore} / ${quizTotal}`;
}

let trainerMidiAccess = null;
let trainerHeldMidiNotes = new Set();

async function toggleMidiInTrainer() {
  const btn = document.getElementById('btn-midi-toggle');
  const label = document.getElementById('midi-trainer-label');
  if (!navigator.requestMIDIAccess) {
    alert('Web MIDI não é suportado pelo seu navegador atual.');
    return;
  }
  if (!trainerMidiAccess) {
    try {
      trainerMidiAccess = await navigator.requestMIDIAccess();
      const inputs = Array.from(trainerMidiAccess.inputs.values());
      inputs.forEach(input => {
        input.onmidimessage = handleTrainerMidi;
      });
      trainerMidiAccess.onstatechange = () => {
        const ins = Array.from(trainerMidiAccess.inputs.values());
        ins.forEach(i => i.onmidimessage = handleTrainerMidi);
      };
      if (btn) {
        btn.style.borderColor = 'var(--success)';
        btn.style.color = 'var(--success)';
      }
      if (label) label.textContent = 'MIDI Conectado';
      updateStatus('listening', '🎸 MIDI Ativo! Toque o acorde no seu instrumento.');
    } catch (e) {
      alert('Permissão MIDI não concedida.');
    }
  } else {
    trainerMidiAccess = null;
    if (btn) {
      btn.style.borderColor = '';
      btn.style.color = '';
    }
    if (label) label.textContent = 'Conectar MIDI';
    updateStatus('standby', 'MIDI Desconectado.');
  }
}

function handleTrainerMidi(e) {
  const [status, note, velocity] = e.data;
  const cmd = status >> 4;
  if (cmd === 9 && velocity > 0) {
    trainerHeldMidiNotes.add(note);
    window.dispatchEvent(new CustomEvent('gp:midi', { detail: { note, on: true } }));
    checkMidiChordMatch();
  } else if (cmd === 8 || (cmd === 9 && velocity === 0)) {
    trainerHeldMidiNotes.delete(note);
    window.dispatchEvent(new CustomEvent('gp:midi', { detail: { note, on: false } }));
  }
}

function checkMidiChordMatch() {
  if (!currentChord) return;
  const noteNames = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const playedPitches = new Set(Array.from(trainerHeldMidiNotes).map(n => noteNames[n % 12]));
  const baseMidi = [40, 45, 50, 55, 59, 64];

  const targetPitches = new Set();
  const frets = currentChord.frets || [];
  frets.forEach((f, idx) => {
    if (f >= 0) {
      targetPitches.add(noteNames[(baseMidi[idx] + f) % 12]);
    }
  });

  let matchCount = 0;
  targetPitches.forEach(p => {
    if (playedPitches.has(p)) matchCount++;
  });

  if (matchCount >= Math.min(2, targetPitches.size)) {
    updateStatus('correct', 'Perfeito! Acorde ' + currentChord.name + ' reconhecido via MIDI!');
    if (quizActive) {
      handleQuizSuccess();
    }
  }
}

function playSuccessSound() {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(523.25, now);
  osc.frequency.setValueAtTime(659.25, now + 0.1);
  osc.frequency.setValueAtTime(783.99, now + 0.2);
  gain.gain.setValueAtTime(0.2, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.5);
}

// ==========================================================================
// Exportações Globais Seguras para Handlers Inline do HTML
// ==========================================================================
window.CHORDS = CHORDS;
window.initTrainer = initTrainer;
window.selectChord = selectChord;
window.renderChordList = renderChordList;
window.renderChordSVG = renderChordSVG;
window.renderStringsTable = renderStringsTable;
window.drawRestingVisualizer = drawRestingVisualizer;
window.filterCategory = filterCategory;
window.filterChords = filterChords;
window.playChordStrum = playChordStrum;
window.playChordArpeggio = playChordArpeggio;
window.resetChordVerification = resetChordVerification;
window.toggleListening = toggleListening;
window.toggleMidiInTrainer = toggleMidiInTrainer;
window.toggleQuizMode = toggleQuizMode;
window.nextQuizChord = nextQuizChord;
window.setDetectionMode = setDetectionMode;
window.setMicGain = setMicGain;
window.applyGainPreset = applyGainPreset;
window.onAudioDeviceChange = onAudioDeviceChange;
window.labActivateListener = () => { bindLabListener(); return labActivateListener(); };

// API de áudio compartilhada com o modo Jornada (js/journey-engine.js)
window.GPAudio = {
  start: startListening,
  stop: stopListening,
  isListening: () => isListening,
  getAnalyser: () => analyser,
  getInputNode: () => (isListening ? micGainNode : null),
  selfUntil: 0, // até quando (audioCtx.currentTime) o próprio site está emitindo som
  markSelf(sec) { const ctx = getAudioContext(); if (ctx) this.selfUntil = Math.max(this.selfUntil, ctx.currentTime + sec); },
  getContext: getAudioContext,
  chordSVG: chordSVGMarkup,
  isMidiConnected: () => !!trainerMidiAccess,
  connectMidi: async () => { if (!trainerMidiAccess) await toggleMidiInTrainer(); return !!trainerMidiAccess; },
  playNote(stringIdx, fret, duration = 1.4) {
    const ctx = getAudioContext();
    if (!ctx) return;
    playGuitarString(getNoteFrequency(stringIdx, fret), ctx.currentTime + 0.01, duration);
    this.markSelf(duration + 0.15);
  },
  playMidi(midi, duration = 1.4) {
    const ctx = getAudioContext();
    if (!ctx) return;
    playGuitarString(440 * Math.pow(2, (midi - 69) / 12), ctx.currentTime + 0.01, duration);
    this.markSelf(duration + 0.15);
  },
  playChord(chord) {
    const ctx = getAudioContext();
    if (!ctx || !chord || !chord.frets) return;
    const now = ctx.currentTime + 0.01;
    let k = 0;
    chord.frets.forEach((fret, i) => {
      if (fret >= 0) playGuitarString(getNoteFrequency(i, fret), now + (k++) * 0.03, 1.8);
    });
    this.markSelf(2.1);
  },
  click(accent = false) {
    const ctx = getAudioContext();
    if (!ctx) return;
    const t = ctx.currentTime + 0.005;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(accent ? 1760 : 1320, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(accent ? 0.12 : 0.07, t + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.06);
    this.lastClickAt = t;
  },
  lastClickAt: -1,
  success() { playSuccessSound(); this.markSelf(0.7); }
};

})();
