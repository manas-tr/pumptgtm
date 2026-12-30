/*
 * Deterministic, rule-based scoring. No model call, no network request,
 * nothing leaves the browser. Given that the input is someone else's real
 * cold email, that is a feature, not a shortcut.
 */
(function () {
  function findFirst(haystackLower, list) {
    for (let i = 0; i < list.length; i += 1) {
      if (haystackLower.includes(list[i])) return list[i];
    }
    return null;
  }

  function findAll(haystackLower, list) {
    return list.filter(function (phrase) {
      return haystackLower.includes(phrase);
    });
  }

  function countChar(text, char) {
    let count = 0;
    for (let i = 0; i < text.length; i += 1) {
      if (text[i] === char) count += 1;
    }
    return count;
  }

  function wordCount(text) {
    return text.trim().split(/\s+/).filter(Boolean).length;
  }

  function splitSentences(text) {
    return text.split(/(?<=[.!?])\s+/).filter(Boolean);
  }

  function extractSignalSentence(text, signalWords) {
    const sentences = splitSentences(text);
    for (let i = 0; i < sentences.length; i += 1) {
      const lower = sentences[i].toLowerCase();
      if (signalWords.some(function (word) { return lower.includes(word); })) {
        return sentences[i].trim();
      }
    }
    return null;
  }

  function guessFirstName(text) {
    const match = text.match(/^\s*(hi|hey|hello)\s+([A-Z][a-zA-Z]+)\s*[,!]/);
    return match ? match[2] : null;
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function buildRewrite(firstName, signalSentence) {
    const name = firstName || "[first name]";
    let signal = signalSentence
      ? signalSentence.replace(/^(hi|hey|hello)[^,]*,?\s*/i, "")
      : "[one specific thing they posted, raised, hired for, or shipped]";

    signal = signal.trim();
    if (!/[.!?]$/.test(signal)) signal += ".";

    return [
      "Hi " + name + ",",
      "",
      signal,
      "[one line on what that usually leads to, from where you sit]",
      "",
      "Open to a short look at how that plays out for you?",
    ].join("\n");
  }

  function score(text) {
    const data = window.PumpGTMRoastData;
    const lower = text.toLowerCase();
    const flags = [];
    let points = 100;

    const genericHit = findFirst(lower, data.genericOpeners);
    if (genericHit) {
      points -= 20;
      flags.push({
        type: "bad",
        title: "Generic opener",
        detail: 'The line "' + genericHit + '" tells the reader nothing about why you\'re writing today.',
      });
    }

    const clicheHits = findAll(lower, data.spamCliches);
    if (clicheHits.length) {
      points -= Math.min(10 * clicheHits.length, 30);
      flags.push({
        type: "bad",
        title: clicheHits.length > 1 ? "Mass-blast phrases" : "Mass-blast phrase",
        detail: '"' + clicheHits.join('", "') + '" reads as a reflex skip in most inboxes.',
      });
    }

    const buzzHits = findAll(lower, data.buzzwords);
    if (buzzHits.length >= 2) {
      points -= Math.min(6 * buzzHits.length, 24);
      flags.push({
        type: "bad",
        title: "Buzzword heavy",
        detail: buzzHits.length + ' buzzwords in one message, including "' + buzzHits.slice(0, 4).join('", "') + '".',
      });
    }

    const exclamations = countChar(text, "!");
    if (exclamations >= 3) {
      points -= 10;
      flags.push({
        type: "bad",
        title: "Running hot",
        detail: exclamations + " exclamation marks. Nobody's buyer is that excited yet.",
      });
    }

    const words = wordCount(text);
    if (words > 150) {
      points -= 12;
      flags.push({
        type: "bad",
        title: "Too long",
        detail: words + " words. A cold message gets read waiting for coffee, not at a desk.",
      });
    }

    const signalSentence = extractSignalSentence(text, data.signalWords);
    if (signalSentence) {
      points += 10;
      flags.push({
        type: "good",
        title: "Real signal found",
        detail: '"' + signalSentence + '" gives the reader an actual reason you\'re writing to them, today.',
      });
    } else {
      points -= 25;
      flags.push({
        type: "bad",
        title: "No signal",
        detail: "Nothing here points at something the reader actually did. Open with what they posted, raised, hired for, or launched.",
      });
    }

    const firstName = guessFirstName(text);
    if (firstName) {
      points += 5;
      flags.push({
        type: "good",
        title: "Named, not blasted",
        detail: 'Opens with "' + firstName + '" by name instead of a title or a blank.',
      });
    } else {
      points -= 8;
      flags.push({
        type: "bad",
        title: "No name up top",
        detail: "Open with the person's first name. A greeting with no name reads like one message sent to five hundred people.",
      });
    }

    points = clamp(Math.round(points), 0, 100);

    let verdict;
    if (points >= 85) verdict = "Signal-grade";
    else if (points >= 60) verdict = "Needs an edit";
    else if (points >= 35) verdict = "Mass-blast energy";
    else verdict = "Spam folder bound";

    return {
      score: points,
      verdict: verdict,
      flags: flags,
      rewrite: buildRewrite(firstName, signalSentence),
    };
  }

  window.PumpGTMRoast = { score: score };
})();
