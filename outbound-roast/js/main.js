(function () {
  const textarea = document.getElementById("message-input");
  const button = document.getElementById("roast-button");
  const results = document.getElementById("results");
  const scoreValue = document.getElementById("score-value");
  const verdictValue = document.getElementById("verdict-value");
  const flagsList = document.getElementById("flags-list");
  const rewriteBox = document.getElementById("rewrite-box");
  const downloadButton = document.getElementById("download-button");

  let lastResult = null;

  function renderFlags(flags) {
    flagsList.innerHTML = "";
    flags.forEach(function (flag) {
      const item = document.createElement("li");
      item.className = "flag flag-" + flag.type;

      const title = document.createElement("span");
      title.className = "flag-title";
      title.textContent = flag.title;

      const detail = document.createElement("span");
      detail.className = "flag-detail";
      detail.textContent = flag.detail;

      item.appendChild(title);
      item.appendChild(detail);
      flagsList.appendChild(item);
    });
  }

  function run() {
    const text = textarea.value.trim();
    if (!text) {
      textarea.focus();
      return;
    }

    lastResult = window.PumpGTMRoast.score(text);

    scoreValue.textContent = lastResult.score;
    verdictValue.textContent = lastResult.verdict;
    renderFlags(lastResult.flags);
    rewriteBox.textContent = lastResult.rewrite;

    results.hidden = false;
    results.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  button.addEventListener("click", run);

  textarea.addEventListener("keydown", function (event) {
    if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
      run();
    }
  });

  downloadButton.addEventListener("click", function () {
    if (lastResult) window.PumpGTMRoastCard.download(lastResult);
  });
})();
