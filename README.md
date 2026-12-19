# TypeMaster Pro

Browser typing benchmark using HTML, CSS, JavaScript, Canvas and LocalStorage. Time (15–120s), words and quote modes; WPM and accuracy, themes, audio and history. No server or global leaderboard currently.

Run `python -m http.server 8080` and open localhost:8080. [Live demo](https://guptanakul2004-commits.github.io/typing-master/).

Timer uses monotonic elapsed time to avoid interval drift. History parsing handles corrupt data and text rendering avoids unsafe HTML. Future work: score calculation tests, authenticated MERN leaderboard and server validation.
