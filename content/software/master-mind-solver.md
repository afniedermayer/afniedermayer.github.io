---
title: Master Mind Solver
---

This is a Java Applet I submitted to a high school project contest in 1997. It plays the [Master Mind game](http://en.wikipedia.org/wiki/Mastermind_%28board_game%29) against a human player and guesses the combination the other player thought of with the minimal number of guesses.

The source code for the applet is available [in this repository](https://github.com/afniedermayer/MasterMind). Unfortunately, modern browsers do not support Java Applets any more, but the repository contains instructions describing how to run the applet in a modern browser.

The allowed colors are empty, blue, red, black, white, green, and yellow.

Back then, I also developed a C++ version. The source code and an MS-DOS executable (in German) are [in this repository](https://github.com/afniedermayer/MasterMindCpp).

The program basically computes the expected [information entropy](http://en.wikipedia.org/wiki/Information_entropy) of the answers for each possible question and then chooses the question with the highest value.

More recently, I re-implemented the algorithm in [Julia](https://github.com/afniedermayer/MasterMindJulia) and in [Go](https://github.com/afniedermayer/MasterMindGo). The code in both languages uses multi-threading to speed up the calculation.
