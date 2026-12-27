(() => {
  const chart = document.querySelector("#running-chart");
  const summary = document.querySelector("#running-summary");
  const legend = document.querySelector("#running-legend");
  const dayMs = 86_400_000;
  const windowDays = 365;
  const dateFormat = new Intl.DateTimeFormat("en", { dateStyle: "long", timeZone: "UTC" });
  const monthFormat = new Intl.DateTimeFormat("en", { month: "short", timeZone: "UTC" });
  const weekdayFormat = new Intl.DateTimeFormat("en", { weekday: "short", timeZone: "UTC" });
  const milesFormat = new Intl.NumberFormat("en", { maximumFractionDigits: 2 });

  function parseDate(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      throw new Error("Expected a date in YYYY-MM-DD format.");
    }
    const date = new Date(`${value}T00:00:00Z`);
    if (Number.isNaN(+date) || date.toISOString().slice(0, 10) !== value) {
      throw new Error(`Invalid running chart date: ${value}.`);
    }
    return date;
  }

  function element(tag, text, className) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  function render({ through, days }) {
    if (through === null) {
      chart.textContent = "No running totals have been published yet.";
      return;
    }

    const end = parseDate(through);
    const start = new Date(+end - (windowDays - 1) * dayMs);
    const firstSunday = +start - start.getUTCDay() * dayMs;
    const weeks = Math.floor((end - firstSunday) / (7 * dayMs)) + 1;
    if (!days || typeof days !== "object" || Array.isArray(days)) {
      throw new Error("Expected daily running totals.");
    }

    const table = element("table", "", "running-calendar");
    table.createCaption().append(element("span",
      `Daily running activity from ${dateFormat.format(start)} through ${dateFormat.format(end)}`, "sr-only"));
    const header = table.createTHead().insertRow();
    header.append(element("td"));
    for (let week = 0; week < weeks; week += 1) {
      const sunday = new Date(firstSunday + week * 7 * dayMs);
      const lastDay = new Date(Math.min(+end, +sunday + 6 * dayMs));
      const newMonth = sunday.getUTCDate() === 1 || sunday.getUTCMonth() !== lastDay.getUTCMonth();
      const heading = element("th");
      heading.scope = "col";
      heading.append(element("span", `Week of ${dateFormat.format(sunday)}`, "sr-only"));
      if (newMonth || (week === 0 && start.getUTCDate() <= 15)) {
        const label = element("span", monthFormat.format(newMonth ? lastDay : start), "running-month");
        label.setAttribute("aria-hidden", "true");
        heading.append(label);
      }
      header.append(heading);
    }

    const body = table.createTBody();
    let totalMiles = 0;
    let totalRuns = 0;
    for (let weekday = 0; weekday < 7; weekday += 1) {
      const row = body.insertRow();
      const heading = element("th", weekdayFormat.format(firstSunday + weekday * dayMs));
      heading.scope = "row";
      row.append(heading);

      for (let week = 0; week < weeks; week += 1) {
        const date = new Date(firstSunday + (week * 7 + weekday) * dayMs);
        const cell = row.insertCell();
        if (date < start || date > end) continue;

        const key = date.toISOString().slice(0, 10);
        const { miles, runs } = Object.hasOwn(days, key) ? days[key] : { miles: 0, runs: 0 };
        if (!Number.isFinite(miles) || miles < 0 || !Number.isSafeInteger(runs) || runs < 0) {
          throw new Error(`Invalid running totals for ${key}.`);
        }
        totalMiles += miles;
        totalRuns += runs;
        const label = `${dateFormat.format(date)}: ${milesFormat.format(miles)} mi, ${runs} ${runs === 1 ? "run" : "runs"}`;
        const square = element("span", "", "running-day");
        const level = [0, 2, 5, 10].findIndex((limit) => miles <= limit);
        square.dataset.level = level === -1 ? 4 : level;
        square.setAttribute("aria-hidden", "true");
        cell.title = label;
        cell.append(square, element("span", label, "sr-only"));
      }
    }

    const scroll = element("div", "", "running-chart-scroll");
    scroll.tabIndex = 0;
    scroll.setAttribute("role", "region");
    scroll.setAttribute("aria-label", "Yearly running activity");
    scroll.append(table);
    chart.replaceChildren(scroll);
    summary.textContent = `${milesFormat.format(totalMiles)} mi across ${totalRuns} ${totalRuns === 1 ? "run" : "runs"}. Through ${dateFormat.format(end)}.`;
    legend.hidden = false;
  }

  chart.textContent = "Loading running totals...";
  fetch("assets/data/running.json", { cache: "no-cache" })
    .then((response) => {
      if (!response.ok) throw new Error(`Chart data request failed (${response.status}).`);
      return response.json();
    })
    .then(render)
    .catch((error) => {
      console.error("Running chart data failed to load.", error);
      chart.textContent = "Running totals couldn't be loaded.";
    });
})();
