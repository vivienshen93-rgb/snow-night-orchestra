"""Heart Songs (1909), pp. 148–149, chorus piano accompaniment.
Transcribed from the facsimile at sheetmusicpoint.com, down one semitone.
Each entry is an onset in quarter beats and the printed piano pitches.
"""
G=[62,67,71]; D=[62,66,69]; C=[64,67,72]; D7=[62,66,69,72]
off=[.5,1,1.5,2.5,3,3.5]
def at(times,chords):
    return list(zip(times,chords))
right=[
 at(off,[G]*6),
 at(off,[G]*6),
 at(off,[C,C,C,G,G,G]),
 at([0,.5,1,1.5,2,2.5,3,3.5],[G,D,D,[62,67],D,[62,74],[60,72],[57,69]]),
 at([0,.5,1,1.5,2.5,3,3.5],[[55,67],G,G,G,G,G,G]),
 at(off,[G]*6),
 at(off,[C,C,C,G,G,G]),
 at([.5,1,1.5,2.5,3],[D7,D7,D7,G,G])
]
left=[
 [(0,[31,43]),(2,[31,43])],
 [(0,[31,43]),(2,[31,43])],
 [(0,[36,48]),(2,[31,43])],
 [(0,[38,50]),(2,[38,50]),(2.5,[38,50]),(3,[36,48]),(3.5,[33,45])],
 [(0,[31,43]),(2,[31,43])],
 [(0,[31,43]),(2,[31,43])],
 [(0,[36,48]),(2,[31,43])],
 [(0,[38,50]),(2,[31,43])]
]
