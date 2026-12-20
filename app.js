// The Weekly Scavenger: fills the front page and the archive from editions.json.
(function () {
  "use strict";

  var MONTHS = ["January", "February", "March", "April", "May", "June", "July",
                "August", "September", "October", "November", "December"];

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  // Editions mark italics with *asterisks*.
  function fmt(s) { return esc(s).replace(/\*([^*]+)\*/g, "<em>$1</em>"); }

  function parts(date) {
    var p = date.split("-");
    return { y: p[0], m: parseInt(p[1], 10) - 1, d: parseInt(p[2], 10) };
  }
  function longDate(date) {
    var p = parts(date);
    return MONTHS[p.m] + " " + p.d + ", " + p.y;
  }
  function $(id) { return document.getElementById(id); }

  function showCurrent(e) {
    $("dl-number").textContent = e.number || "Vol. I";
    $("dl-date").textContent = e.date_line || longDate(e.date);
    $("current-h").innerHTML = fmt(e.headline || "This Week\u2019s Edition");
    $("current-deck").innerHTML = fmt(e.deck || "");
    var pages = e.pages ? e.pages + " pages" : "Several pages";
    $("current-blurb").innerHTML =
      "<strong>" + esc(pages) + "</strong> of the week\u2019s trials, triumphs and curiosities of the thinking engines, " +
      "from the front page to the Editor\u2019s Den, with a cartoon and the Inventor\u2019s Corner besides. " +
      "Printed " + esc(longDate(e.date)) + ".";
    $("current-actions").innerHTML =
      '<a class="btn" href="' + esc(e.pdf) + '">Read This Week\u2019s Paper</a>' +
      '<a class="btn secondary" href="' + esc(e.pdf) + '" download>Download the PDF</a>';
    var cover = $("current-cover");
    cover.href = e.pdf;
    if (e.cover) {
      cover.innerHTML = '<img src="' + esc(e.cover) + '" width="300" height="494" alt="Front page of The Weekly Scavenger, ' +
        esc(longDate(e.date)) + '"><span class="cover-caption">The front page, as printed</span>';
    }
    if (e.under_watch && e.under_watch.length) {
      $("ticker").textContent = "Under watch this week: " + e.under_watch.join("  \u2022  ") +
        "  \u2022  Latest edition: " + longDate(e.date) + "  \u2022  All claims marked plainly as claims";
    }
  }

  function showArchive(list) {
    var html = "", byYear = {}, years = [];
    list.forEach(function (e) {
      var p = parts(e.date);
      if (!byYear[p.y]) { byYear[p.y] = {}; years.push(p.y); }
      (byYear[p.y][p.m] = byYear[p.y][p.m] || []).push(e);
    });
    years.sort().reverse().forEach(function (y) {
      html += '<section class="year"><h3>The Year ' + esc(y) + "</h3>";
      Object.keys(byYear[y]).map(Number).sort(function (a, b) { return b - a; }).forEach(function (m) {
        var issues = byYear[y][m];
        html += '<section class="month"><h4>' + MONTHS[m] + " " + esc(y) +
          '<span class="count">' + issues.length + (issues.length === 1 ? " issue" : " issues") + "</span></h4><ul class=\"issues\">";
        issues.forEach(function (e) {
          var isLatest = e === list[0];
          html += '<li class="issue"><div class="issue-date">' + esc(longDate(e.date)) +
            "<small>" + esc(e.number || "") + "</small></div>" +
            '<div class="issue-head"><a href="' + esc(e.pdf) + '">' + fmt(e.headline || "The Weekly Scavenger") + "</a>" +
            (isLatest ? '<span class="tag">This Week</span>' : "") +
            (e.deck ? "<p>" + fmt(e.deck) + "</p>" : "") + "</div>" +
            '<a class="issue-link" href="' + esc(e.pdf) + '">Read &rarr;</a></li>';
        });
        html += "</ul></section>";
      });
      html += "</section>";
    });
    $("archive-list").innerHTML = html || '<p class="notice">No back issues yet. The first is at the press.</p>';
  }

  fetch("editions.json", { cache: "no-cache" })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (list) {
      list = (list || []).filter(function (e) { return e && /^\d{4}-\d{2}-\d{2}$/.test(e.date) && e.pdf; });
      list.sort(function (a, b) { return a.date < b.date ? 1 : -1; });
      if (list.length) showCurrent(list[0]);
      showArchive(list);
    })
    .catch(function () {
      $("archive-list").innerHTML = '<p class="notice">The archive could not be fetched just now. ' +
        'Every edition is listed in <a href="editions.json">editions.json</a>.</p>';
    });
})();
